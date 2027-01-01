#!/usr/bin/env bash
# Three separate looks at every picture; one fault is enough: three_looks.sh PNG.. -> ID CLEAN | FAULT what (also ID.three)
for p in "$@"; do for k in 1 2 3; do echo "$p"; done; done > /tmp/three.$$; xargs -P 9 -n 1 ./neck_look.sh < /tmp/three.$$ > /tmp/three.$$.out; rm /tmp/three.$$
for p in "$@"; do b=$(basename "$p" .png); f=$(grep "^$b RESULT: FAULT" /tmp/three.$$.out | head -1 | cut -d' ' -f4-); n=$(grep -c "^$b RESULT: CLEAN" /tmp/three.$$.out); if [ -n "$f" ]; then echo "$b FAULT $f"; elif [ "$n" -ge 2 ]; then echo "$b CLEAN"; else echo "$b UNSURE"; fi | tee "${p%.png}.three"; done; rm /tmp/three.$$.out
