#!/bin/bash
# run.sh <jobs file>: every line "<id> <ref>" through draw.sh, three at a time (another session draws too)
cd "$(dirname "$0")"; while read -r id refs; do while (( $(jobs -rp | wc -l) >= 3 )); do wait -n; done; ./draw.sh $id 1536x1024 $refs & done < "$1"; wait
