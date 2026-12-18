#!/usr/bin/env bash
# every picture, three at once; each chibi after its own room
cd "$(dirname "$0")"
printf '%s\n' 'room-pilloryhall-above chibi-pilloryhall' 'room-watchtower-above chibi-watchtower' room-pilloryhall-below room-watchtower-below building-pilloryhall building-watchtower |
  xargs -P 3 -I{} bash -c 'for i in {}; do ./draw.sh $i; done'
