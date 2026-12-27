#!/usr/bin/env bash
# the six grounds again (point 3065): draw, lay in, look
cd "$(dirname "$0")"; A="desert-2:tall-t4:Desert volcanic-2:tall-t3:Volcanic taiga-2:tall-t2-winter:Taiga jungle-2:tall-t1:Jungle waterside-2:tall-t4:Waterside forest-2:tall-t2:Forest"
for a in $A; do i=${a%%:*}; ./draw.sh ${i}e 1672x941 raw/earth/$i.png & done; wait
python3 earth.py lay $A; python3 under.py desert-2f volcanic-2f taiga-2f jungle-2f waterside-2f forest-2f > raw/look-3.txt
