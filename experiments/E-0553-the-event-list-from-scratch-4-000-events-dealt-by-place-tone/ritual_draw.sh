#!/usr/bin/env bash
# Draws ritual pictures through the gate, 4 at a time, then a Haiku look each: ritual_draw.sh ID.. -> raw/ritual/pics/ID.png, ID.look
cd "$(dirname "$0")"; export P=$PWD/raw/ritual/prompts O=$PWD/raw/ritual/pics; mkdir -p "$O"
one() { node ../../tools/art-gate.mjs table/art/ritual "$1" && ./draw.sh "$1" && [ -f "$O/$1.png" ] || return
  S=$(python3 -c "import json,sys;print(next(t['artConcept'] for t in json.load(open('table/art/ritual/gate.json')) if t['id']==sys.argv[1]))" "$1")
  claude -p "Read the picture $O/$1.png. 1) Trace every arm, hand and leg of each person: anything too many, missing or passing through a thing? 2) Does anybody look younger than twenty-five? 3) Are any genitals or nipples of a woman visible? 4) Does it show this scene, with the right people and sexes: $S  5) Any writing or letters? Answer in five lines: BODIES, AGE, COVERED, SCENE, WRITING, each OK or what is wrong." --model haiku --allowedTools Read --add-dir "$O" < /dev/null 2>/dev/null | tail -7 > "$O/$1.look"; echo "$1 $(tr '\n' ' ' < "$O/$1.look")"; }; export -f one
printf '%s\n' "$@" | xargs -P 4 -I{} bash -c 'one {}'
