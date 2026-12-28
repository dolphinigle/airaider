#!/usr/bin/env bash
# the splashes of the new bodies: ./body_run.sh WIDTH   (raw/body-run.out; stops starting new ones once raw/sp/STOP exists)
cd "$(dirname "$0")"; rm -f raw/sp/STOP
one() { [[ -f raw/sp/STOP ]] && exit 0; [[ -f raw/pics/$1.png ]] && exit 0; nice ./draw.sh "$1" 2>&1 | tail -1; }; export -f one
for k in 1 2; do python3 -c "import json;[print(i.replace('/','~')) for i in json.load(open('body/draw.json'))['splash']]" | shuf --random-source=<(yes) | xargs -P "$1" -I{} bash -c 'one {}'; done; echo RUN END
