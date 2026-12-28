// Checks a running mailbox from outside: node check.mjs https://ADDRESS
// Uses throwaway keys and cleans up. With INSTAGRAM_APP_SECRET set (test copies only) it also plays Instagram.
import assert from "node:assert/strict";
import { createHash, createHmac, randomBytes } from "node:crypto";
const home = process.argv[2].replace(/\/$/, ""), secret = process.env.INSTAGRAM_APP_SECRET, REEL = "https://www.instagram.com/reel/AbC/";
const keys = () => { const r = randomBytes(32).toString("hex"); return { read: "r_" + r, send: "s_" + createHash("sha256").update("send:" + r).digest("hex") }; };
const call = async (way, key, body, headers = {}) => {
  const [method, path] = way.split(" "), t0 = performance.now();
  const r = await fetch(home + path, { method, redirect: "manual", headers: { ...(key && { authorization: "Bearer " + key }), ...headers }, body: body && (typeof body === "string" ? body : JSON.stringify(body)) });
  const text = await r.text(); return { status: r.status, text, ms: Math.round(performance.now() - t0), json: text[0] === "{" ? JSON.parse(text) : null };
};
const inbox = async (k) => (await call("GET /inbox", k.read)).json.items, ok = (s) => console.log("ok  " + s);
const a = keys(), b = keys();

assert.match((await call("GET /privacy")).text, /Nothing else/); ok("privacy page");
let r = await call("POST /send", a.send, { link: REEL + "?igsh=x" }); assert.equal(r.text, "Sent"); ok(`send (${r.ms} ms)`);
r = await call("GET /inbox", a.read); assert.deepEqual(r.json.items.map((i) => [i.link, i.from]), [[REEL, "share"]]); ok(`readable at once by its owner (${r.ms} ms)`);
assert.deepEqual(await inbox(b), []); ok("invisible to another person");
assert.equal((await call("GET /inbox", a.send)).status, 404); assert.equal((await call("GET /inbox")).status, 404); assert.equal((await call("POST /send", a.read, { link: REEL })).status, 401); ok("the phone's key cannot read, no key gets nothing");
assert.equal((await call("POST /send", a.send, { link: "https://instagram.com.evil.com/reel/x" })).status, 400); ok("look-alike link refused");
await Promise.all(Array.from({ length: 8 }, (_, i) => call("POST /send", a.send, { link: `https://www.instagram.com/reel/r${i}/` }))); assert.equal((await inbox(a)).length, 9); ok("eight at once, none lost");
await call("POST /done", a.read, { ids: (await inbox(a)).slice(0, 4).map((i) => i.id) }); assert.equal((await inbox(a)).length, 5); ok("taken reels are dropped");
await call("POST /forget", a.read); assert.deepEqual(await inbox(a), []); ok("disconnect empties the box");

const dm = (from, message, sign = secret) => {
  const raw = JSON.stringify({ object: "instagram", entry: [{ id: "999", messaging: [{ sender: { id: from }, message: { mid: randomBytes(8).toString("hex"), ...message } }] }] });
  return call("POST /instagram", null, raw, { "x-hub-signature-256": "sha256=" + createHmac("sha256", sign).update(raw).digest("hex") });
};
if (secret) {
  const { code } = (await call("POST /pair", a.read)).json, CDN = "https://lookaside.fbsbx.com/ig_messaging_cdn/?asset_id=1";
  assert.equal((await dm("111", { text: code })).status, 200);
  assert.equal((await dm("111", { attachments: [{ type: "ig_reel", payload: { url: CDN, title: "Backflip é 🚲" } }] })).status, 200);
  assert.deepEqual((await inbox(a)).map((i) => [i.file, i.caption, i.from]), [[CDN, "Backflip é 🚲", "murph"]]); ok("signed message from Instagram arrives");
  assert.equal((await dm("111", { text: REEL }, "wrong")).status, 401); ok("wrong signature refused");
  await dm("111", { text: "STOP" }); assert.deepEqual(await inbox(a), []); ok("STOP empties the box");
} else {
  const { code } = (await call("POST /pair", a.read)).json;  // only when Murph is on
  assert.match(code || "MURPH-AAAAAAAA", /^MURPH-[A-Z2-9]{8}$/); ok(code ? "Murph is on and gives codes" : "Murph is off");
  assert.ok([401, 503].includes((await dm("111", { text: REEL }, "guess")).status)); ok("fake Instagram message refused");
}
let n = 0; for (let i = 0; i < 125 && (r = await call("POST /send", b.send, "x", { "x-forwarded-for": "10.0.0." + i, "x-real-ip": "10.0.0." + i })).status !== 429; i++) n++;
console.log(r.status === 429 ? "ok  floods are slowed, faked addresses do not help" : `NOT SLOWED after ${n}`);
