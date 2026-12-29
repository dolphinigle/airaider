#!/usr/bin/env bash
# all sheets, six at a time; goes on where it stopped
seq 1 15 | SIZE="Square 1:1, 1024x1024" xargs -P6 -I{} ./draw.sh all{}
