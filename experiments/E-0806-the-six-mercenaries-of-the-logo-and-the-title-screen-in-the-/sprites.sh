#!/bin/bash
# the sprite lines of ours, whole, resumable, in the order of E-0763 sprites.sh: ideas, two rounds of reading and mending, the painter's lines
cd "$(dirname "$0")"; export RUN=1; D=; TT='(elf-woman|southerner-woman|westerner-man|wolfkin-man)'; [ -z "$ONE" ] || { D=-one; TT=${ONE%%/*}; }; mkdir -p raw/sp$D; S="nice python3 -B join.py sprites"
$S concept 2 > raw/sp$D/concept.log 2>&1
for r in 1 2; do $S read 4 "$TT" $r > raw/sp$D/read$r.log 2>&1; $S fix 4 "$TT" $r > raw/sp$D/fix$r.log 2>&1; done
$S art 2 > raw/sp$D/art.log 2>&1
date; grep -h "END\|GAVE UP\|near-doubles\|Error" raw/sp$D/*.log
