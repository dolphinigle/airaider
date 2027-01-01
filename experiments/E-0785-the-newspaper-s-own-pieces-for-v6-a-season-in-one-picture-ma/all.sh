#!/usr/bin/env bash
# Every sheet of this experiment; what is drawn already is skipped. Two chains beside each other.
cd "$(dirname "$0")"; S=../../docs/img/concept-art/screens; T=../E-0669-the-paper-theme-for-v6-who-stays-the-end-of-the-week-the-goo/raw/pics/title-a.png
WIDE="Landscape 16:9, 1672x941 or the nearest size the tool allows."; SHEET="Landscape 3:2, 1536x1024 or the nearest size the tool allows."; TALL="Portrait 2:3, 1024x1536 or the nearest size the tool allows."
(for s in autumn spring summer winter; do ./draw.sh season-$s $S/paper-stars-1-half.jpg $S/calendar-1-year.jpg; done; SHAPE=$TALL ./draw.sh sunrise; SHAPE=$SHEET ./draw.sh cat) &
(SHAPE=$SHEET ./draw.sh press; SHAPE=$SHEET ./draw.sh calendar $S/calendar-1-year.jpg; SHAPE=$WIDE ./draw.sh cellar $S/old-papers-1-year-over.jpg; SHAPE=$SHEET ./draw.sh papers $S/old-papers-1-year-over.jpg; SHAPE=$SHEET ./draw.sh digits $T) &
wait
