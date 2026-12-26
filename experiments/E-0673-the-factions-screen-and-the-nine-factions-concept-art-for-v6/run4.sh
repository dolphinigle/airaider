#!/bin/bash
# three tries of each painted screen on Codex, five at a time
cd "$(dirname "$0")"; for k in embassy jarldom; do for n in 1 2 3; do while (( $(jobs -rp | wc -l) >= 5 )); do wait -n; done; cp -n prompts/f3-$k.txt prompts/f3-$k-$n.txt; ./draw.sh f3-$k-$n 1920x1080 raw/look/$k.png ../../docs/img/concept-art/screens/mood-1-morale.jpg & done; done; wait
