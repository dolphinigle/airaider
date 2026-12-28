#!/usr/bin/env bash
# Three real ink stamps, each on both papers (point after 3512)
cd "$(dirname "$0")"
for k in a b c; do (./draw.sh ink-$k-two 1672x941 raw/pics/two-musts-2.png; ./draw.sh ink-$k-alone 1672x941 raw/pics/ref-alone.jpg raw/pics/ink-$k-two.png) & done; wait
