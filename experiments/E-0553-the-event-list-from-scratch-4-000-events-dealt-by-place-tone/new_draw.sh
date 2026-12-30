#!/usr/bin/env bash
# Draws the family events (SET=fam, every story), then the category events (SET=cat, both mixed pictures), then sets the paused men-only and women-only run going again (D-1103: "go ahead and draw all of them").
# Each set starts when its prompts are ready (raw/SET/READY). Stop: raw/fam/STOP, raw/cat/STOP. One men_draw.py at a time. PNG originals to Google Drive beside it.
cd "$(dirname "$0")"; mkdir -p raw/fam raw/cat
while pgrep -f '[m]en_draw.py' > /dev/null; do sleep 5; done  # the paused run's archive may go on beside this
for s in fam:table/art/family/all cat:table/art/cat; do
  export SET=${s%%:*} GATE=${s#*:}; r=raw/$SET
  while [ ! -e $r/READY ] && [ ! -e $r/STOP ]; do sleep 10; done
  [ -e $r/STOP ] && continue
  nice python3 -u men_draw.py ${LANES:-32} >> $r/draw.log 2>&1
  nice python3 men_archive.py >> $r/archive.log 2>&1 &
done
wait
[ -e raw/fam/STOP ] || [ -e raw/cat/STOP ] || { while systemctl --user -q is-active airaider-pair-draw; do sleep 20; done; rm -f raw/pair/STOP raw/pair/DONE; systemd-run --user --collect --working-directory="$PWD" --setenv=PATH="$PATH" --setenv=LANES=32 -p Nice=10 --unit=airaider-pair-draw ./pair_draw.sh; }
