#!/usr/bin/env bash
# Draws sets and looks at each picture for arms and age: rpg_new.sh PILOT LANES SET [ID..] -> lines on stdout (D-1103 points 4325, 4328)
cd "$(dirname "$0")"; export PILOT=$1; python3 -u rpg_art.py draw $3 $2 ${@:4}; L=(${@:4}); [ ${#L[@]} = 0 ] && L=($(python3 -c "import json;print(' '.join(json.load(open('table/art/gentle/$3/ids.json'))))"))
F=(); for i in ${L[@]}; do [ -f raw/gentle/pics/$i.png ] && F+=(raw/gentle/pics/$i.png) || echo "$i MISSING"; done
printf '%s\n' ${F[@]} | xargs -n 3 -P 2 ./three_looks.sh 2>/dev/null & printf '%s\n' ${F[@]} | xargs -n 5 -P 2 ./age_look.sh & wait; echo "END $3"
