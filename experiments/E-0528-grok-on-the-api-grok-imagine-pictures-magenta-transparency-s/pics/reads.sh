#!/bin/bash
cd "$(dirname "$0")"
G=/home/irvan/airaider/4/v5/public/img/units
declare -A GPT=([ww]=$G/westerner-woman/two-handed-heavy-splash.webp [cm]=$G/catkin-man/polearm-splash.webp [dw]=$G/dragonkin-woman/single-weapon-splash.webp)
python3 -c "
import json
for r in json.load(open('splash-measures.json')):
  if 'run' in r: print(r['merc'], r['gen'], r['run'])" | while read m g run; do
  python3 hread.py splash raw/runs/$run ${GPT[$m]} splash-$m-$g u-splash.webp > /dev/null 2>&1 &
  while [ $(jobs -r | wc -l) -ge 2 ]; do sleep 2; done
done
wait; echo reads done
