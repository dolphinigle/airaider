#!/usr/bin/env bash
# the armour pass for every table left (pt 1928): one chain a gender, so each writer sees the armour of the races before it; a table's mercs and thralls at once. Skips what is done.
cd "$(dirname "$0")"
chain() { for r in northerner easterner orc dragonkin westerner catkin southerner $2; do t=$r-$1; D=tables/$t; [ -d $D/rows-pre-armour ] || cp -r $D/rows $D/rows-pre-armour
  for k in merc thrall; do [ -f $D/armour-$k.json ] || python3 armour.py $t $k > $D/armour-$k.log 2>&1 & done; wait; echo "$t $(date +%T) $(ls $D/armour-*.json 2>/dev/null | wc -l)/2"; done; }
chain man elf & chain woman wolfkin & wait
