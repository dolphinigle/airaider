#!/usr/bin/env bash
# drawall.sh [id ...]: draws the envoys of people.py (all that are missing, or the ids named), eight at a time, each with its people's emblem
cd "$(dirname "$0")"
ids=("$@"); (( $# )) || ids=($(ls prompts/envoy-*-*man[1-4].txt | xargs -n1 basename -s .txt))
printf '%s\n' "${ids[@]}" | xargs -P8 -I{} bash -c 'k=$(echo {} | cut -d- -f2); r=raw/ref/emblem-$k.png; [[ $k == kingdom ]] && r=raw/ref/kingdom-lion.png; grep -q "attached picture" prompts/{}.txt || r=; ./draw.sh {} 1024x1536 $r'
