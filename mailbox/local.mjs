// For tests and trying things out: the same mailbox on this computer only, remembering nothing after it stops.
import { createServer } from "node:http";
import { mailbox } from "./mailbox.mjs";
import { memory } from "./store.mjs";
const handler = mailbox({ store: memory(), env: process.env, fetch: async () => new Response("{}") });  // never talks to Instagram
const server = createServer(async (q, s) => {
  const parts = []; for await (const c of q) parts.push(c);
  const r = await handler(new Request("http://localhost" + q.url, { method: q.method, headers: q.headers, body: parts.length ? Buffer.concat(parts) : undefined }));
  s.writeHead(r.status, Object.fromEntries(r.headers)); s.end(await r.text());
}).listen(Number(process.env.PORT || 0), "127.0.0.1", () => console.log(`http://127.0.0.1:${server.address().port}`));
