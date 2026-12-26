# bash run-concept.sh [suffix]: three bars and three columns on Codex, three at a time
cd "$(dirname "$0")"; I=../../docs/img/concept-art/paper/icons-on-paper.jpg
for k in a b c; do ./draw.sh bar-$k 1536x1024 raw/pics/ref-fortbar.png $I & done; wait
for k in a b c; do ./draw.sh col-$k 1024x1536 raw/pics/ref-marks.png raw/pics/ref-column.png $I & done; wait
