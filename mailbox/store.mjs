// The few storage commands the mailbox uses, on top of anything that works like a Map of { v, end }.
export function commands(d, now = Date.now) {
  const live = (k) => { const v = d.get(k); if (v && v.end <= now()) { d.delete(k); return; } return v; };
  const list = (k) => live(k)?.v ?? [], keep = (k, v) => (v.length ? d.set(k, { end: live(k)?.end ?? Infinity, v }) : d.delete(k));
  const run = {
    GET: (k) => live(k)?.v ?? null, GETDEL: (k) => { const v = live(k)?.v ?? null; d.delete(k); return v; },
    SET: (k, v, ...o) => { if (o.includes("NX") && live(k)) return null; const i = o.indexOf("EX"); d.set(k, { v: String(v), end: i < 0 ? Infinity : now() + o[i + 1] * 1000 }); return "OK"; },
    DEL: (...ks) => { for (const k of ks) d.delete(k); }, INCR: (k) => { const n = Number(live(k)?.v ?? 0) + 1; d.set(k, { end: live(k)?.end ?? Infinity, v: String(n) }); return n; },
    EXPIRE: (k, s) => { const v = live(k); if (v) d.set(k, { v: v.v, end: now() + s * 1000 }); },
    LPUSH: (k, v) => keep(k, [v, ...list(k)]), LTRIM: (k, a, b) => keep(k, list(k).slice(a, b + 1)),
    LRANGE: (k) => [...list(k)], LREM: (k, _n, v) => keep(k, list(k).filter((x) => x !== v)),
  };
  return (cmds) => cmds.map(([c, ...a]) => { const r = run[c](...a); return ["GET", "GETDEL", "SET", "INCR", "LRANGE"].includes(c) ? r : null; });
}

/** For tests: remembers nothing after it stops. */
export function memory(now) {
  const data = new Map(), run = commands(data, now);
  return Object.assign(async (cmds) => run(cmds), { data });
}

/** The database can be briefly away, for example just after an update. Waits a moment and tries again, but never piles on when it is busy. */
export const steady = (run, wait = (ms) => new Promise((k) => setTimeout(k, ms))) => async (cmds) => {
  for (let i = 0; ; i++) {
    try { return await run(cmds); } catch (e) {
      const again = i < 2 && !e.overloaded && (e.retryable || !e.remote);  // "remote" means our own code failed there
      console.error("database:", e.message, again ? "(trying again)" : "(gave up)");
      if (!again) throw e;
      await wait(150 * 3 ** i);
    }
  }
};
