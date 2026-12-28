# Send to Murph

**DM a reel to Murph. Tell your agent what you want.**

See something you like on Instagram? Tap **Share**, pick **Murph**, and keep scrolling. On your Mac, tell Claude Code or Codex:

> make the jump in my game feel like this reel

It looks at the actual frames (movement, timing, camera), not just the caption, and builds from that.

No account to make, no phone app, no Homebrew.

## Setup

Paste this into Claude Code or Codex:

> Install Murph from sendtomurph.com

Your agent reads that page, then does this:

```
mkdir -p ~/.reel-inbox/app
curl -fsSL https://sendtomurph.com/murph.tar.gz | tar -xz -C ~/.reel-inbox/app
~/.reel-inbox/app/install.sh
```

It ends with a code. DM that to [@sendtomurph](https://ig.me/m/sendtomurph) on Instagram, once, so Murph knows which Mac is yours.

**Honest count: 1 paste, 1 or more approvals from your agent, and 1 DM.**

What setup does: links one skill for each agent, gets [yt-dlp](https://github.com/yt-dlp/yt-dlp) (about 55 MB, from its official GitHub page, checked against its published checksum) into `~/.reel-inbox`, and asks our mailbox for your code. No password, no settings changed, nothing left running. The site counts downloads per day and keeps nothing about who; your Mac does not report back. Undo with `install.sh --remove`. Needs macOS 13 or newer.

## How the DMs work

A heart from Murph means the reel arrived. It waits in a small [mailbox](mailbox/) on Cloudflare, encrypted, until your Mac picks it up, and for a day at most. Your Mac only asks when your agent looks for a reel. DM a TikTok or YouTube link and that works too.

Send Murph STOP, or tell your agent "disconnect Murph", to undo it and delete everything.

## Good to know

- **Posts with several slides:** it uses the slide number if the link has one, otherwise slide 1, and checks the others itself if that does not fit.
- **Private posts:** screen-record it, AirDrop it to the Mac, and drag the file into the chat.
- **Codex asks for approval** to run it, because its sandbox blocks the internet.
- **It does not listen to sound.** Site captions are included when there are any.
- **It uses no login and no cookies.** Fetching from these sites can break when they change; running `install.sh` again gets the newest yt-dlp. It may also be against a site's terms, so use it for your own reference.
- **Without a DM:** paste a link or drag a video file into the chat. A link you just copied also works. When you point at a reel, it checks the clipboard for one Instagram, TikTok or YouTube link, and shows or saves nothing else on it. "Make me a Share to button" gives you an iPhone shortcut instead, which has not been tried on a real iPhone yet.
- Pictures and downloads stay in `~/Library/Caches/reel-inbox` and are deleted after 14 days without use. Your agent does send the pictures it opens to its own AI provider.

## What was tested (Dec 27, 2026)

| Test | Result |
|---|---|
| A real reel DMed to Murph | Murph replied to the code, put a heart on the reel, and it opened on the Mac, pictures ready in about 7 s. One person, one day |
| The setup line, in a fresh Codex with an empty home folder | 79 s, ending with the code to DM |
| Pretend bare Mac (no Homebrew, Python or developer tools, empty home folder) | Setup 14 s, first reel 2.6 s. macOS had already checked the same yt-dlp files on this Mac, so a truly new Mac will be slower: the first ever start took 26 s here |
| "make the jump in jump.js feel like this reel", in Codex | Worked twice: 3 flips, about 2.6 s of air, soft landing. 46 s from asking to finished, nearly all of it Codex thinking |
| Link copied on a real iPhone | Worked, with Handoff on |
| An unrelated request in Codex while a reel was copied | Correctly ignored the reel |
| Claude Code | Worked in one open session. A fresh session has not been tested |
| Public links from asking to pictures ready, first look | Instagram 3 to 7 s, TikTok 3 s, a 94 s YouTube Short about 7 s |
| Private or dead links, unsupported sites, look-alike addresses | Clear message, nothing fetched from the look-alikes |
| Another person's Mac, an Intel Mac, older macOS | **Not tested** |

## For developers

The program is one Swift file, `skills/reel-inbox/src/reel.swift`. `./build.sh` rebuilds the ready-made copy (needs Apple's developer tools). `python3 tests/test_reel.py` runs the offline tests (needs ffmpeg to make sample clips).

## License

[MIT](LICENSE). yt-dlp is a separate project with its own license; setup downloads it from its makers.
