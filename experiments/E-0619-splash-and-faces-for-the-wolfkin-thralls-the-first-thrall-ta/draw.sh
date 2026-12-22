#!/usr/bin/env bash
# E-0619 (from E-0613): draw prompts/ID.txt on the Codex subscription with E-0564's pilot-draw.sh steps -> raw/pics/ID.png. Usage: ./draw.sh ID..   (all at once)
cd "$(dirname "$0")"; O=${O:-pics}; mkdir -p raw/$O; E=$(ls -d "$PWD"/../E-0564-*); sed "s#^cd .*#cd '$PWD'; id=\$1; here=\$(pwd)#" "$E/pilot-draw.sh" > raw/draw1-$$.sh
for i in "$@"; do P=${P:-prompts} O=$O bash raw/draw1-$$.sh "$i" & done; wait; rm raw/draw1-$$.sh
