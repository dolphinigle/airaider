#!/usr/bin/env bash
# E-0600: one picture on the ChatGPT subscription through codex exec (E-0568's call). Usage: draw.sh <id> <reference png> [size words]
set -uo pipefail
cd "$(dirname "$0")"; id=$1; here=$(pwd); ref="$here/$2"; size=${3:-"Wide landscape 16:9, 1536x864 or larger."}
[[ -f raw/$id.png ]] && exit 0
unset OPENAI_API_KEY CODEX_API_KEY OPENAI_BASE_URL CODEX_THREAD_ID
brief="Use the built-in Codex image tool once on the ChatGPT subscription. Read \"$here/prompts/$id.txt\" and pass its whole text verbatim as the prompt. $size Set transparent_background false. Pass the attached picture as the only referenced image. Locate the generated PNG from output_hint and copy its unmodified bytes to \"$here/raw/$id.png\". Report the saved path or the exact provider error."
t0=$(date +%s); log=$(mktemp -d)
timeout -k 30 900 codex exec --ignore-user-config --ignore-rules --skip-git-repo-check --ephemeral --enable code_mode --enable image_generation -m gpt-6.2-sol \
  -c 'model_reasoning_effort="low"' -c 'forced_login_method="chatgpt"' -c 'model_provider="openai"' \
  -s danger-full-access -i "$ref" -- "$brief" < /dev/null > "$log/out.txt" 2> "$log/err.txt"
echo "$id $(( $(date +%s) - t0 ))s $(stat -c %s "raw/$id.png" 2>/dev/null || { echo 'NO IMAGE'; tail -3 "$log/out.txt" "$log/err.txt"; })"
