#!/usr/bin/env bash
# E-0516, the full picture run (D-1103 point 1540: "do the image gen in the background and backfill them once done"), after E-0450's
# launch-production.sh + launch-limit-monitor.sh, cut down to a placeholder backfill (no per-image checks, no re-rolls).
#   launch-all.sh [WORKERS]  start detached (default 3 workers); resume-safe: a take whose png or webp exists is skipped
#   launch-all.sh status     progress, pause, PIDs
# Stop: `touch raw/launch-all.stop` (the workers finish their draw and quit), or `kill <PID>` with the first line of raw/launch-all.pid
# (the launcher stops its workers and their draws). Log: raw/launch-all.log.
# Queue: prompts-all/queue.txt (prompts_all.py): each event's first take (1★ to 5★), then the other takes (D-1103 point 1561). Each draw is draw.sh (Codex on the
# ChatGPT plan, PROMPTS=prompts-all); each png is converted at once (convert.py) to ~/airaider/assets/v5/public/img/events/<ID>.webp,
# which every working folder links (tools/assets.txt). Every BATCH new pictures, the assets repo commits and pushes that folder only.
# Gate: a draw starts only when the Codex draws running on this machine (other sessions' at their peak over the last 2 minutes, plus
# ours) leave room under MAX_TOTAL (3, the subscription's share); the cap (limit-monitor.py) pauses every worker to the reset; free disk
# under MIN_FREE_GB pauses too; a take that fails TRIES times (not counting the cap) is left out (raw/fails/).
set -uo pipefail
cd "$(dirname "$0")"; here=$(pwd)
RAW=$here/raw; Q=$here/prompts-all/queue.txt; ASSETS=$HOME/airaider/assets; EV=v5/public/img/events
MAX_TOTAL=${MAX_TOTAL:-3}; MIN_FREE_GB=${MIN_FREE_GB:-12}; BATCH=${BATCH:-200}; TRIES=${TRIES:-3}
MARK="$here/prompts-all/"   # in our draws' Codex brief
mkdir -p "$RAW/claims" "$RAW/fails"
log() { echo "$(date '+%F %T') $*"; }
isdone() { [[ -f $ASSETS/$EV/$1.webp || -f $RAW/$1.png ]]; }
alive_main() { local p; p=$(head -1 "$RAW/launch-all.pid" 2>/dev/null) && [[ -n $p ]] && grep -qa launch-all.sh "/proc/$p/cmdline" 2>/dev/null; }
codex_draws() { ps -eo args | awk -v m="$1" '$1 ~ /\/codex$/ && $2 == "exec" { if (m == "" || index($0, m)) n++ } END { print n + 0 }'; }

if [[ ${1:-} == status ]]; then
  total=$(grep -c . "$Q"); d=$(ls "$ASSETS/$EV" 2>/dev/null | grep -c '\.webp$'); p=$(ls "$RAW" | grep -c '^[A-Z][A-Z]-[0-9]*-t[1-4]\.png$')
  echo "webp $d / $total (pngs $p); failed out: $(for f in "$RAW"/fails/*; do [[ -f $f ]] && (( $(wc -l < "$f") >= TRIES )) && echo; done | wc -l)"
  pu=$(cat "$RAW/pause-until" 2>/dev/null || echo 0); (( pu > $(date +%s) )) && echo "paused (cap) until $(date -d @"$pu" '+%F %T')"
  echo "codex draws now: ours $(codex_draws "$MARK"), all $(codex_draws '')"
  alive_main && { echo "running:"; cat "$RAW/launch-all.pid"; } || echo "not running"
  tail -3 "$RAW/launch-all.log" 2>/dev/null; exit 0
fi

if [[ -z ${E516_INNER:-} ]]; then   # the outer call: start detached and return
  [[ -f $Q ]] || python3 prompts_all.py
  alive_main && { echo "already running: PID $(head -1 "$RAW/launch-all.pid")"; exit 1; }
  rm -f "$RAW/launch-all.stop"
  E516_INNER=1 setsid nohup "$0" "${1:-3}" >> "$RAW/launch-all.log" 2>&1 < /dev/null &
  sleep 3; cat "$RAW/launch-all.pid"; exit 0
fi

# ---- the detached run
WORKERS=${1:-3}
rm -rf "$RAW"/claims/*; echo 99 > "$RAW/.others"; echo 0 > "$RAW/.consec"
echo $$ > "$RAW/launch-all.pid"
log "start: $WORKERS workers, MAX_TOTAL $MAX_TOTAL, $(grep -c . "$Q") takes, $(while read -r i; do isdone "$i" && echo; done < "$Q" | wc -l) already drawn"

sampler() {   # other sessions' Codex draws, their peak over the last 2 minutes (24 samples, 5 s apart)
  local -a s=(); local n m
  while :; do
    n=$(( $(codex_draws '') - $(codex_draws "$MARK") )); s+=("$n"); (( ${#s[@]} > 24 )) && s=("${s[@]:1}")
    if (( ${#s[@]} >= 24 )); then m=0; for n in "${s[@]}"; do (( n > m )) && m=$n; done; echo "$m" > "$RAW/.others.tmp" && mv "$RAW/.others.tmp" "$RAW/.others"; fi
    sleep 5
  done
}

gate() {   # returns 0 holding the gate lock (fd 9) when a draw may start; 1 on stop
  local pu now free others mine said=0
  while :; do
    [[ -f $RAW/launch-all.stop ]] && return 1
    now=$(date +%s); pu=$(cat "$RAW/pause-until" 2>/dev/null || echo 0)
    if (( pu > now )); then sleep 60; continue; fi
    free=$(df --output=avail -BG "$RAW" | tail -1 | tr -dc 0-9)
    if (( free < MIN_FREE_GB )); then (( said++ % 10 == 0 )) && log "w$w: disk ${free} GB free < $MIN_FREE_GB: waiting"; sleep 600; continue; fi
    exec 9> "$RAW/.gate.lock"; flock 9
    others=$(cat "$RAW/.others"); mine=$(codex_draws "$MARK")
    (( others + mine + 1 <= MAX_TOTAL )) && return 0
    flock -u 9
    (( said++ % 30 == 0 )) && log "w$w: waiting: other sessions' Codex draws peak $others, ours $mine, limit $MAX_TOTAL"
    sleep 20
  done
}

worker() {
  w=$1; local id tried dp secs r n before
  trap '[[ -n ${dp:-} ]] && kill "$dp" 2>/dev/null; exit 0' TERM INT
  while :; do
    tried=0
    while read -r id; do
      [[ -f $RAW/launch-all.stop ]] && return
      isdone "$id" && continue
      [[ -f $RAW/fails/$id ]] && (( $(wc -l < "$RAW/fails/$id") >= TRIES )) && continue
      mkdir "$RAW/claims/$id" 2>/dev/null || continue
      gate || { rm -rf "$RAW/claims/$id"; return; }
      tried=1; before=$(codex_draws "$MARK")
      PROMPTS=prompts-all timeout -k 30 900 ./draw.sh "$id" > "$RAW/w$w.last" 2>&1 9>&- &
      dp=$!
      for n in $(seq 1 30); do (( $(codex_draws "$MARK") > before )) && break; kill -0 "$dp" 2>/dev/null || break; sleep 1; done
      flock -u 9
      wait "$dp"; dp=
      secs=$(cat "$RAW/$id.secs" 2>/dev/null || echo '?')
      if [[ -f $RAW/$id.png ]] && r=$(python3 convert.py "$id"); then
        log "w$w: $r, ${secs}s"; echo 0 > "$RAW/.consec"
      elif r=$(python3 limit-monitor.py "$RAW/$id-worker.log" "$RAW/$id-worker.txt"); then
        ( flock 8; pu=$(cat "$RAW/pause-until" 2>/dev/null || echo 0); (( r > pu )) && echo "$r" > "$RAW/pause-until" ) 8> "$RAW/.state.lock"
        log "w$w: $id: the subscription's image cap; every worker waits until $(date -d @"$r" '+%F %T')"
      else
        echo "$(date '+%F %T') ${secs}s" >> "$RAW/fails/$id"
        log "w$w: $id: no picture (${secs}s; try $(wc -l < "$RAW/fails/$id") of $TRIES): $(tail -1 "$RAW/w$w.last" | cut -c1-200)"
        ( flock 8; n=$(( $(cat "$RAW/.consec") + 1 )); echo $n > "$RAW/.consec"
          if (( n >= 6 )); then echo $(( $(date +%s) + 1800 )) > "$RAW/pause-until"; echo 0 > "$RAW/.consec"; log "6 failures in a row: every worker waits 30 min"; fi ) 8> "$RAW/.state.lock"
      fi
      rm -rf "$RAW/claims/$id"
    done < "$Q"
    (( tried )) || return
  done
}

commit_push() {   # the assets repo: commit and push the events folder only
  local n=$1 total
  total=$(ls "$ASSETS/$EV" | grep -c '\.webp$')
  ( cd "$ASSETS" || exit 1
    git add -- "$EV"/*.webp && git commit -q -m "v5: E-0516 event pictures, $n more ($total of 8628)

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" -- "$EV" || exit 1
    git push -q origin HEAD:main 2>/dev/null || { git pull -q --rebase --autostash origin main && git push -q origin HEAD:main; } ) \
    && log "assets: committed and pushed $n pictures ($total in all)" || log "assets: commit/push failed (retried next round)"
}

committer() {   # every 10 minutes: convert any png left unconverted; commit and push each BATCH (and the rest at the end)
  local n end=0 p
  while :; do
    python3 convert.py --sweep 2>&1 | grep -v '^$' | sed 's/^/sweep: /'
    end=1; for p in "${WPIDS[@]}"; do kill -0 "$p" 2>/dev/null && end=0; done
    n=$(git -C "$ASSETS" ls-files --others --exclude-standard -- "$EV" | grep -c '\.webp$')
    if (( n >= BATCH || (end && n > 0) )); then commit_push "$n"; fi
    (( end )) && return
    for p in $(seq 1 60); do sleep 10; done
  done
}

python3 convert.py --sweep | sed 's/^/sweep: /'
sampler & SPID=$!
WPIDS=()
for k in $(seq 1 "$WORKERS"); do worker "$k" & WPIDS+=($!); sleep 2; done
committer & CPID=$!
{ echo $$; echo "sampler $SPID"; echo "committer $CPID"; k=1; for p in "${WPIDS[@]}"; do echo "worker$k $p"; k=$((k + 1)); done; } > "$RAW/launch-all.pid"
trap 'log "stopping (signal)"; kill "${WPIDS[@]}" "$CPID" "$SPID" 2>/dev/null; wait; rm -rf "$RAW"/claims/*; log stopped; exit 0' TERM INT
wait "${WPIDS[@]}"
log "workers done"
wait "$CPID"; kill "$SPID" 2>/dev/null
left=$(while read -r i; do isdone "$i" || echo; done < "$Q" | wc -l)
log "finished: $(( $(grep -c . "$Q") - left )) drawn, $left not drawn (see raw/fails/)"
