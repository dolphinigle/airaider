#!/usr/bin/env bash
# The homes of the retired on Codex, six at a time, about a minute each. Skips what is drawn: run it again to go on.
#   bash go.sh plan     what is left, draws nothing
#   bash go.sh first    three very different ones, to show the designer: Bakery, Harbour, Cave home
#   bash go.sh all      the rest
#   bash go.sh again <home> ..   draw these again (the old picture is kept as raw/pics/old/<home>-<time>.png)
# Then: bash look.sh. What comes after: RESUME.md
set -uo pipefail; cd "$(dirname "$0")"; G="$PWD"; T="$PWD/../../tools/art-gate.mjs"; mkdir -p raw/pics/old raw/logs
python3 make.py || exit 1
case ${1:-} in
  first) L="bakery harbour cave-home";;
  all|plan) L=$(python3 -c "import json;print(*[r['id'] for r in json.load(open('table.json'))])");;
  again) shift; L="$*"; for i in $L; do [[ -f raw/pics/$i.png ]] && mv "raw/pics/$i.png" "raw/pics/old/$i-$(date +%m%d-%H%M%S).png"; done;;
  *) sed -n 2,7p go.sh; exit 1;;
esac
Q=(); for i in $L; do [[ -f prompts/$i.txt ]] || { echo "no such home: $i"; exit 1; }; node "$T" "$G" "$i" || exit 1; [[ -f raw/pics/$i.png ]] || Q+=("$i"); done
echo "${#Q[@]} to draw: ${Q[*]:-none}"; [[ ${1:-} == plan || ${#Q[@]} == 0 ]] && exit 0
export SHAPE="Landscape 2.00 to 1, 1774x887 (the attached picture's own size and shape); a few pixels more or less are fine, save it all the same."
printf '%s\n' "${Q[@]}" | xargs -P 6 -I{} timeout 300 ./draw.sh {} raw/plan/person.png
n=0; for i in "${Q[@]}"; do [[ -f raw/pics/$i.png ]] || { echo "NOT DRAWN: $i (raw/logs/$i.err)"; n=1; }; done; exit $n
