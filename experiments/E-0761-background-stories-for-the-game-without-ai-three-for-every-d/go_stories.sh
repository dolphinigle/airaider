#!/bin/sh
# The bulk run of the background stories; goes on where it stopped. As a service: systemd-run --user --unit=airaider-stories --nice=5 -p Restart=on-failure -p RestartSec=60 -E PATH="$PATH" "$PWD/go_stories.sh"
cd "$(dirname "$0")" && mkdir -p raw/actor && exec python3 actor.py bulk --at 6 >> raw/actor/bulk.log 2>&1
