#!/usr/bin/env bash
# Counts only: how many hands, arms and feet are there beside how many people? count_look.sh PNG.. -> ID people N, arms N, feet N, EXTRA or FINE
one() { d=$(mktemp -d); python3 - "$1" "$d" <<'P'
import sys; from PIL import Image
m = Image.open(sys.argv[1]).convert('RGB'); w, h = m.size
for n, x in enumerate((0, w // 4, w // 2)): m.crop((x, 0, x + w // 2, h)).resize((w, h * 2)).save(f'{sys.argv[2]}/part{n + 1}.png')
P
  claude -p --no-session-persistence "Read the picture $1, then three enlarged strips of it, $d/part1.png (left half), part2.png (middle half), part3.png (right half). They overlap, so count nothing twice. Only count. First: how many people are in front? Then list every hand or forearm you can see of them, each with its place in the whole picture, and say which shoulder it goes to. Then every foot. Two people have at most four arms and four feet. Last line exactly: people N, arms N, feet N, then EXTRA if any person has a third arm or leg or a hand that can go to nobody's shoulder, otherwise FINE, then at most 20 words why." --model haiku --allowedTools Read --add-dir "$(dirname "$1")" --add-dir "$d" < /dev/null 2>/dev/null | grep -iE "people [0-9]" | tail -1 | sed "s|^|$(basename "$1" .png) |"; rm -r "$d"; }; export -f one
printf '%s\n' "$@" | xargs -P 6 -I{} bash -c 'one "$(realpath {})"'
