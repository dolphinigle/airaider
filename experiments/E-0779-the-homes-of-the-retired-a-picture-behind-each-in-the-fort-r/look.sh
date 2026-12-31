#!/usr/bin/env bash
# Haiku looks at every home not looked at since it was drawn, three at a time; answers in raw/look/<home>.txt, printed.   bash look.sh [home ..]
cd "$(dirname "$0")"; mkdir -p raw/look
one() { i=$1; p=$PWD/raw/pics/$i.png; o=raw/look/$i.txt; [[ -s $o && $o -nt $p && -z ${AGAIN:-} ]] || { c=$(python3 -c "import json;print(next(r['artConcept'] for r in json.load(open('table.json')) if r['id']=='$i'))")
  timeout 110 claude -p --model haiku --allowedTools Read --strict-mcp-config --no-session-persistence "Read the picture $p, a painted background. It should show this: $c
Answer each in one short line. 1 Is anything of that missing, or on the wrong side? 2 The strip from 40% to 60% of the width, from the bottom edge up to 25% below the top: is a person's place free there, or does a thing stand on it, which? 3 Is it a close view of one small spot, or a wide view? 4 Any person, pale figure, writing, letters, numbers or anything modern? 5 A door or table far too small or too big for the rest? 6 Anything drawn wrong? Last line: OK, or REDRAW and why." </dev/null 2>/dev/null > "$o"; }; echo "== $i"; cat "$o"; echo; }
export -f one; { (( $# )) && printf '%s\n' "$@" || python3 -c "
import json,os
for r in json.load(open('table.json')):
    if os.path.exists('raw/pics/'+r['id']+'.png'): print(r['id'])"; } | xargs -P 3 -I{} bash -c 'one {}'
