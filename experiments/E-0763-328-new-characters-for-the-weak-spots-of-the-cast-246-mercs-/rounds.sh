#!/usr/bin/env bash
# see rounds.py
cd "$(dirname "$0")"; HV=$(echo "$PWD"/../E-0674-*/heavy.sh); ino=$(stat -c %i /tmp/airaider-heavy.lock)
while python3 -B rounds.py left; do
  python3 -B rounds.py ready || { sleep 30; continue; }
  for i in $(seq 600); do grep ":$ino " /proc/locks | grep -q . || break; sleep 3; done
  NICE=10 "$HV" python3 -u -B rounds.py < /dev/null
done; echo "all done"
