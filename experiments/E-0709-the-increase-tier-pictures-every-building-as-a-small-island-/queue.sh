#!/usr/bin/env bash
# draws every id of raw/queue.txt not drawn yet, six at a time: setsid nohup ./queue.sh > raw/logs/queue.txt 2>&1 &
cd "$(dirname "$0")"; ref="$(ls ../E-0675-*/raw/pics/tu-smithy-1.png)"
xargs -P 6 -I{} ./draw.sh {} 1024x1024 "$ref" < raw/queue.txt; echo ALL DONE
