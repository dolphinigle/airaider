#!/bin/bash
# Haiku looks at the redrawn wolfkin: the whole picture, then his part enlarged
cd "$(dirname "$0")"; L=$(ls -d ../E-0792*)/look.py
for b in "$@"; do python3 - $b <<'E2'
import sys; from PIL import Image
im=Image.open(f'raw/pics/{sys.argv[1]}.png').convert('RGB'); w,h=im.size; x=im.crop((round(.46*w),0,round(.84*w),round(.66*h))); x.resize((x.width*2,x.height*2),Image.LANCZOS).save(f'raw/hand/{sys.argv[1]}-w.png')
E2
python3 $L raw/pics/$b.png "A game logo: five people on a sign. Short. 1) Spell the sign; a letter malformed or covered? 2) The five left to right, and what each holds; any arm or hand too many or missing? 3) Cut off at an edge, flags, other words? 4) Is the wolf man drawn in the same style and size as the rest? 5) Weakest spot?" > raw/looks/$b.txt &
python3 $L raw/hand/$b-w.png "Look at the wolf man with the mug. Short. 1) Follow both arms from shoulder to hand; where is each hand, any fault? 2) Muzzle, teeth, eyes, ears: well formed? Is he celebrating with a mug in his hand, not drinking? 3) What does he wear: straps, shoulder plate, belt? 4) Does he look like a strong, likeable mercenary, 1 to 10?" > raw/looks/$b-w.txt & done; wait
for b in "$@"; do for f in raw/looks/$b.txt raw/looks/$b-w.txt; do echo "== $f"; cut -c1-480 $f; done; done
