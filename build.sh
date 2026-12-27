#!/bin/bash
# For developers: rebuilds the ready-made program from its source. Users do not need this.
set -e
cd "$(dirname "$0")/skills/reel-inbox"
tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
for a in arm64 x86_64; do swiftc -O -suppress-warnings -target $a-apple-macos13 src/reel.swift -o "$tmp/$a" & pids="$pids $!"; done
for p in $pids; do wait $p; done
lipo -create "$tmp/arm64" "$tmp/x86_64" -output "$tmp/reel"
strip -x "$tmp/reel"; codesign -f -s - "$tmp/reel"
mv "$tmp/reel" scripts/reel
ls -l scripts/reel
