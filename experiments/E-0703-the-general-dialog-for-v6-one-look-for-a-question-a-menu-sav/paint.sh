#!/usr/bin/env bash
# the five paintings, three at once: ./paint.sh [names]
cd "$(dirname "$0")"; declare -A C=([question]=criers [gold]=trumpets [load]=magpies [options]=hands [menu]=leaves)
for n in ${@:-question gold load options menu}; do
 if [ $n = question ]; then echo $n raw/pics/question-1.png raw/plan/question.png raw/plan/strip-criers.png; else echo $n raw/plan/$n.png raw/pics/question-1.png raw/plan/strip-${C[$n]}.png; fi
done | xargs -P3 -L1 bash -c './draw.sh $0 1672x941 "$@"'
