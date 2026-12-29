#!/usr/bin/env bash
# Draws the woodcuts behind the step's name: friezes.sh <faction key ...> (four at once; skips what is there)
cd "$(dirname "$0")" || exit 1; H=$PWD
one() { node ../../tools/art-gate.mjs "$1" "frieze-$2" && bash "$1/draw.sh" "frieze-$2" 1536x512 "$1/raw/pics/frieze-jarldom.png" "$1/../../docs/img/concept-art/paper/style-vivid-colour.jpg"; }; export -f one
printf '%s\n' "$@" | xargs -P 4 -I{} bash -c 'one "$0" {}' "$H"
