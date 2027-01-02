#!/bin/bash
# Haiku looks at round 3: the logo with six people, the cool faces
cd "$(dirname "$0")"; L=$(ls -d ../E-0792*)/look.py
for b in "$@"; do case $b in
logo*) python3 $L raw/pics/$b.png "A game logo: a sign with six paper cut-out people round it, on paper. Wanted: a bare-chested grey wolfkin man with a wolf's head, an orc man in chainmail, a blonde elf woman with a bow, a human hero with a sword, a brown-skinned dancer with human ears, a black-eared catgirl in a maid dress with a tray. Short answers. 1) Spell the letters; any malformed or covered? 2) Each person left to right: there and right? Follow each arm from shoulder to hand: count, fault? Face well drawn? 3) Anybody or any animal too many? 4) Any flag, banner, shield or bird? 5) Anything cut at the edge? 6) Weakest spot?" > raw/looks/$b.txt & ;;
*) python3 $L raw/pics/$b.png "The icon of a fantasy game, seen mostly very small. Short answers. 1) What is it? 2) Is the person really good-looking and cool, or ugly, comic, odd? Score good looks and coolness, each from 1 to 10. 3) Faults in eyes, mouth, ears, hair, hand, sword? 4) Letters, frame, something cut at top, left or right?" > raw/looks/$b.txt & ;; esac; done; wait
for b in "$@"; do echo "== $b"; cut -c1-650 raw/looks/$b.txt; done
