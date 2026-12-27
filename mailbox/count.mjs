// Counts how many times Murph was downloaded each day. It keeps a date and a number, and nothing about who.
import { createHash, timingSafeEqual } from "node:crypto";

export const DOWNLOAD = "/murph.tar.gz";
const DAYS = 30, sha = (s) => createHash("sha256").update(s).digest();
const day = (now, back = 0) => new Date(now - back * 864e5).toISOString().slice(0, 10);

/** Setup uses curl, so browsers and most bots are left out. Add ?test to a download of your own to leave it out too. */
const counts = (req, url) => req.method === "GET" && !url.searchParams.has("test") && !req.headers.has("range") && /^curl\//i.test(req.headers.get("user-agent") || "");

/** Returns an answer for the download and the count page, or nothing for every other address. */
export function counter({ store, file, key, later = (p) => p, now = Date.now }) {
  return async (req) => {
    const url = new URL(req.url);
    if (url.pathname === DOWNLOAD) {
      const r = await file(req);
      // Counted after the file is on its way, so a counting problem can never break a setup.
      if (r.status === 200 && counts(req, url)) later(store([["INCR", "downloads:all"], ["INCR", "downloads:" + day(now())]]).catch(() => console.error("a download was not counted")));
      return r;
    }
    const tried = url.pathname.match(/^\/count\/([\w-]{20,100})$/)?.[1];
    if (!tried || !key || req.method !== "GET" || !timingSafeEqual(sha(tried), sha(key))) return;
    const days = Array.from({ length: DAYS }, (_, i) => day(now(), i)), [all, ...each] = await store([["GET", "downloads:all"], ...days.map((d) => ["GET", "downloads:" + d])]);
    const n = (v) => Number(v ?? 0).toLocaleString("en-US");
    const text = `Murph setups started: ${n(all)}\n\n${days.map((d, i) => `${d}  ${n(each[i])}`).join("\n")}\n\nEach is one download by curl, which is how setup gets Murph. Setting up twice, or updating, counts twice.\nIt cannot show how many finished. Days are in UTC.\n`;
    return new Response(text, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex", "referrer-policy": "no-referrer" } });
  };
}
