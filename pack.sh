#!/bin/bash
# Makes site/murph.tar.gz, the download on sendtomurph.com, from what is committed. git archive leaves out this Mac's user name.
# The license on GitHub names its maker; the copy in the download says Send to Murph.
set -e
cd "$(dirname "$0")"
license="$(git show HEAD:LICENSE | sed 's/^\(Copyright (c) [0-9]*\) .*/\1 Send to Murph/')"
git archive --format=tar.gz -o site/murph.tar.gz --add-virtual-file="LICENSE:$license" HEAD .claude-plugin README.md build.sh install.sh skills tests mailbox
ls -l site/murph.tar.gz
