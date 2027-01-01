#!/usr/bin/env bash
# A heavy step for many people in small portions, so that the builds and checks of the other folders go first (the coordinator's rule, 1 January 2027):
#   portions.sh FOLDER PER "python3 -B pairs_all.py" NAME ..      the shared lock is taken anew for each portion, and only when nobody else waits for it (at most 30 minutes)
cd "$1" || exit 1; per=$2; cmd=$3; shift 3; HV=$(echo /mnt/work/airaider/4/experiments/E-0674-*/heavy.sh); ino=$(stat -c %i /tmp/airaider-heavy.lock)
printf '%s\n' "$@" | xargs -n "$per" | while read -r names; do
  for i in $(seq 600); do grep ":$ino " /proc/locks | grep -q . || break; sleep 3; done
  NICE=10 "$HV" $cmd $names < /dev/null
done; echo "all portions done"
