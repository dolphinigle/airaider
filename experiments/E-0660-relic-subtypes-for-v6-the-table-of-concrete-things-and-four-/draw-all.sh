#!/usr/bin/env bash
# Every sheet not drawn yet, on the subscription: draw-all.sh [at once, 10]. Log raw/icons/sub.log. Stops by itself when 8 of the last 10 gave no image (the limit); run it again to go on
cd "$(dirname "$0")"; L=raw/icons/sub.log; : > $L; rm -f raw/icons/STOP
one() { [[ -f raw/icons/STOP ]] && exit 0; r=$(./draw.sh "$1" 2>&1); echo "$r" | head -4 | cut -c1-300 >> raw/icons/sub.log; [[ $(tail -40 raw/icons/sub.log | grep -E '^ic-' | tail -10 | grep -c 'NO IMAGE') -ge 8 ]] && touch raw/icons/STOP; exit 0; }
export -f one; python3 icons.py todo | tr ' ' '\n' | nice -n 5 xargs -P"${1:-10}" -I{} bash -c 'one {}'
echo "end: $(python3 icons.py todo | wc -w) left $([[ -f raw/icons/STOP ]] && echo STOPPED)" >> $L
