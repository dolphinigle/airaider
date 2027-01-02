#!/bin/bash
# Haiku looks at the pictures of round 2 named as arguments, all at once
cd "$(dirname "$0")"; L=$(ls -d ../E-0792*)/look.py
for b in "$@"; do case $b in
logo*) python3 $L raw/pics/$b.png "The logo picture of a game: a sign with people as paper cut-outs round it, on paper. Short answers. 1) Spell every letter on the sign one by one; is any malformed or covered? Any other words? 2) List each person from left to right; for each follow every arm from shoulder to hand: number of arms and hands, what is held, any fault (floating limb, third arm, hand from nowhere, two weapons merging, malformed face). 3) Is anything cut off at the picture's edge? 4) Is the ground paper, and calm? 5) Does it look lively and well composed, or crowded? What is the weakest spot?" > raw/looks/$b.txt & ;;
*) python3 $L raw/pics/$b.png "A game's icon. Short answers. 1) What is it, in one line? Human with human ears? 2) Exact faults: eyes, teeth, ears, helmet, hair, anything malformed or asymmetrical in a wrong way? 3) Any letters, frame? 4) Cut at top, left or right edge? 5) Is the person attractive and likeable, and what mood?" > raw/looks/$b.txt & ;; esac; done; wait
for b in "$@"; do echo "== $b"; cut -c1-700 raw/looks/$b.txt; done
