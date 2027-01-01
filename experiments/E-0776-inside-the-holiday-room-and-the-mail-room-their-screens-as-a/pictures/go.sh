#!/usr/bin/env bash
# The Holiday Room's and the Mail Room's pictures on Codex, each drawn in the folder of the set it joins, so that set's own cutting and checking work on it.
#   bash pictures/go.sh plan      what is left and whether every script and picture it needs is there; draws nothing
#   bash pictures/go.sh first     one room of each building, to show the designer
#   bash pictures/go.sh rooms holiday-room   the eight rooms of one building
#   bash pictures/go.sh all       everything not drawn yet (25 more drawings); run it again to go on
# Stops until the designer has said yes (art-table.json, "approved"). What comes after drawing: HOWTO.md
set -euo pipefail; cd "$(dirname "$0")"; P=$PWD; R=$(cd ../../..; pwd); X() { echo "$R"/experiments/E-$1-*; }
node "$R/tools/art-gate.mjs" "$P" solo-holiday-room-t1
python3 make.py > /dev/null
if [[ ${1:-} == plan ]]; then n=0; ok=0; has() { [[ -e $1 ]] || { echo "MISSING: $1"; ok=1; }; }; left() { [[ -f $1/raw/pics/$2.png ]] || { n=$((n+1)); echo "to draw: $2"; }; }
  d=$(X 0691); has "$d/queue.sh"; has "$d/draw.sh"; for s in $(cd prompts; ls solo-*.txt | sed 's/.txt//'); do has "plan/$s.png"; left "$d" "$s"; done
  d=$(X 0709); has "$d/draw.sh"; has "$(X 0675)/raw/pics/tu-smithy-1.png"; left "$d" room-holiday-room; left "$d" room-mail-room
  d=$(X 0670); has "$d/draw-codex.sh"; left "$d" mail-icons; d=$(X 0678); has "$d/draw.sh"; has "$R/docs/img/concept-art/merc/strips/strip-merc.webp"; left "$d" sheet-11
  d=$(X 0701); has "$d/draw.sh"; has "$d/raw/pics/subjects2.png"; left "$d" goals-9; d=$(X 0740); has "$d/draw.sh"; left "$d" all19; d=$(X 0692); has "$d/draw.sh"; for k in holiday mail; do left "$d" wb-$k-br; left "$d" wb-$k-tl; done
  echo "$n to draw"; exit $ok; fi
put() { cp "prompts/$1.txt" "$2/prompts/${3:-$1}.txt"; }
rooms() { local d; d=$(X 0691); for s in "$@"; do put "$s" "$d"; cp "plan/$s.png" "$d/raw/plan/"; done; printf '%s\n' "$@" | sed 's/.*/& &/' > "$d/raw/queue-new.txt"; bash "$d/queue.sh" raw/queue-new.txt; }
[[ ${1:-} == first ]] && { rooms solo-holiday-room-t1 solo-mail-room-t1; exit; }
[[ ${1:-} == rooms ]] && { rooms $(cd prompts; ls solo-$2*.txt | sed 's/.txt//'); exit; }
[[ ${1:-} == all ]] || { sed -n 2,6p go.sh; exit 1; }
rooms $(cd prompts; ls solo-*.txt | sed 's/.txt//')
d=$(X 0709); for b in holiday-room mail-room; do put room-$b "$d"; (cd "$d"; ./draw.sh room-$b 1024x1024 "$(ls "$R"/experiments/E-0675-*/raw/pics/tu-smithy-1.png)") & done; wait
d=$(X 0670); put mail-icons "$d"; bash "$d/draw-codex.sh" mail-icons &
e=$(X 0678); put sheet-two "$e" sheet-11; (cd "$e"; ./draw.sh sheet-11 1536x1024 ../../docs/img/concept-art/merc/strips/strip-merc.webp) &
f=$(X 0701); put goals-two "$f" goals-9; (cd "$f"; ./draw.sh goals-9 1536x1024 raw/pics/subjects2.png) &
g=$(X 0740); put deco-nine "$g" all19; (cd "$g"; SIZE='Square 1:1, 1024x1024' bash draw.sh all19) & wait
h=$(X 0692); for k in holiday mail; do put wb-$k-br "$h"; put wb-$k-tl "$h"; (cd "$h"; bash draw.sh wb-$k-br 1536x1024 && bash draw.sh wb-$k-tl 1536x1024 raw/pics/wb-$k-br.png) & done; wait
