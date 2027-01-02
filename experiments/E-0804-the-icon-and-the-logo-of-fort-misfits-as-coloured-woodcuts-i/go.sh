#!/bin/bash
# all eight, two at a time; skips what is there
cd "$(dirname "$0")"; export SQ="Square 1:1, 1024x1024 or the nearest size the tool allows." LA="Wide landscape 3:2, 1536x1024 or the nearest size the tool allows."
{ for p in prompts/icon-*.txt; do echo "$(basename $p .txt)"; done; echo logo-sign; echo logo-simple; } | xargs -P ${P:-2} -I{} bash -c 'case {} in icon*) SHAPE="$SQ" ./draw.sh {} raw/title.png;; *) SHAPE="$LA" TR="Set transparent_background true." ./draw.sh {} raw/title.png;; esac'
