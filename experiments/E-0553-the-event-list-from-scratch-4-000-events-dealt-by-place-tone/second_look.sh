#!/usr/bin/env bash
# The strict look (body_look.sh) also marks limbs that are only hidden. Is the marked fault real? second_look.sh PNG.. -> ID REAL|HIDDEN why
one() { b="${1%.png}.body"; c=$(tail -3 "$b" | tr '\n' ' ' | cut -c1-700); d=$(mktemp -d); python3 - "$1" "$d" <<'P'
import sys; from PIL import Image
m = Image.open(sys.argv[1]).convert('RGB'); w, h = m.size
for n, (x, y) in enumerate(((0, 0), (w // 3, 0), (0, h // 3), (w // 3, h // 3))): m.crop((x, y, x + 2 * w // 3, y + 2 * h // 3)).resize((w * 4 // 3, h * 4 // 3)).save(f'{sys.argv[2]}/part{n + 1}.png')
P
  claude -p --no-session-persistence "Read the picture $1, then its four enlarged parts $d/part1.png to part4.png (upper left, upper right, lower left, lower right). A checker said about the whole picture: \"$c\". Is that a real drawing fault that a player sees at a glance (an extra or missing limb, a broken or stretched body, two heads grown together), or is the limb only hidden behind a body, cloth, hair or the picture's edge, as in any picture of two people who hold each other? Follow the limb yourself. Answer in one line: REAL or HIDDEN, then why in at most 30 words." --model haiku --allowedTools Read --add-dir "$(dirname "$1")" --add-dir "$d" < /dev/null 2>/dev/null | grep -oE "(REAL|HIDDEN).*" | tail -1 | sed "s|^|$(basename "$1" .png) |"; rm -r "$d"; }; export -f one
printf '%s\n' "$@" | xargs -P 6 -I{} bash -c 'one "$(realpath {})"'
