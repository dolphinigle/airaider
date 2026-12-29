#!/usr/bin/env bash
# after the Codex reset: the 12 splashes of splash-redo.json again (the old ones kept in raw/old-body), then the whole run goes on.   (setsid nohup ./after_reset.sh > raw/after.out 2>&1 < /dev/null &)
cd "$(dirname "$0")"; ME=$PWD; W=$(ls -d "$PWD"/../E-0707-*)
for n in $(python3 -c "import json;print(*json.load(open('splash-redo.json')))"); do
  for p in "$ME/raw/pics/$n.png" "$W/raw/pics/$n.png"; do [ -f "$p" ] && [ ! -f "raw/old-body/limits-$n.png" ] && mv "$p" "raw/old-body/limits-$n.png"; done
  [ -f "$W/raw/pics/$n.png" ] || echo "$n"
done | (cd "$W" && xargs -r -P 6 -I{} nice ./draw.sh {})
exec ./go.sh 14
