# read.sh V1 V2: cut, arms/legs read by Haiku
cd /mnt/work/airaider-splash/pages/pose4; python3 -W ignore variants.py $1 $2 >/dev/null
(for u in dragonkin-man--polearm-1 wolfkin-man--intimidation-1 orc-man--doctor-2; do for v in $1 $2; do [ -f pub/s/$v-$u-11.webp ] && echo $v-$u; done; done | timeout 60 xargs -P 3 -I{} python3 askp.py k4.txt {} 10 11 > s-$1.txt 2>&1 & V=$1- python3 -W ignore legs.py legv; V=$2- python3 -W ignore legs.py legv; timeout 70 python3 -W ignore legs.py $1,$2 > v-$1.txt 2>&1; wait); cat v-$1.txt s-$1.txt
