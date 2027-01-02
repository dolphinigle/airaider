#!/usr/bin/env bash
# Everything the effects need for units that are new or drawn again, from their texts to the finished data (docs/design/unit-art.md section 8, "The effects of a sprite"):
#   bash add.sh race-gender--job-7 ..            mercs and thralls (their rows, sheet lines and sheets must exist)
#   SET=enemy bash add.sh orc-horde-..-a ..      enemies (SET=envoy: envoys)
# AGAIN=1: somebody drawn again: what was read from the old picture is put aside first. About 2 minutes for one person.
set -e; cd "$(dirname "$0")"; E37=$(ls -d "$PWD"/../E-0737-*); E44=$(ls -d "$PWD"/../E-0744-*); SET=${SET:-cast}; export SET; [ $# -gt 0 ] || { sed -n 2,6p "$0"; exit 1; }
aside(){ for f in "$@"; do [ -e "$f" ] || continue; d="$(dirname "$f")-before"; mkdir -p "$d"; mv "$f" "$d/$(basename "$f")"; done; }
if [ "$SET" = cast ]; then R=$(readlink -f "$E37/raw"); else R=$(readlink -f "$E44/raw")/units; fi
[ -z "$AGAIN" ] || for u in "$@"; do aside "$([ "$SET" = cast ] && echo raw/columns || echo "$R/columns")"/$u.json; if [ "$SET" = cast ]; then aside "$R"/raw2/$u-[012].json "$R"/moves/$u-[012].json "$R"/closeup/$u.json "$R"/cut2/$u.json "$R"/cut2/$u.png "$R"/pairs/$u.json "$R"/tmp/first-data/$u.json; else aside "$R"/raw/$u-[012].json "$R"/closeup/$u.json "$R"/cut/$u-*.png; fi; aside "$E44"/raw/a/{loose2,seen,still}-$u.json "$E44"/raw/swaycut/$u.json; done
if [ "$SET" = cast ]; then
  python3 -B - "$@" <<'P' || (cd "$E37" && ROUND=x python3 -B people.py)
import json, sys; P = json.load(open('raw/people.json')); sys.exit(any(u.replace('--', '/', 1) not in P for u in sys.argv[1:]))
P
fi
echo "1 what is in the pictures, from the texts (Opus)";      SLOTS=2 python3 -B opus.py "$@" | tail -n 1
if [ "$SET" = cast ]; then
  echo "2 cut out (code)";                                    for u in "$@"; do [ -s "$R/cut2/$u.json" ] || echo $u; done | (cd "$E37" && xargs -r python3 -B cutter.py)
  echo "3 where it is: two questions a row (Haiku)";          python3 -B final.py "$@"
  echo "4 close-up of every weapon (Haiku)";                  python3 -B again.py "$@"
  echo "4b the picture pairs lined up (code), is each effect in its spot (Haiku)"; (cd "$E37" && python3 -B pairs_all.py "$@"); (cd "$E44" && python3 -B merclook.py "$@")
else
  echo "2 to 4 cut out, two questions a row, weapons";        (cd "$E44" && python3 -B - "$@" <<'P'
import sys, os, json; sys.path.insert(0, os.getcwd()); A = sys.argv[1:]; sys.argv = sys.argv[:1]; import bulk_units as B; B.everyone(); B.Un.setup(); O = [B.Un.data(u) for u in A if B.Un.one(u)]; B.look(O); f = f'{B.H}/raw/added-{B.SET}.json'; D = json.load(open(f)) if os.path.exists(f) else {}; D.update({o['k']: o for o in O}); json.dump(D, open(f, 'w'), ensure_ascii=False)
for o in O: print(o['k'], 'marks', sum(len(v['fx']) for v in o['f'].values()), 'judged wrong', [(n, e['kind']) for n, v in o['f'].items() for e in v['fx'] if e.get('seen') == 'no'])
P
  )
fi
echo "5 what sways, then bent and judged (Haiku)";            cd "$E44"; python3 -B - "$@" <<'P'
import sys; A = sys.argv[1:]; sys.argv = sys.argv[:1]; import bulk_sway as S; print({u: S.one(u) for u in A}); print(S.second(A))
P
echo "done: look at the picture with its marks (E-0744 page.py), and at who is missing a picture above"
