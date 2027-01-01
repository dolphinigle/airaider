#!/usr/bin/env bash
# Draws ritual pictures through the gate, 4 at a time, then a Haiku look each: ritual_draw.sh ID.. -> raw/ritual/pics/ID.png, ID.look
cd "$(dirname "$0")"; export P=$PWD/raw/ritual/prompts O=$PWD/raw/ritual/pics; mkdir -p "$O"
one() { node ../../tools/art-gate.mjs table/art/ritual "$1" && ./draw.sh "$1" && [ -f "$O/$1.png" ] || return
  S=$(python3 -c "import json,sys;print(next(t['artConcept'] for t in json.load(open('table/art/ritual/gate.json')) if t['id']==sys.argv[1]))" "$1")
  claude -p "Read the picture $O/$1.png. 1) Count the limbs: for each person in front, list every arm, hand, leg and foot you can see and where it joins that person's own body. Name any limb that joins nobody, or any person with more than two arms or two legs. 2) Does anybody look younger than twenty-five? 3) Are any genitals or nipples of a woman visible? 4) Does it show this scene, with the right people and sexes: $S  5) If the scene is a bite: are the teeth visibly sunk into the flesh of the neck, or only near it or hidden? 6) Any writing or letters? Answer in six lines: BODIES, AGE, COVERED, SCENE, BITE, WRITING, each OK or what is wrong." --model haiku --allowedTools Read --add-dir "$O" < /dev/null 2>/dev/null | tail -14 > "$O/$1.look"; echo "$1 $(tr '\n' ' ' < "$O/$1.look")"; }; export -f one
printf '%s\n' "$@" | xargs -P 4 -I{} bash -c 'one {}'
