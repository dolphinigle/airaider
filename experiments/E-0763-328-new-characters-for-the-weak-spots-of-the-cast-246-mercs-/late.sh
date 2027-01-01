#!/usr/bin/env bash
# Somebody drawn again after everything was cut: ./late.sh NAME ..   (race-gender--job-7)  puts the old answers aside (as E-0738 add.sh AGAIN=1), has Opus fill the columns from the new lines, writes late.txt; then ./resume.sh cuts, reads and labels them
set -e; E=$(cd "$(dirname "$0")" && pwd); X=$E/..; R=$(readlink -f $X/E-0737-*/raw); D=$(readlink -f $X/E-0744-*/raw); C=$(readlink -f $X/E-0738-*/raw/columns)
aside() { for f in "$@"; do [ -e "$f" ] || continue; d="$(dirname "$f")-before"; mkdir -p "$d"; mv --backup=numbered "$f" "$d/$(basename "$f")"; done; }
for u in "$@"; do aside $C/$u.json $R/raw2/$u-[012].json $R/closeup/$u.json $R/cut2/$u.json $R/cut2/$u.png $R/pairs/$u.json $R/data2/$u.json $D/a/{loose2,seen,still}-$u.json $D/swaycut/$u.json $D/game/cast/$u.json $D/game/sway/$u.json $D/game/sway/$u.webp $D/game/sway/$u-*.webp; done
echo "$@" > "$E/late.txt"; rm -f "$E"/raw/check2-*.txt; cd $X/E-0738-*/ && SLOTS=2 python3 -B opus.py "$@" | tail -n 2
