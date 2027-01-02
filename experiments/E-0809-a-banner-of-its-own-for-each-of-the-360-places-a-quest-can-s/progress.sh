#!/bin/bash
# progress.sh: how far the run is, and which sheets have a measured fault by their last cut.
cd "$(dirname "$0")"; echo "$(ls raw/pics/*.png | wc -l) of 360"; grep " KB$" raw/draw.log | tac | awk '!s[$1]++' | grep FAULT; exit 0
