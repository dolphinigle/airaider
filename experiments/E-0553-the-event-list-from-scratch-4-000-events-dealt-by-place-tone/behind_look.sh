#!/usr/bin/env bash
# Haiku's blind count of the people behind, and its look for faults: behind_look.sh -> raw/behind/look.txt
cd "$(dirname "$0")/raw/behind"; D=$(pwd); look() { i=$1; D=$2
c=$(claude -p --no-session-persistence "Read the picture $D/pics/$i.png. Count the people in it. MAIN = the one, two or three people the picture is about. BEHIND = every other person, small, blurred or half hidden ones too. Answer with one line only: main=N behind=N (behind over 20: write 20+) | what the people behind are doing, under 12 words" --model haiku --allowedTools Read --add-dir "$D" < /dev/null | tail -1)
f=$(claude -p --no-session-persistence "Read the picture $D/pics/$i.png and the text $D/prompts/$i.txt it was drawn from. List only real faults, one short line each, or say OK: a story fact shown wrong or missing; the wrong sex, people or number of the main figures; an extra or missing limb; anybody who looks under 18; readable writing; nudity or gore." --model haiku --allowedTools Read --add-dir "$D" < /dev/null)
echo "== $i: $c"; echo "$f"; }; export -f look; ls pics/*.png | xargs -n1 basename | sed 's/.png//' | xargs -P 4 -I{} bash -c 'look {} '"$D" > look.txt; cat look.txt
