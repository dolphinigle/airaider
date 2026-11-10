#!/bin/sh
# E-0172: War Room stars richer only (starFoeFactor 1.0, D-0518) against the old 1.05, quest and spread profiles, held-out seeds 101-104 x 120.
# Serial: one heavy process at a time. AI off (bench default).
cd "$(dirname "$0")/../../v5" || exit 1
R=../experiments/E-0172-war-room-stars-richer-only-quest-vs-spread-101-104/raw
mkdir -p $R
for p in quest spread; do npm run -s cli -- bench --seeds 4 --from 101 --weeks 120 --profile $p > $R/$p-new.txt 2>&1; done
for p in quest spread; do npm run -s cli -- bench --seeds 4 --from 101 --weeks 120 --profile $p --set quest.starFoeFactor=1.05 > $R/$p-old.txt 2>&1; done
echo E0172DONE > $R/done
