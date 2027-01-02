#!/bin/bash
# round 5 (point 4516): logo and people in one drawing, two arrangements; the icon edge to edge, two framings
cd "$(dirname "$0")"; export SQ="Square 1:1, 1024x1024 or the nearest size the tool allows."
printf '%s\n' logo-one-a logo-one-b icon-full-a icon-full-b | xargs -P 4 -I{} bash -c 'case {} in icon*) SHAPE="$SQ" ./draw.sh {} raw/icon-1.png raw/party.png;; *) ./draw.sh {} raw/bare-plain.png raw/party.png;; esac' >> raw/go6.log 2>&1
