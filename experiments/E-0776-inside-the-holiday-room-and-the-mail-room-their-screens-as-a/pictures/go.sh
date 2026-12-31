#!/usr/bin/env bash
# The Holiday Room's and the Mail Room's pictures on Codex, each drawn in the folder of the set it joins, so that set's own cutting and checking work on it.
#   bash pictures/go.sh first     one room, to show the designer
#   bash pictures/go.sh all       everything not drawn yet (25 more drawings); run it again to go on
# Stops until the designer has said yes (art-table.json, "approved"). What comes after drawing: HOWTO.md
set -euo pipefail; cd "$(dirname "$0")"; P=$PWD; R=$(cd ../../..; pwd); X() { echo "$R"/experiments/E-$1-*; }
node "$R/tools/art-gate.mjs" "$P" solo-holiday-room-t1
python3 make.py > /dev/null
put() { cp "prompts/$1.txt" "$2/prompts/${3:-$1}.txt"; }
rooms() { local d; d=$(X 0691); for s in "$@"; do put "$s" "$d"; cp "plan/$s.png" "$d/raw/plan/"; done; printf '%s\n' "$@" | sed 's/.*/& &/' > "$d/raw/queue-new.txt"; bash "$d/queue.sh" raw/queue-new.txt; }
[[ ${1:-} == first ]] && { rooms solo-holiday-room-t1; exit; }
[[ ${1:-} == all ]] || { sed -n 2,5p go.sh; exit 1; }
rooms $(cd prompts; ls solo-*.txt | sed 's/.txt//')
d=$(X 0709); for b in holiday-room mail-room; do put room-$b "$d"; (cd "$d"; ./draw.sh room-$b 1024x1024 "$(ls "$R"/experiments/E-0675-*/raw/pics/tu-smithy-1.png)") & done; wait
d=$(X 0670); put mail-icons "$d"; bash "$d/draw-codex.sh" mail-icons &
e=$(X 0678); put sheet-two "$e" sheet-11; (cd "$e"; ./draw.sh sheet-11 1536x1024 ../../docs/img/concept-art/merc/strips/strip-merc.webp) &
f=$(X 0701); put goals-two "$f" goals-9; (cd "$f"; ./draw.sh goals-9 1536x1024 raw/pics/subjects2.png) &
g=$(X 0740); put deco-nine "$g" all19; (cd "$g"; SIZE='Square 1:1, 1024x1024' bash draw.sh all19) & wait
h=$(X 0692); for k in holiday mail; do put wb-$k-br "$h"; put wb-$k-tl "$h"; (cd "$h"; bash draw.sh wb-$k-br 1536x1024 && bash draw.sh wb-$k-tl 1536x1024 raw/pics/wb-$k-br.png) & done; wait
