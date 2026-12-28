#!/usr/bin/env bash
cd "$(dirname "$0")/.."; for t in 1 2 3; do python3 -c "import json;print('\n'.join(json.load(open('raw/skills.json'))))" | nice xargs -P 6 -I{} python3 -B backgrounds/assign.py {} 2>&1 | grep -v "^ \|Traceback"; done; ls raw/bg | wc -l; echo ASSIGN END
