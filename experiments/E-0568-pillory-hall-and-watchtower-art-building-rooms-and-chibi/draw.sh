#!/usr/bin/env bash
# E-0553 draw.sh: one picture on the Codex subscription. Usage: draw.sh ID
set -uo pipefail
cd "$(dirname "$0")"; id=$1; here=$(pwd)
mkdir -p raw; [[ -f raw/$id.png ]] && exit 0
unset OPENAI_API_KEY CODEX_API_KEY OPENAI_BASE_URL CODEX_THREAD_ID
at="Pass no referenced images."; img=()
# a chibi sheet takes its above-ground room sheet as the reference, as E-0476 did
if [[ $id == chibi-* ]]; then ref="$here/raw/room-${id#chibi-}-above.png"; [[ -f $ref ]] || { echo "$id: no $ref"; exit 1; }; img=(-i "$ref"); at="Pass the attached picture as the only referenced image."; fi
if [[ $id == tier-* ]]; then s=${id#tier-}; s=${s%-*}; [[ $s == watchtower-above ]] && s=watchtower-below; ref="$here/raw/room-$s.png"; img=(-i "$ref"); at="Pass the attached picture as the only referenced image."; fi # the Watchtower's above sheet came out 3:1
brief="Use the built-in Codex image tool once on the ChatGPT subscription. Read \"$here/prompts/$id.txt\" and pass its whole text verbatim as the prompt. Set transparent_background false. $at Locate the generated PNG from output_hint and copy its unmodified bytes to \"$here/raw/$id.png\". Report the saved path or the exact provider error."
t0=$(date +%s)
timeout -k 30 900 codex exec --ignore-user-config --ignore-rules --skip-git-repo-check --ephemeral --enable code_mode --enable image_generation -m gpt-6.2-sol \
  -c 'model_reasoning_effort="low"' -c 'forced_login_method="chatgpt"' -c 'model_provider="openai"' \
  -s danger-full-access "${img[@]}" -- "$brief" < /dev/null > "raw/$id-worker.txt" 2> "raw/$id-worker.log"
echo "$id $(( $(date +%s) - t0 ))s $(stat -c %s "raw/$id.png" 2>/dev/null || { echo 'NO IMAGE'; tail -2 "raw/$id-worker.txt"; })"
