#!/usr/bin/env bash
# E-0551: E-0516 pics/draw.sh's call; arms A and B attach the style room, C and D attach nothing. Usage: draw.sh ID
set -uo pipefail
cd "$(dirname "$0")"; id=$1; here=$(pwd); ref=$(realpath ../E-0517-codex-subscription-images-for-10-event-concepts-quality-agai/raw/style-ref.png)
[[ -f raw/$id.png ]] && exit 0
unset OPENAI_API_KEY CODEX_API_KEY OPENAI_BASE_URL CODEX_THREAD_ID
case $id in *-A|*-B) at="Pass the attached picture \"$ref\" as the one absolute referenced_image_paths entry."; img=(--image "$ref");; *) at="Pass no referenced images."; img=();; esac
brief="Use the built-in Codex image tool once on the ChatGPT subscription. Read \"$here/prompts/$id.txt\" and pass its whole text verbatim as the prompt. Set transparent_background false. $at Locate the generated PNG from output_hint and copy its unmodified bytes to \"$here/raw/$id.png\". Report the saved path or the exact provider error."
t0=$(date +%s)
timeout -k 30 900 codex exec --ignore-user-config --ignore-rules --skip-git-repo-check --ephemeral --enable code_mode --enable image_generation -m gpt-6.2-sol \
  -c 'model_reasoning_effort="low"' -c 'forced_login_method="chatgpt"' -c 'model_provider="openai"' \
  -s danger-full-access "${img[@]}" -- "$brief" < /dev/null > "raw/$id-worker.txt" 2> "raw/$id-worker.log"
echo "$id $(( $(date +%s) - t0 ))s $(stat -c %s "raw/$id.png" 2>/dev/null || { echo 'NO IMAGE'; tail -2 "raw/$id-worker.txt"; })"
