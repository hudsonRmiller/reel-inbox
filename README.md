# Reel inbox

**Copy a reel. Tell your agent what you want.**

See something you like on Instagram, TikTok or YouTube. Tap **Share**, then **Copy link**, and keep scrolling. On your Mac, tell Claude Code or Codex:

> make the jump in my game feel like this reel

It looks at the actual frames (movement, timing, camera), not just the caption, and builds from that.

No account, no bot, no phone app, no Homebrew.

## Setup

Paste this into Claude Code or Codex:

> Install Murph from sendtomurph.com

Your agent reads that page, then does this:

```
mkdir -p ~/.reel-inbox/app
curl -fsSL https://sendtomurph.com/murph.tar.gz | tar -xz -C ~/.reel-inbox/app
~/.reel-inbox/app/install.sh
```

**Honest count: 1 paste, 1 or more approvals from your agent, and 1 switch to check.** The switch is **Handoff**, which lets the iPhone and Mac share a clipboard. Mac: System Settings > General > AirDrop & Handoff. iPhone: Settings > General > AirDrop & Handoff. Both need the same Apple ID, Wi-Fi and Bluetooth, and to be near each other. Or skip it and paste links into the chat.

What setup does: links one skill for each agent, and gets [yt-dlp](https://github.com/yt-dlp/yt-dlp) (about 55 MB, from its official GitHub page, checked against its published checksum) into `~/.reel-inbox`. No password, no settings changed, nothing left running. The site counts downloads per day and keeps nothing about who; your Mac does not report back. Undo with `install.sh --remove`. Needs macOS 13 or newer.

## Another way to send: Share to

In Instagram: Share > Share to... > Send to Murph. It works away from the Mac and does not expire after two minutes. **It has not been tried on a real iPhone yet.**

To set it up, tell your agent "connect Share to". It makes a shortcut file; open it on the Mac and click Add Shortcut. It reaches the iPhone by itself if Shortcuts uses iCloud on both. "Disconnect Share to" undoes it.

Copying a link stays off our server. This route uses a small [mailbox](mailbox/) on Cloudflare. It keeps the link, encrypted, until your Mac picks it up, and for a day at most. Sending reels to Murph as an Instagram DM is built but not switched on.

## Good to know

- **A copied link lasts about two minutes** on the way from phone to Mac.
- **It only looks at the clipboard when you point at a reel**, and ignores everything except one Instagram, TikTok or YouTube link. Nothing else on it is shown or saved.
- **Posts with several slides:** it uses the slide number if the link has one, otherwise slide 1, and checks the others itself if that does not fit.
- **Private posts:** screen-record it, AirDrop it to the Mac, and drag the file into the chat.
- **Codex asks for approval** to run it, because its sandbox hides the clipboard.
- **It does not listen to sound.** Site captions are included when there are any.
- **It uses no login and no cookies.** Fetching from these sites can break when they change; running `install.sh` again gets the newest yt-dlp. It may also be against a site's terms, so use it for your own reference.
- Pictures and downloads stay in `~/Library/Caches/reel-inbox` and are deleted after 14 days without use. Your agent does send the pictures it opens to its own AI provider.

## What was tested (Dec 27, 2026)

| Test | Result |
|---|---|
| Pretend bare Mac (no Homebrew, Python or developer tools, empty home folder) | Setup 14 s, first reel 2.6 s. macOS had already checked the same yt-dlp files on this Mac, so a truly new Mac will be slower: the first ever start took 26 s here |
| Link copied on a real iPhone | Worked, with Handoff on |
| "make the jump in jump.js feel like this reel", in Codex | Worked twice: 3 flips, about 2.6 s of air, soft landing. 46 s from asking to finished, nearly all of it Codex thinking |
| An unrelated request in Codex while a reel was copied | Correctly ignored the reel |
| Claude Code | Worked in one open session. A fresh session has not been tested |
| Public links from asking to pictures ready, first look | Instagram 3 to 7 s, TikTok 3 s, a 94 s YouTube Short about 7 s |
| Private or dead links, unsupported sites, look-alike addresses | Clear message, nothing fetched from the look-alikes |
| Another person's Mac, an Intel Mac, older macOS | **Not tested** |

## For developers

The program is one Swift file, `skills/reel-inbox/src/reel.swift`. `./build.sh` rebuilds the ready-made copy (needs Apple's developer tools). `python3 tests/test_reel.py` runs the offline tests (needs ffmpeg to make sample clips).

## License

[MIT](LICENSE). yt-dlp is a separate project with its own license; setup downloads it from its makers.
