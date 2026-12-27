#!/usr/bin/env bash
# The Mountains' seasons at full size: 9 layers and the deep granite, paid; then cut, checked, laid. ./mount.sh pay | cut
cd "$(dirname "$0")"; O=/mnt/work/airaider/airaider-splash/pages/fort-land
if [ "$1" = pay ]; then
 python3 -c "
from PIL import Image
Image.open('raw/deepdraft/DM2.webp').convert('RGB').save('raw/earth/mountains-deep-small.png')"
 { echo "paid-mountains-deep raw/earth/mountains-deep-small.png"; for s in spring autumn winter; do for l in front mid far; do echo "paid-m$s-$l raw/pics/paid-m$s-whole.png"; done; done; } | xargs -P 5 -L 1 bash -c 'python3 paid.py $0 3840x1600 $1 2>&1 | sed "s/{.*}//"'
 for s in spring autumn winter; do python3 splitcheck.py raw/pics/paid-m$s-whole.png raw/pics/paid-m$s-{front,mid,far}.png; done
else
 one() { s=$1; p=$2; fr=; [ $s = winter ] && fr=1; FROST=$fr FULL=1 HIGH=.76 LOW=775 TRENCH=1 NAMES="${p}front ${p}mid ${p}far" python3 cutsplit.py raw/pics/paid-m$s-whole.png raw/pics/paid-m$s-{front,mid,far}.png $O | cut -c1-230; python3 fillfar.py $O/sky/tg-${p}far.webp; python3 footcheck.py $O/sky/tg-${p}mid.webp $O/sky/tg-${p}front.webp fix; python3 together.py raw/pics/paid-m$s-whole.png $O $p; python3 gapcheck.py $O/sky/tg-${p}far.webp $O/sky/tg-${p}mid.webp | grep -v "camera -160\|camera 160"; }
 one spring PMS > raw/c-spring.txt 2>&1 & one autumn PMA > raw/c-autumn.txt 2>&1 & wait; one winter PMW > raw/c-winter.txt 2>&1
 for q in PM:DMU PMS:DMS PMA:DMA PMW:DMW; do IFS=: read f d <<< $q; python3 deep.py lay $O/sky/tg-${f}front.webp raw/pics/paid-mountains-deep.png $O/sky/tg-$d.webp > raw/c-$d.txt 2>&1 & done; wait
 for s in spring autumn winter; do echo "== $s"; cat raw/c-$s.txt; done; cat raw/c-DM?.txt
fi
