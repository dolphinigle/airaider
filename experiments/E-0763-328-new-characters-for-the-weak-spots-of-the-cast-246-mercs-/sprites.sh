#!/bin/bash
# the sprite lines of the 325, whole, resumable: concepts, two rounds of reading and mending, the painter's lines
cd "$(dirname "$0")"; export RUN=1; mkdir -p raw/sp
nice python3 -B sprites.py concept 6 > raw/sp/concept.log 2>&1
for r in 1 2; do nice python3 -B sprites.py read 6 '' $r > raw/sp/read$r.log 2>&1; nice python3 -B sprites.py fix 6 '' $r > raw/sp/fix$r.log 2>&1; done
nice python3 -B sprites.py art 6 > raw/sp/art.log 2>&1
date; grep -h "END\|GAVE UP\|near-doubles\|Error" raw/sp/*.log
