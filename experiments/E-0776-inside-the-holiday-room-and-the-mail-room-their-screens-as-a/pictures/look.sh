#!/usr/bin/env bash
# Haiku looks at every room of the two buildings that is drawn and not looked at yet, three at a time; answers in raw/look/<room>.txt, printed.   bash pictures/look.sh [solo-mail-room-t1 ..]
cd "$(dirname "$0")"; mkdir -p ../raw/look; export D=$(cd ../../E-0691-*; pwd)
one() { i=$1; p=$D/raw/pics/$i.png; o=../raw/look/$i.txt; [[ -s $o && $o -nt $p ]] || { c=$(python3 -c "import json;print(next(r['artConcept'] for r in json.load(open('table.json')) if r['id']=='$i'))")
  timeout 110 claude -p --model haiku --allowedTools Read --strict-mcp-config --no-session-persistence "Read the picture $p, the painted background of a room in a game. It should show this: $c
Flat magenta areas are right: the outdoors is cut out there. Answer each in one short line. 1 Is anything of that missing, or on the wrong side? 2 Does anything stand on the lowest fifth of the picture, where people will stand? 3 Known at a glance: what is the room for? 4 Any person, pale figure, bust, writing, letters, numbers or anything modern? 5 If letters or paper are there: blank? 6 Anything drawn wrong? Last line: OK, or REDRAW and why." </dev/null 2>/dev/null > "$o"; }; echo "== $i"; cat "$o"; echo; }
export -f one; { (( $# )) && printf '%s\n' "$@" || { cd prompts; for f in solo-*.txt; do [[ -f $D/raw/pics/${f%.txt}.png ]] && echo "${f%.txt}"; done; }; } | xargs -r -P 3 -I{} bash -c 'one {}'
