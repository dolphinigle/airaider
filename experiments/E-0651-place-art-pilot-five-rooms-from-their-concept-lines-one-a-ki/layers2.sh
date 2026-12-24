#!/usr/bin/env bash
# layers2.sh <slug-T#:layer> ... : layers from their whole picture, twelve at a time
cd "$(dirname "$0")"; printf '%s\n' "$@" | xargs -P 12 -I{} bash -c 'x={}; ./draw.sh rooms/${x%%:*}-${x##*:} raw/pics/rooms/${x%%:*}-W.png'
