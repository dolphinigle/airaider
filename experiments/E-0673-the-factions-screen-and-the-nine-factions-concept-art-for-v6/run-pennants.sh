cd "$(dirname "$0")"
./draw.sh pen-closed 1024x1536 raw/pics/col-a.png raw/pics/ref-marks.png & ./draw.sh pen-open 1024x1536 raw/pics/col-a.png raw/pics/ref-marks.png & wait
