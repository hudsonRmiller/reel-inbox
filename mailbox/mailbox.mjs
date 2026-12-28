// The mailbox: how a reel gets from a phone to that person's own Mac.
//   Share to:  phone --(send key)--> /send       --> box --(read key)--> Mac
//   DM Murph:  Instagram --(signed)--> /instagram --> box --(read key)--> Mac
// It keeps a link (or Instagram's address for the video) and the caption, for a day at most, and drops it once the Mac has it.
// While kept, that is locked: only the person's own key opens it, and the mailbox never stores that key. This matters because
// the host can restore its database to any moment in the past 30 days, so deleting alone would not be the end of it.
// It never opens a link, never fetches a video, and never logs what anyone sent.
import { createCipheriv, createDecipheriv, createHash, createHmac, createPrivateKey, createPublicKey, diffieHellman, generateKeyPairSync, randomBytes, randomInt, timingSafeEqual } from "node:crypto";

const DAY = 86400, KEEP = 20, CODE_MINUTES = 60, LETTERS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const sha = (s) => createHash("sha256").update(s).digest("hex");
const same = (a, b) => timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());
const say = (status, body) => new Response(typeof body === "string" ? body : JSON.stringify(body), {
  status, headers: { "content-type": typeof body === "string" ? "text/plain; charset=utf-8" : "application/json", "cache-control": "no-store", "x-content-type-options": "nosniff" } });

// Locking: each box has an X25519 key pair made from its owner's key. The box is named by the public half, which can only lock.
const PRIVATE = Buffer.from("302e020100300506032b656e04220420", "hex"), PUBLIC = Buffer.from("302a300506032b656e032100", "hex"), IV = Buffer.alloc(12);
const half = (key) => key.export({ format: "der", type: "spki" }).subarray(PUBLIC.length);
const publicKey = (raw) => createPublicKey({ key: Buffer.concat([PUBLIC, raw]), format: "der", type: "spki" });
const secret = (mine, theirs, once, box) => createHash("sha256").update(diffieHellman({ privateKey: mine, publicKey: theirs })).update(once).update(box).digest();
export function lock(box, value) {  // a new key every time, which is why the IV can stay the same
  const pair = generateKeyPairSync("x25519"), once = half(pair.publicKey);
  const c = createCipheriv("aes-256-gcm", secret(pair.privateKey, publicKey(Buffer.from(box, "hex")), once, box), IV);
  const body = Buffer.concat([c.update(JSON.stringify(value), "utf8"), c.final()]);
  return Buffer.concat([once, c.getAuthTag(), body]).toString("base64");
}
export function unlock({ box, key }, locked) {
  const b = Buffer.from(locked, "base64"), once = b.subarray(0, 32);
  const d = createDecipheriv("aes-256-gcm", secret(key, publicKey(once), once, box), IV, { authTagLength: 16 });
  d.setAuthTag(b.subarray(32, 48));
  return JSON.parse(Buffer.concat([d.update(b.subarray(48)), d.final()]).toString("utf8"));
}

/** Rebuilds a link from the parts we recognise. Anything else is refused. The Mac checks again. */
export function cleanLink(raw) {
  let u; try { u = new URL(String(raw).trim()); } catch { return null; }
  if (!/^https?:$/.test(u.protocol) || u.username || u.password || u.port) return null;
  const h = u.hostname, p = u.pathname, on = (s) => h === s || h.endsWith("." + s), plain = /^\/[\w@./-]{1,200}$/.test(p);
  let m;
  if (on("instagram.com")) {
    if ((m = p.match(/\/(reels?|p|tv)\/([\w-]{1,60})/))) {
      const n = Number(u.searchParams.get("img_index"));
      return `https://www.instagram.com/${m[1] === "p" ? "p" : "reel"}/${m[2]}/` + (Number.isInteger(n) && n >= 1 && n <= 20 ? `?img_index=${n}` : "");
    }
    return plain && p.startsWith("/share/") ? "https://www.instagram.com" + p : null;
  }
  if (on("tiktok.com")) {
    if (!plain || p.length < 3) return null;
    if (/\/video\/\d+/.test(p)) return "https://www.tiktok.com" + p;
    return /^v[mt]\./.test(h) || p.startsWith("/t/") ? `https://${h}${p}` : null;
  }
  if (on("youtube.com") || h === "youtu.be") {
    m = h === "youtu.be" ? p.match(/^\/([\w-]{5,20})\/?$/) : p.match(/^\/(?:shorts|live)\/([\w-]{5,20})/) || (u.searchParams.get("v") || "").match(/^([\w-]{5,20})$/);
    return m ? "https://www.youtube.com/watch?v=" + m[1] : null;
  }
  return null;
}

/** Instagram hands over shared reels as an address on its own file servers. Only those are accepted. */
export function metaFile(raw) {
  let u; try { u = new URL(String(raw)); } catch { return null; }
  const ok = ["fbsbx.com", "fbcdn.net", "cdninstagram.com"].some((s) => u.hostname.endsWith("." + s));
  return u.protocol === "https:" && ok && !u.username && !u.password && !u.port && u.href.length < 4000 ? u.href : null;
}

/** For setting up: what sort of message this is, with nothing of what it says or who sent it. */
export function kinds(m) {
  const host = (u) => { try { return new URL(u).hostname; } catch { return null; } };
  return { text: !!m.text, unsupported: !!m.is_unsupported, deleted: !!m.is_deleted,
    attachments: (m.attachments || []).map((a) => ({ type: String(a?.type).slice(0, 30), has: Object.keys(a?.payload || {}).join(","), from: host(a?.payload?.url), usable: !!(cleanLink(a?.payload?.url) || metaFile(a?.payload?.url)) })) };
}

export function mailbox({ store, env = {}, fetch: go = fetch, now = Date.now }) {
  const one = async (...cmd) => (await store([cmd]))[0];
  const handle = (env.MURPH_HANDLE || "").replace(/[^\w.]/g, ""), murph = String(env.MURPH_ID || "");

  // Each key is made from the one before (read key, send key, box), so the phone's key can add but not read. We store neither.
  const open = (req, kind) => {
    const k = (req.headers.get("authorization") || "").replace(/^Bearer /, "");
    if (!new RegExp(`^${kind}_[0-9a-f]{64}$`).test(k)) return null;
    const send = kind === "r" ? sha("send:" + k.slice(2)) : k.slice(2);
    const key = createPrivateKey({ key: Buffer.concat([PRIVATE, createHash("sha256").update("box:" + send).digest()]), format: "der", type: "pkcs8" });
    return { key, box: half(createPublicKey(key)).toString("hex") };
  };
  const items = async (box) => (await one("LRANGE", "box:" + box, 0, -1) || []).map((s) => [s, JSON.parse(s)]);
  const put = (box, { id, ...rest }) => {
    const s = JSON.stringify({ id, when: Math.floor(now() / 1000), locked: lock(box, rest) });
    return store([["LREM", "box:" + box, 0, s], ["LPUSH", "box:" + box, s], ["LTRIM", "box:" + box, 0, KEEP - 1], ["EXPIRE", "box:" + box, DAY]]);  // removed first, so trying again cannot add it twice
  };
  const drop = async (box, test) => { const gone = (await items(box)).filter(([, i]) => test(i)); if (gone.length) await store(gone.map(([s]) => ["LREM", "box:" + box, 0, s])); };
  const fresh = async (who) => (await items(who.box)).map(([, i]) => i).filter((i) => i.when > now() / 1000 - DAY).map(({ id, when, locked }) => ({ id, when, ...unlock(who, locked) }));
  const forget = async (box) => { const who = await one("GET", "murph:" + box); await store([["DEL", "box:" + box, "murph:" + box, ...(who ? ["who:" + who] : [])]]); };

  // Cloudflare sets this header itself, so it cannot be faked. One home can have endless IPv6 addresses, so only the first half counts.
  const address = (req) => { const a = req.headers.get("cf-connecting-ip") || "?"; return a.includes(":") ? a.split(":").slice(0, 4).join(":") : a; };
  async function tooMany(req) {
    const key = "rate:" + sha(address(req)).slice(0, 24) + ":" + Math.floor(now() / 60000);
    return (await store([["INCR", key], ["EXPIRE", key, 120]]))[0] > 60;
  }

  // Meta has two kinds of key. "IG..." ones (Instagram login) last 60 days, so they are renewed about once a week, whenever Murph
  // next has something to say. The others (Unified login, what new apps get) do not run out, and live on Facebook's address.
  const old = (env.INSTAGRAM_TOKEN || "").startsWith("IG"), graph = `https://graph.${old ? "instagram" : "facebook"}.com/v27.0/`;
  async function token() {
    if (!old) return env.INSTAGRAM_TOKEN;
    const id = sha(env.INSTAGRAM_TOKEN || "").slice(0, 16), saved = (await one("GET", "token:" + id)) || env.INSTAGRAM_TOKEN;
    if (await one("SET", "renewed:" + id, "1", "NX", "EX", 7 * DAY)) {
      try {
        const r = await go("https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=" + encodeURIComponent(saved));
        const t = r.ok && (await r.json()).access_token;
        if (t) { await one("SET", "token:" + id, t, "EX", 59 * DAY); return t; }
        await one("EXPIRE", "renewed:" + id, DAY);  // a key under a day old cannot be renewed yet; try again tomorrow
      } catch { await one("EXPIRE", "renewed:" + id, DAY); }
    }
    return saved;
  }
  async function toInstagram(me, body) {
    if (!env.INSTAGRAM_TOKEN || !/^\d+$/.test(me)) return;
    try {
      const r = await go(`${graph}${me}/messages`, { method: "POST", signal: AbortSignal.timeout(6000),
        headers: { authorization: "Bearer " + (await token()), "content-type": "application/json" }, body: JSON.stringify(body) });
      if (!r.ok) console.error("Instagram refused a reply:", r.status);
    } catch { console.error("Instagram could not be reached for a reply"); }
  }

  async function message(me, ev) {
    const m = ev.message, from = String(ev.sender?.id || "");
    if (!m?.mid || m.is_echo || !/^\d+$/.test(from)) return;
    if (env.SHOW_TYPES) console.log("arrived:", JSON.stringify(kinds(m)));
    const reply = (text) => toInstagram(me, { recipient: { id: from }, message: { text } });
    const who = createHmac("sha256", env.INSTAGRAM_APP_SECRET).update(from).digest("hex"), box = await one("GET", "who:" + who), mid = sha(m.mid).slice(0, 24);
    if (m.is_deleted) { if (box) await drop(box, (i) => i.id.startsWith(mid)); return; }  // they unsent it
    if (!(await one("SET", "mid:" + mid, "1", "NX", "EX", 2 * DAY))) return;               // Instagram sends some things twice
    try {
      const text = String(m.text || "").slice(0, 2000), code = text.toUpperCase().match(/\bMURPH[- ]?([A-Z2-9]{8})\b/);
      if (code) {
        const next = await one("GETDEL", "code:" + sha(code[1]));
        if (!next) return await reply("That code has run out. Ask your agent for a new one.");
        if (box && box !== next) await one("DEL", "murph:" + box);
        const before = await one("GET", "murph:" + next);
        if (before && before !== who) await one("DEL", "who:" + before);
        await store([["SET", "who:" + who, next], ["SET", "murph:" + next, who]]);
        return await reply("Connected. Send me any reel, then tell your agent what you want. A heart means I've got it. Send STOP any time to disconnect.");
      }
      if (/^\s*(stop|disconnect)\s*$/i.test(text)) { if (box) await forget(box); return await reply("Disconnected. I have deleted everything I had for you."); }
      if (!box) {
        if (await one("SET", "hi:" + who, "1", "NX", "EX", DAY)) await reply("Hi, I'm Murph, a bot that gets reels to your AI agent.\n\nNew here? On your Mac, tell Claude Code or Codex: Install Murph from sendtomurph.com\n\nAlready have me? Tell your agent: Connect Murph. Then send me the code it gives you, and that reel again.");
        return;
      }
      const got = [];
      for (const a of (m.attachments || []).slice(0, 10)) {
        const url = a?.payload?.url, link = cleanLink(url), file = link ? null : metaFile(url);
        if ((link || file) && !got.some((g) => (g.link || g.file) === (link || file))) got.push({ ...(link ? { link } : { file }), caption: String(a.payload.title || "").slice(0, 2200) });
      }
      for (const w of text.match(/https?:\/\/\S+/g) || []) { const link = cleanLink(w); if (link) got.push({ link }); }
      for (const [n, g] of got.entries()) await put(box, { id: `${mid}-${n}`, from: "murph", ...g });
      if (got.length) await toInstagram(me, { recipient: { id: from }, sender_action: "react", payload: { message_id: m.mid, reaction: "love" } });
      else if (m.attachments?.length || m.is_unsupported) await reply("Instagram didn't let me see that one. Tap Share, then Copy link, and paste it here.");
    } catch (e) { await one("DEL", "mid:" + mid); throw e; }  // so Instagram's next try counts
  }

  async function instagram(req, url) {
    if (req.method === "GET") {
      const q = url.searchParams, challenge = q.get("hub.challenge") || "";
      return env.INSTAGRAM_VERIFY_TOKEN && same(q.get("hub.verify_token") || "", env.INSTAGRAM_VERIFY_TOKEN) && /^\w{1,100}$/.test(challenge) ? say(200, challenge) : say(403, "No.");
    }
    if (!env.INSTAGRAM_APP_SECRET) return say(503, "Murph is not set up here.");
    const raw = Buffer.from(await req.arrayBuffer());
    if (!same(req.headers.get("x-hub-signature-256") || "", "sha256=" + createHmac("sha256", env.INSTAGRAM_APP_SECRET).update(raw).digest("hex"))) { console.error("refused: the signature did not match"); return say(401, "Not from Instagram."); }
    const body = JSON.parse(raw.toString("utf8"));
    if (body.object === "instagram") for (const e of body.entry || []) {
      if (murph && String(e.id) !== murph) { console.error("ignored: a message for an account that is not Murph's"); continue; }  // the Meta app may serve other accounts too
      for (const ev of e.messaging || []) await message(String(e.id || ""), ev);
    }
    return say(200, "ok");
  }

  return async function (req) {
    try {
      const url = new URL(req.url), path = "/" + url.pathname.replace(/^\/+|\/+$/g, ""), way = req.method + " " + path;
      if (Number(req.headers.get("content-length") || 0) > 1e6) return say(413, "Too big.");
      if (path === "/instagram" && /^(GET|POST)$/.test(req.method)) return await instagram(req, url);
      if (way === "GET /" || way === "GET /privacy") return say(200, PRIVACY);
      if (await tooMany(req)) return say(429, "Too many tries. Wait a minute.");
      if (way === "POST /send") {
        const to = open(req, "s"); if (!to) return say(401, "This shortcut is not connected. Ask your agent to connect it again.");
        const text = (await req.text()).slice(0, 8000); let v = text; try { v = JSON.parse(text).link ?? ""; } catch {}
        const link = (String(v).match(/https?:\/\/\S+/g) || []).map(cleanLink).find(Boolean);
        if (!link) return say(400, "That is not a reel, TikTok or YouTube link.");
        await put(to.box, { id: randomBytes(12).toString("hex"), from: "share", link });
        return say(200, "Sent");
      }
      const who = open(req, "r"); if (!who) return say(way.startsWith("GET") ? 404 : 401, "No.");
      const { box } = who;
      if (way === "GET /inbox") return say(200, { items: await fresh(who) });
      if (way === "POST /done") { const ids = (await req.json()).ids; if (!Array.isArray(ids)) return say(400, "No."); await drop(box, (i) => ids.includes(i.id)); return say(200, "ok"); }
      if (way === "POST /forget") { await forget(box); return say(200, "ok"); }
      if (way === "POST /pair") {
        if (!env.INSTAGRAM_APP_SECRET || !handle) return say(200, {});  // Share to works without Murph
        const code = Array.from({ length: 8 }, () => LETTERS[randomInt(LETTERS.length)]).join("");
        await one("SET", "code:" + sha(code), box, "EX", CODE_MINUTES * 60);
        return say(200, { code: "MURPH-" + code, handle, minutes: CODE_MINUTES });
      }
      return say(404, "No.");
    } catch (e) { console.error("failed:", e?.name); return say(500, "Something went wrong."); }
  };
}

const PRIVACY = `Reel Inbox mailbox

This passes a reel you send from your phone to your own computer. Nothing else.

What it keeps: the link (or Instagram's address for the video) and its caption, until your computer picks it up, and never
longer than a day. While it waits it is locked with your own key, which the mailbox does not store. The host, Cloudflare, can
restore its database for up to 30 days, but a reel in an old copy stays locked. If you connect Murph, a scrambled form of your Instagram ID, so your reels go to your computer only.
What it does not keep: your name, your messages, your videos, or any tracking.
What it counts: how many times Murph is downloaded each day. That is a date and a number, with nothing about who.
To delete everything: send STOP to Murph, or ask your agent to disconnect.
`;
