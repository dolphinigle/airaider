#!/usr/bin/env bash
# every heavy step here goes through this: one at a time on the whole PC, lowest priority.   ./heavy.sh python3 pieces3.py crowns
exec flock /tmp/airaider-heavy.lock nice -n 19 ionice -c 3 "$@"
