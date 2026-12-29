#!/usr/bin/env bash
# draws late-<table>~<id> for each id in the list file, 6 at a time; stops starting new ones at 90% of the Codex week: body/late_run.sh body/demo20.txt
# (skips pictures already drawn: draw.sh does)
cd "$(dirname "$0")/.."
for k in $(sed 's#/#~#' "$1"); do
  [[ -f raw/pics/late-$k.png ]] && continue
  u=$(python3 body/codexleft.py < /dev/null | grep -o '"usedPercent": [0-9]*' | head -1 | grep -o '[0-9]*$')
  [[ ${u:-100} -ge 90 ]] && { echo "STOP codex at ${u}%"; break; }
  while (( $(jobs -rp | wc -l) >= 6 )); do sleep 5; done
  ./draw.sh "late-$k" < /dev/null &
done; wait; echo END
