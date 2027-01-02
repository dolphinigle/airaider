#!/usr/bin/env bash
# The effects of our sheets, step by step, in the order of E-0763's resume.sh but ours alone (names of raw/label.txt, or ONE=table/id): ./effects.sh   resumable; heavy steps through portions.sh
cd "$(dirname "$0")"; E=$PWD; X=$E/..; U="$([ -n "$ONE" ] && echo "$ONE" | sed s,/,--, || cat raw/label.txt)"; P=$(realpath $X/E-0763-*/portions.sh); S=$(realpath $X/E-0737-*); F=$(realpath $X/E-0738-*); G=$(realpath $X/E-0744-*); W=$(dirname "$P"); say() { echo; echo "== $1 $(date +%H:%M)"; }
say columns; (cd $F && SLOTS=2 nice python3 -B opus.py $U | tail -n 2)
say cut; "$P" "$S" 2 "python3 -B cutter.py" $U
say read; SLOTS=4 nice python3 -u -B $W/label.py $U
for s in lines lost gaps; do say $s; "$P" "$S" 20 "python3 -B $s.py" $U; done
say pairs; "$P" "$S" 2 "python3 -B pairs_all.py" $U
say sway; SLOTS=4 nice python3 -u -B $W/sway.py $U
say seen; RUN=1 SLOTS=4 nice python3 -u -B with763.py after seen
say 'sway files'; "$P" "$G" 5 "python3 -B swaygame.py" $U
say 'game files'; "$P" "$G" 5 "python3 -B unitgame.py cast" $U
echo ALL DONE
