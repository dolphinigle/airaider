#!/usr/bin/env bash
# E-0623: frames to looping H.264 clips in page/.  OUT=<frames dir> ./encode.sh units | large | game
# The first 5 frames are dropped; everything is exactly periodic, so N frames from there on loop without a seam.
set -euo pipefail
E="$(cd "$(dirname "$0")" && pwd)"; FF="nice -n 19 /home/irvan/.local/bin/ffmpeg -v error -y -framerate 60 -start_number 5"
X=(-c:v libx264 -preset slow -tune animation -pix_fmt yuv420p -movflags +faststart -an)
ids=(slim heavy cloth polearm furry); P=(189 252 216 216 189)
case "$1" in
  units) for i in 0 1 2 3 4; do for k in 0 1 2; do
      n=${P[i]}; r=4; [ $k = 0 ] && { n=312; r=3; }   # A: 5 swaps of 1.04 s = 312 frames
      $FF -i "$OUT/unit$i/f%08d.png" -vf "trim=end_frame=$n,crop=440:540:$((440*k)):0,loop=loop=$((r-1)):size=$n:start=0,setpts=N/60/TB" -r 60 -frames:v $((n*r)) "${X[@]}" -crf 13 "$E/page/${ids[i]}-$(echo abc | cut -c$((k+1))).mp4"; done; done;;
  try) for t in 1-1:1512 1.5-1:1008 1-1.7:1512 1.5-1.7:1008 1.8-2.2:840; do $FF -i "$OUT/try-${t%:*}/f%08d.png" -r 60 -frames:v ${t#*:} "${X[@]}" -crf 18 "$E/page/try-${t%:*}.mp4"; done;;
  large|game) $FF -i "$OUT/$1/f%08d.png" -r 60 -frames:v 1512 "${X[@]}" -crf "${CRF:-18}" "$E/page/lineup-$1.mp4";;
esac
