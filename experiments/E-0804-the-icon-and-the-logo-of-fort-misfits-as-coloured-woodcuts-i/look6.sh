#!/bin/bash
# Haiku looks at the logo with the five people in one drawing: whole, then the left, middle and right third enlarged for the arms
cd "$(dirname "$0")"; L=$(ls -d ../E-0792*)/look.py; mkdir -p raw/hand
for b in "$@"; do python3 - $b <<'E2'
import sys; from PIL import Image
im=Image.open(f'raw/pics/{sys.argv[1]}.png').convert('RGB'); w,h=im.size
for i,(a,c) in enumerate(((0,.42),(.29,.71),(.58,1))): x=im.crop((round(a*w),0,round(c*w),h)); x.resize((x.width*2,x.height*2),Image.LANCZOS).save(f'raw/hand/{sys.argv[1]}-{i}.png')
E2
python3 $L raw/pics/$b.png "A game logo: five people on a sign, on paper. Short. 1) Spell the sign; any letter malformed or covered? 2) Who are the people left to right, exactly five? 3) Do they really stand, sit, lean on the sign, or look pasted? 4) Cut off at the picture edge? Any flag or bird, other words? 5) Same drawing style all over, 1 to 10? 6) Weakest spot?" > raw/looks/$b.txt &
for i in 0 1 2; do python3 $L raw/hand/$b-$i.png "Part of a picture of people on a sign. For each person whose body is in view: follow each arm from the shoulder to the hand and say where the hand is; count arms and hands; say any fault: a third arm, a hand without an arm, an arm from the wrong place, a leg that does not fit, a malformed face. Very short." > raw/looks/$b-$i.txt & done; done; wait
for b in "$@"; do for f in raw/looks/$b.txt raw/looks/$b-?.txt; do echo "== $f"; cut -c1-520 $f; done; done
