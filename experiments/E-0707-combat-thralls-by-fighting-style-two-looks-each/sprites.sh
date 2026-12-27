# the whole chain of the sprite lines, resumable
cd "$(dirname "$0")"; export RUN=1
nice python3 -B sprites.py concept 7 > raw/sp/concept.log 2>&1
for r in 1 2; do nice python3 -B sprites.py read 7 '' $r > raw/sp/read$r.log 2>&1; nice python3 -B sprites.py fix 7 '' $r > raw/sp/fix$r.log 2>&1; done
nice python3 -B sprites.py art 7 > raw/sp/art.log 2>&1
date; grep -h "END\|GAVE UP\|near-doubles\|to write\|to fix" raw/sp/*.log
