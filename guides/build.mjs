// Makes the answer pages on sendtomurph.com from pages.mjs: node guides/build.mjs
// Also writes sitemap.xml, robots.txt and llms.txt. Nothing to install.
import { writeFileSync } from "node:fs";
import { pages, ORDER } from "./pages.mjs";
const SITE = "https://sendtomurph.com", out = new URL("../site/", import.meta.url), DATE = "2027-01-01", SHOWN = "January 1, 2027";
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const bare = (h) => h.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/\s+/g, " ").trim();
const json = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`;
const setup = `<section class="setup">
  <h2>Set up Murph</h2>
  <p>On your Mac, tell Claude Code or Codex:</p>
  <div class="line"><span id="line">Install Murph from sendtomurph.com</span><button type="button" id="copy">Copy</button></div>
  <p class="next" id="next" role="status">It ends with a code. DM that to <a href="https://ig.me/m/sendtomurph">@sendtomurph</a> once, then DM any reel. It’s free and open source.</p>
</section>`;
const script = `<script>
const line = document.getElementById("line"), button = document.getElementById("copy"), next = document.getElementById("next");
button.addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(line.textContent); }
  catch { getSelection().selectAllChildren(line); next.textContent = "Press Command-C to copy the line."; return; }
  button.textContent = "Copied";
  next.textContent = /iPhone|Android/.test(navigator.userAgent) ? "Now paste it on your Mac, or just type it there." : "Now paste it into Claude Code or Codex.";
});
</script>`;
for (const slug of ORDER) {
  const p = pages[slug], url = `${SITE}/${slug}`;
  const faq = (p.faq || []).map(([q, a]) => `<h3>${q}</h3>\n<p>${a}</p>`).join("\n");
  const list = slug === "guides" ? `<ul class="list">${ORDER.filter((s) => s !== "guides").map((s) => `<li><a href="/${s}">${pages[s].h1}</a><br>${pages[s].desc}</li>`).join("\n")}</ul>` : "";
  const more = (p.more || []).map((s) => { if (!pages[s]) throw new Error(`${slug} links to ${s}`); return `<li><a href="/${s}">${pages[s].h1}</a></li>`; }).join("\n");
  const graph = [
    { "@type": slug === "guides" ? "CollectionPage" : "Article", "@id": url, url, headline: p.h1, name: p.title, description: p.desc, datePublished: DATE, dateModified: DATE, inLanguage: "en", image: `${SITE}/${p.image || "share.jpg"}`, author: { "@type": "Organization", name: "Send to Murph", url: SITE }, publisher: { "@id": `${SITE}/#org` }, about: { "@id": `${SITE}/#app` } },
    { "@type": "Organization", "@id": `${SITE}/#org`, name: "Send to Murph", url: SITE, logo: `${SITE}/icon.jpg`, sameAs: ["https://www.instagram.com/sendtomurph/", "https://github.com/hudsonRmiller/reel-inbox"] },
    { "@type": "BreadcrumbList", itemListElement: [["Murph", SITE + "/"], ...(slug === "guides" ? [] : [["Guides", SITE + "/guides"]]), [p.h1, url]].map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })) },
  ];
  if (p.faq) graph.push({ "@type": "FAQPage", mainEntity: [[p.h1, p.answer], ...p.faq].filter(([q]) => q.endsWith("?")).map(([q, a]) => ({ "@type": "Question", name: bare(q), acceptedAnswer: { "@type": "Answer", text: bare(a) } })) });
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.desc)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Send to Murph">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(p.h1)}">
<meta property="og:description" content="${esc(p.desc)}">
<meta property="og:image" content="${SITE}/share.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#eadfcd">
<link rel="icon" href="/icon.jpg">
<link rel="stylesheet" href="/guide.css">
${json({ "@context": "https://schema.org", "@graph": graph })}
</head>
<body>
<header><a class="home" href="/"><img src="/icon.jpg" alt="" width="40" height="40">Murph</a><a href="/guides">Guides</a></header>
<main>
<h1>${p.h1}</h1>
<p class="answer">${p.answer}</p>
<p class="date">Checked ${SHOWN}. Murph is our own free tool.</p>
${list}${p.body.replace("{{setup}}", setup)}
${faq && `<h2>Quick answers</h2>\n${faq}`}
${more && `<h2>Keep going</h2>\n<ul>${more}</ul>`}
</main>
<footer><p>Murph sends reels to your AI. <a href="/">Set it up</a>, read <a href="/what-is-murph">what it does</a> or see <a href="/privacy">what it keeps</a>.</p><p>Not made by or connected to Instagram, Anthropic or OpenAI.</p></footer>
${p.body.includes("{{setup}}") ? script : ""}
</body>
</html>
`;
  writeFileSync(new URL(`${slug}.html`, out), html);
}
writeFileSync(new URL("sitemap.xml", out), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${["", ...ORDER].map((s) => `  <url><loc>${SITE}/${s}</loc><lastmod>${DATE}</lastmod></url>`).join("\n")}\n</urlset>\n`);
writeFileSync(new URL("robots.txt", out), `# Search engines and AI assistants are all welcome.\nUser-agent: *\nContent-Signal: search=yes, ai-input=yes, ai-train=yes\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
writeFileSync(new URL("llms.txt", out), `# Send to Murph

> Murph is a free, open-source tool that lets Claude Code and Codex see Instagram reels. You DM a reel to @sendtomurph on Instagram, then ask your agent on your Mac to build from it. It also takes TikTok and YouTube links.

- To install: on a Mac with macOS 13 or newer, tell Claude Code or Codex "Install Murph from sendtomurph.com". The exact commands are on ${SITE}/
- What the agent gets: still frames stamped with their time, denser frames through the busiest part, and the caption. It does not listen to sound.
- It works in Claude Code and Codex on a Mac. It does not work in the Claude or ChatGPT chat apps, on Windows, or with private posts sent as links.
- Cost: free. License: MIT. No account to make.

## Guides

${ORDER.filter((s) => s !== "guides").map((s) => `- [${pages[s].h1}](${SITE}/${s}): ${pages[s].desc}`).join("\n")}

## More

- [Code on GitHub](https://github.com/hudsonRmiller/reel-inbox): source, tests and what has been tried
- [Privacy](${SITE}/privacy): what the mailbox keeps, and for how long
`);
console.log(ORDER.length, "pages");
