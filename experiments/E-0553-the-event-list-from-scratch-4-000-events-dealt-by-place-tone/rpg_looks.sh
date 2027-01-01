#!/usr/bin/env bash
# Waits for the RPG drawing, looks at every picture without a look yet, draws each fault once more and looks again: rpg_looks.sh -> raw/rest/rpg-looks.log
cd "$(dirname "$0")"; P=raw/gentle/pics
while systemctl --user is-active -q airaider-ev-rpg; do sleep 20; done
todo() { for f in $P/e82[0-3][0-9]-[1-4].png; do b=${f%.png}; n=${b##*/e}; [ "${n%-*}" -le 8233 ] && { [ ! -f "$b.three" ] || [ "$f" -nt "$b.three" ]; } && echo "$f"; done; }
look() { todo | xargs -r -n 5 -P 3 ./three_looks.sh 2>/dev/null; }
echo "== first look"; look
bad=$(grep -l FAULT $P/e82[0-3][0-9]-[1-4].three | sed 's#.*/##; s/.three//'); echo "== drawn again:" $bad
for i in $bad; do mv $P/$i.png $P/$i.fault1.png; done
for s in pg1 pg2 pg3 pg4; do python3 -u rpg_art.py draw $s 6; done
echo "== second look"; look; echo "== missing"; for n in $(seq 8204 8233); do for v in 1 2 3 4; do [ -f $P/e$n-$v.png ] || echo e$n-$v; done; done; echo END
