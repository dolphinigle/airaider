#!/bin/bash
# E-0371: the lines of a bench report this pass reads (quick bench: two 60-week seeds, then seed 1 x 120)
for f in "$@"; do echo "=== $f"; grep -E "^bench:|gold in a week by avenue|Prestige ladder|packed nothing|^board odds wk (11|26|41|81)|War Room upgrades|Contracts Office:|quests taken|^  waits on|pass lines|FAIL|fails" $f | sed -E 's/\(first paid:[^)]*\)//; s/\(>=90%[^;]*;/(/g' | cut -c1-260; done
