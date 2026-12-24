#!/usr/bin/env bash
# Draws every line of a jobs file (id, then refs), five at a time. Usage: drawall.sh jobs.txt
cd "$(dirname "$0")"; while read -r id refs; do while (( $(jobs -rp | wc -l) >= 5 )); do wait -n; done; ./draw3.sh "$id" $refs & done < "$1"; wait
