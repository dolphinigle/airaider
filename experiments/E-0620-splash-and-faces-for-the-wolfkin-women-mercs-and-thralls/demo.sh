#!/usr/bin/env bash
# draws KIND's sample.json: prompts -> raw/T-KIND/pics (as drawn, faces on magenta) -> keyed, then the two measures. ./demo.sh TABLE merc|thrall
cd "$(dirname "$0")"; T=$1; K=$2; D=$PWD/$T-$K; R=$PWD/raw/$T-$K; E19=$(ls -d "$PWD"/../E-0619-*); E64=$(ls -d "$PWD"/../E-0564-*); mkdir -p $R/pics $R/keyed
I=($(python3 -c "import json;print(*json.load(open('$D/sample.json')))")); python3 write.py $T $K prompts "${I[@]}" > $R/prompts.log
sed "s#^cd .*#cd '$PWD'; id=\$1; here=\$(pwd)#" "$E64/pilot-draw.sh" > $R/draw1.sh
for ((n = 0; n < ${#I[@]}; n += 4)); do for i in "${I[@]:n:4}"; do P=$T-$K/prompts O=$T-$K/pics bash $R/draw1.sh $i & done; wait; done
for i in "${I[@]}"; do [ -f $R/pics/$i.png ] && python3 "$E19/facekey.py" $R/pics/$i.png $R/keyed/$i.png; done; (cd $R/pics && python3 "$E19/frame.py" *.png); (cd $R && python3 "$E19/alpha.py" $R/keyed/*.png)
