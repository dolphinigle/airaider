#!/bin/bash
# round 2 (point 4509): four human faces, two logo pictures on paper; three at a time; skips what is there
cd "$(dirname "$0")"; export SQ="Square 1:1, 1024x1024 or the nearest size the tool allows."
printf '%s\n' logo-crew logo-fort icon-man-pot icon-woman-red icon-man-patch icon-woman-helm | xargs -P ${P:-3} -I{} bash -c 'case {} in icon*) SHAPE="$SQ" ./draw.sh {} raw/title.png;; *) ./draw.sh {} raw/logo-sign.png raw/title.png;; esac'
