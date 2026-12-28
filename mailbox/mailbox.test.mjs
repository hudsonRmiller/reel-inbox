import test from "node:test";
import assert from "node:assert/strict";
import { createHash, createHmac, randomBytes } from "node:crypto";
import { cleanLink, kinds, mailbox, metaFile } from "./mailbox.mjs";
import { memory, steady } from "./store.mjs";
import { counter, DOWNLOAD } from "./count.mjs";

const sha = (s) => createHash("sha256").update(s).digest("hex"), SECRET = "test-secret";
const CDN = "https://lookaside.fbsbx.com/ig_messaging_cdn/?asset_id=1&signature=x", REEL = "https://www.instagram.com/reel/AbC/";

function world(extra = {}) {
  const w = { t: 1.8e12, sent: [], n: 0 };
  w.store = memory(() => w.t);
  w.fail = false;
  w.h = mailbox({ now: () => w.t, store: async (c) => { if (w.fail && c[1]?.[0] === "LPUSH") throw new Error("down"); return w.store(c); },
    env: { INSTAGRAM_APP_SECRET: SECRET, INSTAGRAM_VERIFY_TOKEN: "vt", INSTAGRAM_TOKEN: "IGtok", MURPH_HANDLE: "murph.test", ...extra },
    fetch: async (u, o) => { if (u.includes("refresh_access_token")) { w.renewed = (w.renewed || 0) + 1; return Response.json({ access_token: "tok2" }); } w.sent.push({ to: u, auth: o.headers.authorization, ...JSON.parse(o.body) }); return Response.json({}); } });
  w.call = async (method, path, key, body, headers = {}) => {
    const r = await w.h(new Request("https://box.test" + path, { method, headers: { ...(key && { authorization: "Bearer " + key }), ...headers }, body: body && (typeof body === "string" ? body : JSON.stringify(body)) }));
    const t = await r.text(); return { status: r.status, text: t, json: t[0] === "{" ? JSON.parse(t) : null };
  };
  w.dm = (from, message, sign = SECRET) => {
    const raw = JSON.stringify({ object: "instagram", entry: [{ id: "999", messaging: [{ sender: { id: from }, recipient: { id: "999" }, message: { mid: "m" + ++w.n, ...message } }] }] });
    return w.call("POST", "/instagram", null, raw, { "x-hub-signature-256": "sha256=" + createHmac("sha256", sign).update(raw).digest("hex") });
  };
  w.inbox = async (k) => (await w.call("GET", "/inbox", k.read)).json.items;
  w.pair = async (k, from) => { const { code } = (await w.call("POST", "/pair", k.read)).json; await w.dm(from, { text: "hey " + code.toLowerCase() }); return code; };
  return w;
}
const keys = () => { const r = randomBytes(32).toString("hex"); return { read: "r_" + r, send: "s_" + sha("send:" + r) }; };

test("links are rebuilt and strangers refused", () => {
  assert.equal(cleanLink("https://www.instagram.com/someone/reel/AbC/?igsh=track"), REEL);
  assert.equal(cleanLink("https://www.instagram.com/p/AbC/?img_index=3&x=1"), "https://www.instagram.com/p/AbC/?img_index=3");
  assert.equal(cleanLink("https://youtu.be/abcdefghijk?si=x"), "https://www.youtube.com/watch?v=abcdefghijk");
  assert.equal(cleanLink("https://vm.tiktok.com/ZM1/"), "https://vm.tiktok.com/ZM1/");
  for (const bad of ["https://instagram.com.evil.com/reel/x", "https://instagram.com@evil.com/reel/x", "https://www.instagram.com:9/reel/x", "file:///etc/passwd", "http://127.0.0.1/reel/x", "https://www.instagram.com/someone/", "", null])
    assert.equal(cleanLink(bad), null, String(bad));
  assert.ok(metaFile(CDN));
  for (const bad of ["http://lookaside.fbsbx.com/x", "https://evilfbsbx.com/x", "https://fbsbx.com.evil.com/", "https://a@x.fbcdn.net/"]) assert.equal(metaFile(bad), null, bad);
});

test("share to: the phone can add but not read, and only its own box", async () => {
  const w = world(), a = keys(), b = keys();
  assert.equal((await w.call("POST", "/send", a.send, { link: "Look " + REEL + "?igsh=1" })).text, "Sent");
  assert.deepEqual((await w.inbox(a)).map((i) => [i.link, i.from]), [[REEL, "share"]]);
  assert.deepEqual(await w.inbox(b), []);
  assert.equal((await w.call("GET", "/inbox", a.send)).status, 404);
  assert.equal((await w.call("POST", "/send", a.read, { link: REEL })).status, 401);
  assert.equal((await w.call("POST", "/send", a.send, { link: "https://evil.com/reel/x" })).status, 400);
  await w.call("POST", "/done", a.read, { ids: [(await w.inbox(a))[0].id] });
  assert.deepEqual(await w.inbox(a), []);
});

test("things expire after a day and a box holds twenty", async () => {
  const w = world(), a = keys();
  for (let i = 0; i < 25; i++) await w.call("POST", "/send", a.send, { link: `https://www.instagram.com/reel/r${i}/` });
  const got = await w.inbox(a);
  assert.equal(got.length, 20); assert.match(got[0].link, /r24/);
  w.t += 86401e3;
  assert.deepEqual(await w.inbox(a), []);
});

test("murph: connect once with a code, then a shared reel arrives with a heart", async () => {
  const w = world(), a = keys(), b = keys(), code = await w.pair(a, "111");
  assert.match(w.sent.at(-1).message.text, /^Connected/);
  await w.dm("222", { text: code });                       // a code works once
  assert.match(w.sent.at(-1).message.text, /run out/);
  await w.dm("111", { attachments: [{ type: "ig_reel", payload: { url: CDN, title: "Backflip", reel_video_id: "5" } }] });
  assert.deepEqual((await w.inbox(a)).map((i) => [i.file, i.caption, i.from]), [[CDN, "Backflip", "murph"]]);
  assert.equal(w.sent.at(-1).sender_action, "react");
  assert.deepEqual(await w.inbox(b), []);
  await w.dm("111", { text: "this " + REEL });
  assert.equal((await w.inbox(a))[0].link, REEL);
  assert.equal(w.renewed, 1); assert.equal(w.sent.at(-1).auth, "Bearer tok2");
  assert.ok(![...w.store.data.keys()].some((k) => k.includes("111")), "the Instagram ID is not stored as is");
});

test("murph: codes run out, strangers get one hello, nothing of theirs is kept", async () => {
  const w = world(), a = keys(), { code } = (await w.call("POST", "/pair", a.read)).json;
  w.t += 61 * 60e3;
  await w.dm("111", { text: code }); assert.match(w.sent.at(-1).message.text, /run out/);
  const n = w.sent.length;
  await w.dm("333", { text: REEL }); await w.dm("333", { text: REEL });
  assert.equal(w.sent.length, n + 1); assert.match(w.sent.at(-1).message.text, /Install Murph from sendtomurph\.com/);
  assert.ok(w.sent.at(-1).message.text.length < 1000);  // Instagram's limit
  assert.ok(![...w.store.data.values()].some((v) => String(v.v).includes("AbC")));
});

test("murph: other accounts on the same Meta app are left alone", async () => {
  const w = world({ MURPH_ID: "777" }), a = keys(); await w.pair(a, "111");  // these arrive for account 999
  await w.dm("111", { text: REEL }); assert.equal(w.sent.length, 0); assert.deepEqual(await w.inbox(a), []);
  const m = world({ MURPH_ID: "999" }); await m.pair(a, "111"); await m.dm("111", { text: REEL });
  assert.equal((await m.inbox(a)).length, 1);
});

test("murph: only Instagram's own signature counts", async () => {
  const w = world(), a = keys(); await w.pair(a, "111");
  assert.equal((await w.dm("111", { text: REEL }, "wrong")).status, 401);
  assert.equal((await w.call("POST", "/instagram", null, "{}")).status, 401);
  assert.deepEqual(await w.inbox(a), []);
  assert.equal((await w.call("GET", "/instagram?hub.mode=subscribe&hub.verify_token=vt&hub.challenge=123")).text, "123");
  assert.equal((await w.call("GET", "/instagram?hub.verify_token=no&hub.challenge=123")).status, 403);
  assert.equal((await world({ INSTAGRAM_VERIFY_TOKEN: "" }).call("GET", "/instagram?hub.challenge=123")).status, 403);
});

test("murph: repeats, failures, unsending, unsupported and STOP", async () => {
  const w = world(), a = keys(); await w.pair(a, "111");
  await w.dm("111", { mid: "same", text: REEL }); await w.dm("111", { mid: "same", text: REEL });
  assert.equal((await w.inbox(a)).length, 1);
  await w.dm("111", { mid: "same", is_deleted: true }); assert.deepEqual(await w.inbox(a), []);
  w.fail = true; assert.equal((await w.dm("111", { mid: "again", text: REEL })).status, 500);
  w.fail = false; await w.dm("111", { mid: "again", text: REEL }); assert.equal((await w.inbox(a)).length, 1);
  await w.dm("999", { is_echo: true, text: REEL });
  await w.dm("111", { attachments: [{ type: "ig_reel", payload: { url: "https://evil.com/x.mp4" } }] });
  assert.match(w.sent.at(-1).message.text, /Copy link/); assert.equal((await w.inbox(a)).length, 1);
  await w.dm("111", { text: "Stop" }); assert.deepEqual(await w.inbox(a), []);
  await w.dm("111", { text: REEL }); assert.deepEqual(await w.inbox(a), []);
});

test("share to works with no Murph, floods are slowed, disconnect empties the box", async () => {
  const w = world({ INSTAGRAM_APP_SECRET: "" }), a = keys();
  assert.deepEqual((await w.call("POST", "/pair", a.read)).json, {});
  assert.equal((await w.call("POST", "/instagram", null, "{}")).status, 503);
  await w.call("POST", "/send", a.send, { link: REEL }); await w.call("POST", "/forget", a.read); assert.deepEqual(await w.inbox(a), []);
  let last; for (let i = 0; i < 70; i++) last = await w.call("POST", "/send", a.send, "x"); assert.equal(last.status, 429);
});

test("what is kept is locked, and only its owner's key opens it", async () => {
  const w = world(), a = keys(), b = keys(); await w.pair(a, "111");
  await w.call("POST", "/send", a.send, { link: REEL });
  await w.dm("111", { attachments: [{ type: "ig_reel", payload: { url: CDN, title: "Backflip" } }] });
  const kept = JSON.stringify([...w.store.data]);
  for (const s of ["AbC", "instagram.com", "fbsbx", "Backflip", a.read.slice(2), a.send.slice(2)]) assert.ok(!kept.includes(s), s + " can be read in the database");
  assert.equal((await w.inbox(a)).length, 2);
  // Someone with the database who swaps a's box for their own still cannot open it.
  await w.call("POST", "/send", b.send, { link: REEL });
  const [boxA, boxB] = [...w.store.data.keys()].filter((x) => x.startsWith("box:"));
  w.store.data.set(boxB, w.store.data.get(boxA));
  assert.equal((await w.call("GET", "/inbox", b.read)).status, 500);
});

test("one address is slowed without slowing others", async () => {
  const w = world(), a = keys(), from = (ip) => w.call("POST", "/send", a.send, { link: REEL }, { "cf-connecting-ip": ip, "x-forwarded-for": String(Math.random()) });
  let last; for (let i = 0; i < 61; i++) last = await from("2001:db8:1:2::" + i);
  assert.equal(last.status, 429);
  assert.equal((await from("203.0.113.9")).status, 200);
});

test("a brief database failure is retried, without doubling a reel", async () => {
  const w = world(), a = keys(), real = w.store; let bad = 0;
  w.store = Object.assign(steady(async (c) => { const out = await real(c); if (c[1]?.[0] === "LPUSH" && bad-- > 0) throw Object.assign(new Error("away"), { retryable: true }); return out; }, () => {}), { data: real.data });
  bad = 2; assert.equal((await w.call("POST", "/send", a.send, { link: REEL })).text, "Sent");
  assert.equal((await w.inbox(a)).length, 1);
  bad = 3; assert.equal((await w.call("POST", "/send", a.send, { link: REEL })).status, 500);
  let tries = 0; await assert.rejects(steady(() => { tries++; throw Object.assign(new Error("busy"), { overloaded: true, retryable: true }); })([])); assert.equal(tries, 1);
});

test("murph works with both kinds of Meta key", async () => {
  for (const [key, host, used] of [["IGtok", "graph.instagram.com", "Bearer tok2"], ["EAAtok", "graph.facebook.com", "Bearer EAAtok"]]) {
    const w = world({ INSTAGRAM_TOKEN: key }), a = keys(); await w.pair(a, "111");
    assert.deepEqual([new URL(w.sent[0].to).hostname, w.sent[0].auth, !!w.renewed], [host, used, key[0] === "I"]);
    await w.dm("111", { attachments: [{ type: "ig_reel", payload: { url: CDN } }] }); assert.equal(w.sent.at(-1).payload.reaction, "love");
  }
  const w = world({ INSTAGRAM_TOKEN: "" }), a = keys(); await w.pair(a, "111"); await w.dm("111", { text: REEL });
  assert.equal(w.sent.length, 0); assert.equal((await w.inbox(a)).length, 1);  // no key: Murph listens but says nothing
});

test("the setup log shows the sort of message, never what it says", () => {
  const out = JSON.stringify(kinds({ mid: "MID", text: "private words", attachments: [{ type: "ig_reel", payload: { url: CDN, title: "Backflip" } }] }));
  assert.match(out, /ig_reel.*url,title.*lookaside.fbsbx.com.*"usable":true/);
  for (const s of ["private", "Backflip", "MID", "asset_id"]) assert.ok(!out.includes(s), s);
});

test("downloads are counted by day, and nothing else is kept", async () => {
  let t = Date.parse("2027-01-05T10:00:00Z"); const store = memory(() => t), key = "k".repeat(30), waits = [];
  const count = counter({ store, key, now: () => t, later: (p) => waits.push(p), file: async (r) => new Response("file", { status: new URL(r.url).searchParams.has("gone") ? 404 : 200 }) });
  const go = (path, headers = { "user-agent": "curl/8.7.1", "cf-connecting-ip": "203.0.113.9" }, method = "GET") => count(new Request("https://x.test" + path, { method, headers }));
  assert.equal(await (await go(DOWNLOAD)).text(), "file"); await go(DOWNLOAD);
  t += 864e5; await go(DOWNLOAD);
  await go(DOWNLOAD + "?test"); await go(DOWNLOAD + "?gone"); await go(DOWNLOAD, { "user-agent": "Mozilla/5.0 (compatible; Googlebot/2.1)" }); await go(DOWNLOAD, {}); await go(DOWNLOAD, undefined, "HEAD");
  await go(DOWNLOAD, { "user-agent": "curl/8.7.1", range: "bytes=0-1" });
  await Promise.all(waits);
  assert.deepEqual([...store.data].map(([k, v]) => [k, v.v]).sort(), [["downloads:2027-01-05", "2"], ["downloads:2027-01-06", "1"], ["downloads:all", "3"]]);
  const page = await (await go("/count/" + key)).text();
  assert.match(page, /started: 3\n/); assert.match(page, /2027-01-06  1\n2027-01-05  2\n2027-01-04  0\n/);
  for (const p of ["/count", "/count/", "/count/" + "x".repeat(30), "/inbox"]) assert.equal(await go(p), undefined);
  assert.equal(await counter({ store, file: async () => {} })(new Request("https://x.test/count/undefined-undefined-undefined")), undefined);  // no key set: no page
});

test("a counting problem never breaks a setup", async () => {
  const waits = [], count = counter({ store: async () => { throw new Error("away"); }, later: (p) => waits.push(p), file: async () => new Response("file") });
  assert.equal(await (await count(new Request("https://x.test" + DOWNLOAD, { headers: { "user-agent": "curl/8" } }))).text(), "file");
  await Promise.all(waits);
});
