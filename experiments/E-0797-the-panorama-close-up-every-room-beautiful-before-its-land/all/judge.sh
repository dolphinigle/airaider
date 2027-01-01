#!/usr/bin/env bash
# judge.sh: each land that is drawn and joined, looked at once from six places (check.py); what Haiku says is gathered in check.log. Ends with bulk.sh.
H=$(dirname "$(realpath "$0")"); D=/mnt/work/airaider/airaider-data/panorama-all
while :; do
  n=0; for o in $D/*/; do l=$(basename "$o"); [[ -f $o/drawn && ! -f $o/looked ]] && { [[ -f $o/joined ]] || grep -q "^${l%-*} ${l#*-}: " $D/join.log 2>/dev/null; } || continue; n=1; nice -n 10 python3 "$H/check.py" ${l%-*} ${l#*-} >> $D/check.log 2>&1 && touch $o/looked || { echo "$l: the check failed" >> $D/check.log; touch $o/looked; }; done
  ((n)) || { pgrep -f bulk.sh >/dev/null || pgrep -f all/join.py >/dev/null || break; sleep 20; }
done; echo "judge done" >> $D/check.log
