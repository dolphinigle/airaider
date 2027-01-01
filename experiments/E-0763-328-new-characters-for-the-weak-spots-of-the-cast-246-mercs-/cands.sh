#!/bin/bash
# draws raw/cands.txt (cands.py), N at once, on the Codex subscription:  ./cands.sh [N]
cd "$(dirname "$0")"; one() { b=${1%@*}; ./draw.sh "sheet-$1" raw/in/template.png "raw/in/$b.png"; }; export -f one
xargs -P "${1:-5}" -I{} bash -c 'one "$1"' _ {} < raw/cands.txt 2>&1 | tee -a raw/sheets.log
