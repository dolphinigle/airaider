#!/usr/bin/env bash
# draws a queue file, six at a time, skipping what exists; run it again to go on: queue.sh raw/queue-roofs.txt   (stop: touch raw/stop)
cd "$(dirname "$0")"; rm -f raw/stop
one() { [[ -f raw/stop ]] && exit 0; i=$1; shift; [[ -f raw/pics/$i.png ]] && exit 0; cmp -s "raw/queued/$i.txt" "prompts/$i.txt" || { echo "$i: its prompt changed since it was queued, put back"; cp "raw/queued/$i.txt" "prompts/$i.txt"; }; R=(); for q in "$@"; do [[ $q == PIC:* ]] && R+=("raw/pics/${q#PIC:}.png") || R+=("raw/plan/$q.png"); done
  s=$(python3 -c "from PIL import Image;w,h=Image.open('${R[0]}').size;print('%dx%d'%(w,h),'%.2f'%(w/h))"); SHAPE="Landscape ${s#* } to 1, ${s% *} (the first attached picture's own size and shape); a few pixels more or less are fine, save it all the same." timeout 300 ./draw.sh "$i" "${R[@]}"; }
rm -rf raw/queued; mkdir -p raw/queued; grep . "$1" | while read -r i _; do cp "prompts/$i.txt" raw/queued/ || exit 1; done || exit 1   # every line has its prompt; draw.sh gets the words as they were queued (a pull in this folder once put an old prompt back mid-run)
export -f one; grep . "$1" | xargs -P 6 -I{} bash -c 'one {}'
