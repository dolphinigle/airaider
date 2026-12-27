cd "$(dirname "$0")"; export RUN=1
for r in 1 2; do nice python3 -B sprites.py read 7 '' $r > raw/sp/read$r.log 2>&1 || { echo "READ $r FAILED"; tail -3 raw/sp/read$r.log; exit 1; }; nice python3 -B sprites.py fix 7 '' $r > raw/sp/fix$r.log 2>&1 || { echo "FIX $r FAILED"; tail -3 raw/sp/fix$r.log; exit 1; }; done
nice python3 -B sprites.py again 7 > raw/sp/again.log 2>&1; date; grep -h "END\|GAVE UP\|near-doubles\|to fix\|people\|{" raw/sp/read?.log raw/sp/fix?.log raw/sp/again.log | cut -c1-250; nice python3 -B sprites_sheets.py final > raw/sp/final.txt 2>&1; head -c 600 raw/sp/final.txt
