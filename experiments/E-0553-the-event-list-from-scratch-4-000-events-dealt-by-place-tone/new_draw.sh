#!/usr/bin/env bash
# Draws the family events (SET=fam, every story), then the category events (SET=cat, both mixed pictures), then the men-only and women-only ones (SET=pair, pair_draw.sh) (D-1103: "go ahead and draw all of them").
# At 98% of the Codex week it waits and goes on by itself once the week is reset ("just stop at 98% instead / codex has been resetting everdya on hoilday").
# Each set starts when its prompts are ready (raw/SET/READY). To stop: write anything WITHOUT a % into raw/fam/STOP or raw/cat/STOP. One men_draw.py at a time. PNG originals to Google Drive beside it.
cd "$(dirname "$0")"; mkdir -p raw/fam raw/cat
used() { timeout 60 python3 codexleft.py | grep -oP '"usedPercent": \K[0-9]+' | head -1; }
again() { grep -q % $1/STOP 2>/dev/null || return 1; echo "$(date '+%d %H:%M') at the limit, waiting for the reset" >> $1/draw.log; while u=$(used); [ -z "$u" ] || [ "$u" -ge 90 ]; do [ -e $1/STOP ] || return 0; grep -q % $1/STOP || return 1; sleep 600; done; rm -f $1/STOP; echo "$(date '+%d %H:%M') the week is reset, $u % used" >> $1/draw.log; }
while pgrep -f '[m]en_draw.py' > /dev/null; do sleep 5; done
for s in fam:table/art/family/all cat:table/art/cat; do
  export SET=${s%%:*} GATE=${s#*:}; r=raw/$SET
  while [ ! -e $r/READY ] && [ ! -e $r/STOP ]; do sleep 10; done
  while :; do
    [ -e $r/STOP ] || nice python3 -u men_draw.py ${LANES:-32} >> $r/draw.log 2>&1
    [ -e $r/STOP ] || break; again $r || exit 0
  done
  nice python3 men_archive.py >> $r/archive.log 2>&1 &
done
wait; r=raw/pair
while systemctl --user -q is-active airaider-pair-draw; do sleep 20; done; rm -f $r/STOP $r/DONE
while :; do LANES=${LANES:-32} ./pair_draw.sh; [ -e $r/STOP ] || break; again $r || exit 0; rm -f $r/DONE; done
