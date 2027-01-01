#!/usr/bin/env bash
# Two separate simple questions for each person, each crop big: does the head sit right, does every hand have an owner? neck_look.sh PNG..
one() { d=$(mktemp -d); python3 - "$1" "$d" <<'P'
import sys; from PIL import Image
m = Image.open(sys.argv[1]).convert('RGB'); w, h = m.size; n = 0
for y in (0, h // 3):
    for x in (0, w // 4, w // 2): n += 1; m.crop((x, y, x + w // 2, y + 2 * h // 3)).resize((w, h * 4 // 3)).save(f'{sys.argv[2]}/part{n}.png')
P
  claude -p --no-session-persistence "Look at the picture $1 and its enlarged, overlapping parts $d/part1.png to part6.png. It was made by a machine that often makes mistakes with people who hold each other; about every second picture has one. Find it. Test 1, necks: for each person, which way does the chest face, which way does the face look, how far is the neck turned or bent? A face in profile over a chest that faces us, or a look over the shoulder, is normal. BROKEN is only: the face looks straight backwards over the spine, the neck bends at a sharp angle, or the head is set on beside the neck's place between the shoulders. Test 2, hands: list every hand and forearm with its place; give each to one person by following it up to the shoulder, by skin, fur, scales, sleeve. Three for one person, or one without an owner, is EXTRA. Test 3: a back, waist or leg bent where no joint is. Last line exactly: RESULT: FAULT or RESULT: CLEAN, then the fault in at most 20 words." --model haiku --allowedTools Read --add-dir "$(dirname "$1")" --add-dir "$d" < /dev/null 2>/dev/null | grep -oE "RESULT.*" | tail -1 | sed "s|^|$(basename "$1" .png) |"; rm -r "$d"; }; export -f one
printf '%s\n' "$@" | xargs -P 8 -I{} bash -c 'one "$(realpath {})"'
