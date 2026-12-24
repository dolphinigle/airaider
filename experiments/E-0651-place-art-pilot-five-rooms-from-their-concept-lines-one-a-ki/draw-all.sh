#!/usr/bin/env bash
# all five rooms, side by side; each skips if drawn
cd "$(dirname "$0")"
for r in mine-T1 port-T2 warroom-T3 pillory-T3 bathhouse-T4; do ./draw.sh $r raw/ref/mixed-${r##*-}.jpg & done; wait
