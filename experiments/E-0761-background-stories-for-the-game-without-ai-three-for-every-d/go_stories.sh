#!/bin/sh
# The bulk run of the background stories; goes on where it stopped. As a service: systemd-run --user --unit=airaider-stories --nice=5 -p Restart=on-failure -p RestartSec=60 -E PATH="$PATH" "$PWD/go_stories.sh"
cd "$(dirname "$0")" && exec python3 stories.py --run bulk --effort low --at 4 >> raw/stories/bulk.log 2>&1
