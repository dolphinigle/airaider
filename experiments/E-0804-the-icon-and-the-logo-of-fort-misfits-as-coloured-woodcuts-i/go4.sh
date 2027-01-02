#!/bin/bash
# round 3: the two logo pictures with the sign without flags
cd "$(dirname "$0")"; for k in a2 b2; do ./draw.sh logo-six-$k raw/logo-sign-2.png raw/title.png >> raw/go4.log 2>&1 & done; wait
