#!/usr/bin/env bash
# draws a queue file, six at a time, skipping what exists; run it again to go on: queue.sh raw/queue-roofs.txt   (stop: touch raw/stop)
cd "$(dirname "$0")"; rm -f raw/stop
one() { [[ -f raw/stop ]] && exit 0; i=$1; shift; [[ -f raw/pics/$i.png ]] && exit 0; R=(); for q in "$@"; do [[ $q == PIC:* ]] && R+=("raw/pics/${q#PIC:}.png") || R+=("raw/plan/$q.png"); done
  s=$(python3 -c "from PIL import Image;w,h=Image.open('${R[0]}').size;print('%dx%d'%(w,h),'%.2f'%(w/h))"); SHAPE="Landscape ${s#* } to 1, ${s% *} (the first attached picture's own size and shape); a few pixels more or less are fine, save it all the same." timeout 300 ./draw.sh "$i" "${R[@]}"; }
export -f one; grep . "$1" | xargs -P 6 -I{} bash -c 'one {}'
