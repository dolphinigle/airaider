#!/usr/bin/env bash
# E-0564: the repeat read's fixes, table by table (gender_fix.py wrote redo-ids.txt, redo-notes.json, mend.json); 3 tables at once. Usage: fix_gender.sh man|woman
cd "$(dirname "$0")"; g=$1
one(){ t=$1-$g; d=tables/$t; [[ -f $d/gender-fix.done ]] && return
  { [[ -s $d/redo-ids.txt ]] && python3 units.py redo $t $(cat $d/redo-ids.txt); [[ -f $d/mend.json ]] && python3 units.py mend $t; python3 units.py check $t; } > $d/gender-fix.log 2>&1 && touch $d/gender-fix.done && echo "$(date +%H:%M) $t fixed" || echo "$t stopped"; }
export -f one; export g
ls -d tables/*-$g | sed "s#tables/##;s#-$g##" | xargs -P 3 -I{} bash -c 'one {}'
echo "$g fixes ended"
