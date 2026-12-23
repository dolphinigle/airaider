#!/usr/bin/env bash
# cut the full test sheets with the game's cutter, two at a time (E-0628 cut.sh's steps)
O=/mnt/work/airaider-splash/pages/walktest; C=$(cd "$(dirname "$0")/../.." && pwd)/v5/server/unitart/cut.py
one() { n=$(basename "$1" .png); n=${n#full-}; n=${n/full2-/v2-}; d=$O/cuts/$n; mkdir -p "$d"; [ -s "$d/report.json" ] && exit 0
  ffmpeg -loglevel error -y -i "$1" -vf "crop=iw-4:ih-4:2:2" "$d/sheet.png"; nice -n 19 python3 -W ignore -B "$C" "$d" 180 --part sheet --no-ai --no-fx > "$d/cut.log" 2>&1
  node -e 'const {checks:c}=require(process.argv[1]+"/report.json"); console.log(process.argv[1].split("/").pop(),c.cells_found,c.frames_pass,JSON.stringify(c.flags),c.canvas_clip)' "$d"; }
export -f one; export O C; ls $O/out/${1:-full}-*.png | xargs -P 2 -I{} bash -c 'one {}'
