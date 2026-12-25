#!/usr/bin/env bash
# Cuts every sheet of the given jobs files as soon as it is drawn, one at a time, at low priority. Usage: cutall.sh cut.py|open_cut.py log jobs.txt...
export MALLOC_MMAP_THRESHOLD_=2000000000 MALLOC_TRIM_THRESHOLD_=4000000000 # half the time went into handing memory back
cd "$(dirname "$0")"; py=$1; log=$2; shift 2; declare -A done; t0=$(date +%s)
while :; do left=0; new=0
  while read -r id _; do [[ -n ${done[$id]:-} ]] && continue
    if [[ -f raw/pics/$id.png ]] && (( $(date +%s) - $(stat -c %Y "raw/pics/$id.png") > 4 )); then nice -n 19 python3 "$py" "$id" >> "$log" 2>&1 || echo "$id CUT FAILED" >> "$log"; done[$id]=1; new=1; else left=$((left+1)); fi
  done < <(cat "$@"); (( left == 0 )) && break; (( $(date +%s) - t0 > 9000 )) && { echo "gave up, $left not drawn"; break; }; (( new )) || sleep 15
done; echo "cut: $(wc -l < "$log") lines"
