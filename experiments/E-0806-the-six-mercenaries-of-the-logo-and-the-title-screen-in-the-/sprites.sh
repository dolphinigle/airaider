#!/bin/bash
# the sprite lines of ours, whole, resumable, in the order of E-0763 sprites.sh: ideas, two rounds of reading and mending, the painter's lines
cd "$(dirname "$0")"; export RUN=1; S="nice python3 -B join.py sprites"
$S concept 2 > raw/sp/concept.log 2>&1
for r in 1 2; do $S read 4 '(elf-woman|southerner-woman|westerner-man|wolfkin-man)' $r > raw/sp/read$r.log 2>&1; $S fix 4 '(elf-woman|southerner-woman|westerner-man|wolfkin-man)' $r > raw/sp/fix$r.log 2>&1; done
$S art 2 > raw/sp/art.log 2>&1
date; grep -h "END\|GAVE UP\|near-doubles\|Error" raw/sp/*.log
