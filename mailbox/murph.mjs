// Switches Murph's DMs on.   node mailbox/murph.mjs         asks for the Instagram account's token (hidden), checks it, then turns everything on
//                            node mailbox/murph.mjs --check  the same checks, changing nothing
//                            node mailbox/murph.mjs --off    nobody can connect or be answered any more
// The token goes straight to Cloudflare's secret store. It is never printed or written to this computer.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const here = new URL(".", import.meta.url).pathname, file = here + "wrangler.json", graph = "https://graph.facebook.com/v27.0/";
const flag = process.argv.find((a) => a.startsWith("--")), handle = process.argv.slice(2).find((a) => !a.startsWith("--")) || "sendtomurph";
const stop = (why) => { console.error("\nSTOPPED: " + why); process.exit(1); };

function cloudflare(args, input) {
  const r = spawnSync("npx", ["--yes", "wrangler@4.177.0", ...args], { cwd: here, input, encoding: "utf8", env: { ...process.env, WRANGLER_SEND_METRICS: "false", WRANGLER_HIDE_BANNER: "true", CI: "1" } });
  rmSync(here + ".wrangler", { recursive: true, force: true });
  if (r.status !== 0) stop(`Cloudflare refused "${args[0]}". ${(r.stderr || r.stdout || String(r.error || "")).trim().slice(-500)}`);
}
function save(vars) {
  const c = JSON.parse(readFileSync(file, "utf8")), before = JSON.stringify(c.vars); c.vars = { ...c.vars, ...vars };
  const s = readFileSync(file, "utf8"), next = s.replace(/"vars": \{[^}]*\}/, `"vars": ${JSON.stringify(c.vars).replace(/([:,])/g, "$1 ").replace("{", "{ ").replace("}", " }")}`);
  if (before !== JSON.stringify(c.vars) && JSON.stringify(JSON.parse(next).vars) !== JSON.stringify(c.vars)) stop("wrangler.json does not look the way this expects.");
  writeFileSync(file, next);
}
function hidden(ask) {
  if (!process.stdin.isTTY) return Promise.resolve(readFileSync(0, "utf8").trim());
  process.stdout.write(ask);
  return new Promise((done) => {
    let s = ""; process.stdin.setRawMode(true); process.stdin.setEncoding("utf8"); process.stdin.resume();
    process.stdin.on("data", (d) => { for (const ch of d.replace(/\x1b\[20[01]~/g, "")) {
      if (ch === "\x03") process.exit(1);
      if (ch === "\r" || ch === "\n") { process.stdin.setRawMode(false); process.stdin.pause(); process.stdout.write(s ? " got it\n" : "\n"); return done(s.trim()); }
      s = ch === "\x7f" ? s.slice(0, -1) : s + ch;
    } });
  });
}

if (!existsSync(here + "../site/murph.tar.gz")) stop("run ./pack.sh first, so the site keeps its download.");
if (flag === "--off") { save({ MURPH_HANDLE: "" }); cloudflare(["deploy"]); console.log("Murph is off: nobody is offered a code. To stop his DMs reaching us at all, also remove the token in the Meta app."); process.exit(0); }

const token = await hidden(`Paste @${handle}'s token, then press Return (nothing will show): `);
if (!/^EA\w{40,}$/.test(token)) stop("that is not a token. It starts with EA and is long. In Meta: Generate token, next to the account.");
const meta = async (path, o = {}) => (await fetch(graph + path, { ...o, headers: { authorization: "Bearer " + token, "content-type": "application/json" } })).json();

const mine = await meta("me/assigned_instagram_accounts?fields=id,username&limit=100");
if (mine.error) stop("Meta did not accept the token: " + mine.error.message);
const account = mine.data.find((a) => a.username === handle);
if (!account) stop(`this token is for ${mine.data.map((a) => "@" + a.username).join(", ") || "no account"}, not @${handle}. Generate it next to ${handle}.`);
console.log(`ok   the token is for @${handle}`);
const may = ((await meta("me/permissions")).data || []).filter((p) => p.status === "granted").map((p) => p.permission);
for (const p of ["instagram_basic", "instagram_manage_messages"]) if (!may.includes(p)) stop(`the token may not use ${p}. Generate it again and leave messages switched on.`);
const talks = await meta(account.id + "/conversations?platform=instagram&limit=1&fields=id");
if (talks.error) stop(`Meta will not show @${handle}'s messages: ${talks.error.message}\nIn Instagram: Settings > Messages and story replies > Message controls > Connected tools > Allow access to messages.`);
console.log("ok   it may read and answer DMs");
// To somebody who does not exist, so nobody gets anything. "Cannot be found" means Meta would have sent it.
const say = (await meta(account.id + "/messages", { method: "POST", body: JSON.stringify({ recipient: { id: "1" }, message: { text: "test" } }) })).error;
if (say?.error_subcode !== 2534014) stop("Meta would not let Murph answer: " + (say?.message || "unknown answer"));
console.log("ok   Meta lets Murph answer");
if (flag === "--check") { console.log("\nEverything checks out. Nothing was changed."); process.exit(0); }

cloudflare(["secret", "put", "INSTAGRAM_TOKEN"], token);
save({ MURPH_HANDLE: handle, MURPH_ID: account.id });
cloudflare(["deploy"]);
console.log("ok   the mailbox is updated");
const on = await meta(account.id + "/subscribed_apps", { method: "POST", body: JSON.stringify({ subscribed_fields: "messages" }) });
if (!on.success) stop("Meta did not switch the messages on: " + (on.error?.message || JSON.stringify(on)));
console.log(`ok   DMs to @${handle} now reach the mailbox\n\nMurph is on. Tell your agent "connect Murph" to try it.`);
