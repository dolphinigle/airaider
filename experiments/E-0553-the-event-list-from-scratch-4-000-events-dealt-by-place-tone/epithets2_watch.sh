#!/usr/bin/env bash
# looks at every picture of raw/epithets2/order.txt as it arrives, from place $1 on; both checks -> $2-look.txt, $2-who.txt
cd "$(dirname "$0")"; I=$(tail -n +"$1" raw/epithets2/order.txt)
for b in $(echo $I | xargs -n 24 | tr ' ' ','); do L=${b//,/ }
  for i in $L; do until [[ -f raw/epithets2/pics/$i.png ]] || ! pgrep -f epithets2_draw.sh >/dev/null; do sleep 5; done; done
  PICS=raw/epithets2/ python3 epithets2_look.py $L >> $2-look.txt 2>&1 & python3 epithets2_who.py $L >> $2-who.txt 2>&1 & wait
done; echo "looked: $(wc -l < $2-look.txt) $(wc -l < $2-who.txt)"
