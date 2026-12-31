#!/usr/bin/env bash
# Haiku looks at each picture of raw/look: ./mock/see.sh name ...
one(){ q=$(cat mock/see-$( [[ $1 == t-* ]] && echo teach || { [[ $1 == u-* ]] && echo unit || echo list; } ).txt); claude -p --model haiku --allowedTools Read --strict-mcp-config --no-session-persistence "Read the picture $PWD/raw/look/$1.jpg (a game screen, 1920 wide). $q" < /dev/null > raw/look/$1.txt 2>&1; }
export -f one; printf '%s\n' "$@" | xargs -P 3 -I{} bash -c 'one {}'; for n in "$@"; do echo "== $n"; cat raw/look/$n.txt; done
