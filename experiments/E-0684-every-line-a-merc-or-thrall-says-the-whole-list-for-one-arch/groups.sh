#!/bin/bash
# Groups 2 to 5 of D-1103 point 4339, one after the other, once group 1 is through (README "RESUME"): systemd-run --user --unit=airaider-lines-all --nice=19 --working-directory=$PWD bash groups.sh
# A group that stopped by itself (85% of the week, the price, a STOP file) stops the row; start this again and it goes on where it was.
cd "$(dirname "$0")"
while systemctl --user is-active -q airaider-lines-g1b; do sleep 20; done
go() { [ -e raw/$1.ok ] && return; python3 -u talk.py $1 $2 --lanes $(cat raw/lanes 2>/dev/null || echo 14) >> raw/$1.log 2>&1; grep -a '^== done' raw/$1.log | tail -1 | grep -q ' done [0-9:]* short' && touch raw/$1.ok || { echo "$1 stopped $(date)" >> raw/groups.log; exit 1; }; }
go g1 click,quest1,quest2
go g2 check1,check2,check3,check4
go g3 foes1,foes2,foes3
go g4 mods1,mods2,land,building,week10
go g5 at1,at2,at3,at4
echo "all done $(date)" >> raw/groups.log
