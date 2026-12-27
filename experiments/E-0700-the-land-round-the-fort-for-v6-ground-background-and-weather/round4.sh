#!/usr/bin/env bash
# the seaside's ground again; the forest's four summer layers and the clouds
cd "$(dirname "$0")"; ./draw.sh waterside-2e 1672x941 raw/earth/waterside-2.png & for k in far mid near ground; do ./draw.sh lay-$k-summer 2172x724 raw/pics/forest-2f.png & done; ./draw.sh clouds-1 1536x1024 & wait
python3 earth.py lay waterside-2:tall-t4:Waterside; python3 under.py waterside-2f > raw/look-4.txt
