#!/bin/bash
# run.sh <jobs file>: every line "<id> <ref> ..." through draw.sh, five at a time
cd "$(dirname "$0")"; while read -r id refs; do while (( $(jobs -rp | wc -l) >= 5 )); do wait -n; done; ./draw.sh $id ${SIZE:-1920x1080} $refs & done < "$1"; wait
