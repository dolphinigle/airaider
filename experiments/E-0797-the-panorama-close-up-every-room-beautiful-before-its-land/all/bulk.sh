#!/usr/bin/env bash
# bulk.sh <lanes>: all lands and seasons in ORDER, two at a time as they are cut; each piece held against its old one and drawn once more if unlike; then joined. Stops with drawall.sh at 94% of the week.  A land named in $D/HOLD waits.
H=$(dirname "$(realpath "$0")"); D=/mnt/work/airaider/airaider-data/panorama-all; n=${1:-6}; touch $D/HOLD
ORDER="forest-summer waterside-summer hills-summer taiga-summer taiga-winter hills-winter mountains-summer hills-autumn hills-spring mountains-winter jungle-summer wasteland-summer plains-summer savanna-summer riverlands-summer marsh-summer tundra-summer desert-summer volcanic-summer taiga-autumn taiga-spring forest-winter forest-autumn forest-spring mountains-autumn mountains-spring waterside-winter waterside-autumn waterside-spring plains-winter plains-autumn plains-spring riverlands-winter riverlands-autumn riverlands-spring jungle-winter jungle-autumn jungle-spring wasteland-winter wasteland-autumn wasteland-spring savanna-winter savanna-autumn savanna-spring marsh-winter marsh-autumn marsh-spring tundra-winter tundra-autumn tundra-spring desert-winter desert-autumn desert-spring volcanic-winter volcanic-autumn volcanic-spring"
while :; do
  L=(); left=0; for l in $ORDER; do [[ -f $D/$l/drawn ]] && continue; left=$((left+1)); [[ -f $D/$l/todo.txt ]] && ! grep -qx "${l%-*}" $D/HOLD && ((${#L[@]}<2)) && L+=($l); done
  ((left)) || break; [[ -f $D/STOP ]] && { echo stopped; break; }; ((${#L[@]})) || { sleep 30; continue; }
  echo "== $(date +%H:%M) ${L[*]}"; "$H/drawall.sh" $n "${L[@]}"; for l in "${L[@]}"; do python3 "$H/like.py" $l move; done; [[ -f $D/STOP ]] && break; "$H/drawall.sh" $n "${L[@]}"
  for l in "${L[@]}"; do touch $D/$l/drawn; done; (for l in "${L[@]}"; do rm -f $D/$l/joined $D/$l/looked; nice -n 12 python3 "$H/join.py" ${l%-*} ${l#*-} && touch $D/$l/joined; python3 "$H/small.py" $l; done >> $D/join.log 2>&1 &)
done
