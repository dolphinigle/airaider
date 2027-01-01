#!/usr/bin/env bash
# The person who holds or touches somebody: which hand is on what, limb by limb, on big crops of the middle. arm_look.sh PNG.. -> ID RESULT: FAULT|CLEAN ..
one() { d=$(mktemp -d); python3 - "$1" "$d" <<'P'
import sys; from PIL import Image
m = Image.open(sys.argv[1]).convert('RGB'); w, h = m.size; n = 0
for y in (0, h // 4, h // 2):
    for x in range(0, w - w // 3 + 1, w // 6): n += 1; m.crop((x, y, x + w // 3, y + h // 2)).resize((w * 2 // 3, h)).save(f'{sys.argv[2]}/c{n:02}.png')
P
  claude -p --no-session-persistence "A person in the picture $1 has three arms; somebody who looked at it closely is sure of it. Read the picture, then its enlarged parts $d/c01.png to c15.png (rows of five, left to right, top to bottom). Find the third arm: for every person list LEFT arm (shoulder, elbow, hand, what the hand does), RIGHT arm the same, then every sleeve, forearm or hand near them that is left over, most of all where people hold a child or each other. A left-over hand counts only if you can say where it is and that no other person's arm can reach it. If all hands have an owner, then that person was wrong: say so. Last line exactly: RESULT: FAULT or RESULT: CLEAN, then where and whose, at most 20 words." --model haiku --allowedTools Read --add-dir "$(dirname "$1")" --add-dir "$d" < /dev/null 2>/dev/null | grep -oE "RESULT.*" | tail -1 | sed "s|^|$(basename "$1" .png) |"; rm -r "$d"; }; export -f one
printf '%s\n' "$@" | xargs -P 8 -I{} bash -c 'one "$(realpath {})"'
