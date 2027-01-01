#!/usr/bin/env bash
# Starts a part of the bulk as a user unit that outlives the session: run.sh all|things|persons|trial15. Again after a stop: the same line; an answer once given is kept.
cd "$(dirname "$0")" && systemd-run --user --unit="airaider-curio-size-$1" --collect -p Nice=19 -p IOSchedulingClass=idle -p CPUWeight=40 -p Restart=on-failure -p RestartSec=60 -p WorkingDirectory="$PWD" \
  bash -c "exec python3 -u -B bulk.py run $1 >> raw/$1.log 2>&1"
