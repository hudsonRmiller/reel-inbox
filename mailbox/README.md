# The mailbox

Gets a reel from a phone to that person's own Mac, for the two routes that cannot use the shared clipboard. Made to run on Cloudflare at https://sendtomurph.com, the same address as the setup page in `site/`. Share to is on and Murph is off.

| Route | Taps | Needs |
|---|---|---|
| Share to | Share > Share to... > Send to Murph | This mailbox, and the shortcut that `reel connect` makes |
| DM Murph | Share > Murph | This mailbox, plus the Meta steps below |

It keeps a link (or Instagram's address for the video) and the caption, for a day at most, and deletes it once the Mac has it. The phone's key can add a reel but not read any. It never opens a link.

**Deleting is not enough on its own:** Cloudflare can [restore this kind of database to any moment in the past 30 days](https://developers.cloudflare.com/durable-objects/api/sqlite-storage-api/). So each reel is locked before it is stored, with a key made from the owner's own key, which is never stored. An old copy cannot be read, by us or by Cloudflare. The mailbox does see each link for a moment as it passes through.

## Hosting it (switches on Share to)

It runs on Cloudflare Workers, with one Durable Object as the database. Both are on the [free plan](https://developers.cloudflare.com/durable-objects/platform/pricing/), up to 100,000 requests a day; past that, sending fails until the next day.

1. In this folder: `npx wrangler deploy`. It makes a project called `reel-inbox-mailbox` and prints its address.
2. Check it from outside: `node check.mjs https://ADDRESS`.
3. Put the address in `mailboxHome` in `skills/reel-inbox/src/reel.swift`, then run `./build.sh`.

## Switching on Murph

New Meta apps use "Unified login" (tokens start with `EA`). The older "Instagram login" is not offered to them, though its `IG` tokens still work here.

1. An Instagram **professional** account for Murph, with "Allow access to messages" on.
2. A published Meta app with that account connected and `instagram_basic` and `instagram_manage_messages` allowed. Its privacy page can be `https://sendtomurph.com/privacy`.
3. Three secrets, each set with `npx wrangler secret put NAME`: `INSTAGRAM_APP_SECRET`, `INSTAGRAM_TOKEN` (the account's token; without it Murph listens but never replies), `INSTAGRAM_VERIFY_TOKEN` (any long random text).
4. In the Meta app, under Configure webhooks, use `https://sendtomurph.com/instagram` and the same verify text, then turn on `messages`.
5. Turn it on for the account too: POST to `https://graph.facebook.com/v27.0/ACCOUNT_ID/subscribed_apps` with `subscribed_fields=messages` and the account's token.
6. Put the handle in `MURPH_HANDLE` in `wrangler.json` and deploy. While it is empty, nobody is offered a linking code.

## What has been tested

On Dec 27, 2026, through another account: a reel sent as a DM arrived as an `ig_reel` with a normal instagram.com link, was linked to a Mac with a code, and opened there in about 8 seconds. The sender had no role on the app, and the business was not verified. That was one person on one day. Meta's [webhook page](https://developers.facebook.com/documentation/instagram-platform/webhooks/setup) lists Business Verification for production use, so it may still ask for it.

Not tested: Murph's replies, and the shortcut on a real iPhone. The first send within a minute of the very first deploy failed once with a 500; the cause was not caught and it has not come back. Temporary database errors are now retried.

## The setup count

Each download of `murph.tar.gz` by `curl` adds one to that day's number. Only the date and the number are kept: no IP address, ID or cookie. Browsers, most bots, and downloads ending in `?test` are left out.

- **To read it:** open `https://ADDRESS/count/KEY`, where KEY is the `COUNT_KEY` secret (20 or more letters, digits, `-` or `_`). Without the secret there is no such page.
- **What it means:** setups started. Setting up twice, or updating, counts twice, and someone could inflate it on purpose. It cannot show who finished, because nothing on the Mac reports back.
