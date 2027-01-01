#!/usr/bin/env bash
# the ten empty places of the Gate's tiers 2 to 6 (D-1103 point 4389), two at a time
cd "$(dirname "$0")"; for t in 2 3 4 5 6; do for b in "" -below; do echo "site-t$t$b 1774x887 raw/ref-workshop-t1.png raw/ref-kit-t$t$b.png"; done; done | xargs -P 2 -L 1 bash draw.sh
