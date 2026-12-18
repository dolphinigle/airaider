#!/usr/bin/env bash
# E-0559: E-0553 draw call, nothing attached. Usage: draw.sh ID-TELLING
set -uo pipefail
cd "$(dirname "$0")"; id=$1; here=$(pwd)
[[ -f raw/pics/$id.png ]] && exit 0
unset OPENAI_API_KEY CODEX_API_KEY OPENAI_BASE_URL CODEX_THREAD_ID
at="Pass no referenced images."; img=()
# Point 1787. Respect the original mode when replaying prepared prompts.
transparent=false
if grep -Eq 'Only the background behind the four portraits is transparent|Transparent space surrounds and separates the four portraits' "$here/prompts/$id.txt"; then transparent=true; fi
brief="Use the built-in Codex image tool once on the ChatGPT subscription. Read \"$here/prompts/$id.txt\" and pass its whole text verbatim as the prompt. Set transparent_background $transparent. $at Locate the generated PNG from output_hint and copy its unmodified bytes to \"$here/raw/pics/$id.png\". Report the saved path or the exact provider error."
t0=$(date +%s)
timeout -k 30 900 codex exec --ignore-user-config --ignore-rules --skip-git-repo-check --ephemeral --enable code_mode --enable image_generation -m gpt-6.2-sol \
  -c 'model_reasoning_effort="low"' -c 'forced_login_method="chatgpt"' -c 'model_provider="openai"' \
  -s danger-full-access "${img[@]}" -- "$brief" < /dev/null > "raw/pics/$id-worker.txt" 2> "raw/pics/$id-worker.log"
echo "$id $(( $(date +%s) - t0 ))s $(stat -c %s "raw/pics/$id.png" 2>/dev/null || { echo 'NO IMAGE'; tail -2 "raw/pics/$id-worker.txt"; })"
