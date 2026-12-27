#!/bin/bash
# Sets this up for Claude Code and Codex on this Mac. Run it again any time to repair or update.
#   1. links the skill into ~/.claude/skills and ~/.agents/skills (where those agents look)
#   2. gets yt-dlp, the free tool that fetches videos from links, into ~/.reel-inbox (about 55 MB, checksum checked)
# No admin password, no accounts, no settings changed, nothing running in the background.
# Undo everything: install.sh --remove
set -e
here="$(cd "$(dirname "$0")" && pwd -P)"
own="$HOME/.reel-inbox"
reel="$here/skills/reel-inbox/scripts/reel"

if [ "$1" = "--remove" ]; then
  if [ -f "$own/mailbox.json" ]; then "$reel" disconnect || true; fi
  for d in "$HOME/.claude/skills" "$HOME/.agents/skills"; do
    if [ -L "$d/reel-inbox" ]; then rm "$d/reel-inbox"; echo "Removed: $d/reel-inbox"; fi
  done
  rm -rf "$own/yt-dlp" "$HOME/Library/Caches/reel-inbox"
  if [ "$here" = "$own/app" ]; then rm -rf "$own/app"; fi
  rmdir "$own" 2>/dev/null || true
  echo "Removed: yt-dlp and saved pictures"
  exit 0
fi

if [ "$(uname)" != Darwin ] || [ "$(sw_vers -productVersion | cut -d. -f1)" -lt 13 ]; then
  echo "This needs a Mac with macOS 13 or newer."; exit 1
fi
link() {
  mkdir -p "$1"
  if [ -e "$1/reel-inbox" ] && [ ! -L "$1/reel-inbox" ]; then
    echo "Left alone: $1/reel-inbox already exists and is not ours."; return
  fi
  ln -sfn "$here/skills/reel-inbox" "$1/reel-inbox"
  echo "Linked: $1/reel-inbox"
}
link "$HOME/.claude/skills"   # Claude Code
link "$HOME/.agents/skills"   # Codex
"$reel" setup
echo
"$reel" check
echo
echo 'Done. Copy a reel (Share > Copy link), then tell your agent what you want, like "make my jump feel like this reel".'
