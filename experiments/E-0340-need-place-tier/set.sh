#!/bin/bash
# E-0340: set the round's P.base.needPlaceTier (one tier for all, or "mix") and needStanding in v5/src/engine/params.ts.
# bash set.sh <tier|base> [standing]   base: every place at tier 1 and no standing work (the rule before D-0760, the baseline)
P=$(dirname "$0")/../../v5/src/engine/params.ts; T=$1; S=${2:-1}
if [ "$T" = base ]; then T=1; S=0; fi
sed -i -E "s/needPlaceTier: \{[^}]*\}/needPlaceTier: { 'Mess Hall': $T, Tavern: $T, Bathhouse: $T, Laundry: $T, Infirmary: $T, 'Common Room': $T }/; s/needStanding: [0-9.]+,/needStanding: $S,/" "$P"
grep -E "needPlaceTier|needStanding" "$P" | cut -c1-150
