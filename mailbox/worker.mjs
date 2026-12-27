// Cloudflare's way in. One small database (a Durable Object) holds every box, so what is sent can be read back at once.
import { DurableObject } from "cloudflare:workers";
import { counter } from "./count.mjs";
import { mailbox } from "./mailbox.mjs";
import { commands, steady } from "./store.mjs";

export class Boxes extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    const sql = ctx.storage.sql, counts = new Map();  // visit counts stay in memory: nothing worth writing down
    sql.exec("CREATE TABLE IF NOT EXISTS kept (k TEXT PRIMARY KEY, v TEXT NOT NULL, until INTEGER) WITHOUT ROWID");
    sql.exec("CREATE INDEX IF NOT EXISTS ends ON kept (until) WHERE until IS NOT NULL");
    const brief = (k) => k.startsWith("rate:");
    this.run = commands({
      get(k) { if (brief(k)) return counts.get(k); const [r] = sql.exec("SELECT v, until FROM kept WHERE k = ?", k); return r && { v: JSON.parse(r.v), end: r.until ?? Infinity }; },
      set(k, { v, end }) {
        if (brief(k)) { if (counts.size > 5000) counts.clear(); return counts.set(k, { v, end }); }
        sql.exec("INSERT OR REPLACE INTO kept (k, v, until) VALUES (?, ?, ?)", k, JSON.stringify(v), end === Infinity ? null : end);
      },
      delete(k) { if (brief(k)) return counts.delete(k); sql.exec("DELETE FROM kept WHERE k = ?", k); },
    });
  }
  async store(cmds) {
    const out = this.ctx.storage.transactionSync(() => this.run(cmds));
    if (cmds.some(([c]) => c === "SET" || c === "EXPIRE")) await this.wake();
    return out;
  }
  // Deletes things the moment their time is up, even if nobody ever comes back for them.
  async wake() {
    const [{ next }] = this.ctx.storage.sql.exec("SELECT min(until) AS next FROM kept WHERE until IS NOT NULL"), set = await this.ctx.storage.getAlarm();
    if (next !== null && (set === null || next < set)) await this.ctx.storage.setAlarm(next);
  }
  async alarm() {
    this.ctx.storage.sql.exec("DELETE FROM kept WHERE until <= ?", Date.now());
    await this.wake();
  }
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url), home = "sendtomurph.com";
    if (url.hostname.endsWith(home) && (url.protocol === "http:" || url.hostname !== home)) return Response.redirect(`https://${home}${url.pathname}${url.search}`, 301);
    if (url.pathname === "/") return env.ASSETS.fetch(req);  // the setup page
    const store = steady((cmds) => env.BOXES.get(env.BOXES.idFromName("all")).store(cmds));
    const count = counter({ store, key: env.COUNT_KEY, file: (r) => env.ASSETS.fetch(r), later: (p) => ctx.waitUntil(p) });
    return (await count(req)) ?? mailbox({ env, store })(req);
  },
};
