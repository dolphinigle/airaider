#!/usr/bin/env bash
# the forest's other three seasons, each an edit of its summer layer
cd "$(dirname "$0")"; for s in spring autumn winter; do for k in far mid near ground; do ./draw.sh lay-$k-$s 2172x724 raw/pics/lay-$k-summer.png & done; done; wait; echo all
