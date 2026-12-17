#!/usr/bin/env bash
# E-0562 round 2 (from E-0559): one Codex draw call, nothing attached. Usage: draw.sh ID-TELLING
set -uo pipefail
cd "$(dirname "$0")"; id=$1; here=$(pwd)
[[ -f raw/pics2/$id.png ]] && exit 0
unset OPENAI_API_KEY CODEX_API_KEY OPENAI_BASE_URL CODEX_THREAD_ID
at="Pass no referenced images."; img=()
brief="Use the built-in Codex image tool once on the ChatGPT subscription. Read \"$here/prompts2/$id.txt\" and pass its whole text verbatim as the prompt. Set transparent_background false. $at Locate the generated PNG from output_hint and copy its unmodified bytes to \"$here/raw/pics2/$id.png\". Report the saved path or the exact provider error."
t0=$(date +%s)
timeout -k 30 900 codex exec --ignore-user-config --ignore-rules --skip-git-repo-check --ephemeral --enable code_mode --enable image_generation -m gpt-6.2-sol \
  -c 'model_reasoning_effort="low"' -c 'forced_login_method="chatgpt"' -c 'model_provider="openai"' \
  -s danger-full-access "${img[@]}" -- "$brief" < /dev/null > "raw/pics2/$id-worker.txt" 2> "raw/pics2/$id-worker.log"
echo "$id $(( $(date +%s) - t0 ))s $(stat -c %s "raw/pics2/$id.png" 2>/dev/null || { echo 'NO IMAGE'; tail -2 "raw/pics2/$id-worker.txt"; })"
