#!/usr/bin/env bash
# bash follow.sh: while draw.sh runs, cut and check each new picture (raw/cut/<id>.webp older than its picture = to do); ends when nothing is drawn any more
cd "$(dirname "$0")"
while :; do run=$(pgrep -f "bash draw.sh [a-z]" | head -1); new=()
  for p in raw/pics/*.png; do i=$(basename "$p" .png); [[ raw/cut/$i.webp -nt $p ]] || new+=("$i"); done
  if (( ${#new[@]} )); then sleep 2; flock /tmp/airaider-heavy.lock nice -n 19 python3 cut.py "${new[@]}"; python3 check.py "${new[@]}"; fi
  [[ -z $run && ${#new[@]} -eq 0 ]] && break; sleep 20; done; echo FOLLOW DONE
