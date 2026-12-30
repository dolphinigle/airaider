#!/usr/bin/env bash
# E-0769: draws each id in the list file (table/id lines), 6 at a time; stops starting new ones at 98% of the Codex week (point 4036's mark). run.sh rest.txt
cd "$(dirname "$0")"
for k in $(sed 's#/#~#' "$1"); do
  [[ -f raw/pics/$k.png ]] && continue
  u=$(python3 ../E-0710-*/body/codexleft.py < /dev/null | grep -o '"usedPercent": [0-9]*' | head -1 | grep -o '[0-9]*$')
  [[ ${u:-100} -ge 98 ]] && { echo "STOP codex at ${u}%"; break; }
  while (( $(jobs -rp | wc -l) >= 6 )); do sleep 5; done
  ./draw.sh "$k" < /dev/null &
done; wait; echo END
