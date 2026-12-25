#!/usr/bin/env bash
# One picture on the ChatGPT subscription through codex exec (E-0651 draw.sh's call): sub.sh <id> <reference.png>, run by bulk.py
# E-0664 prompts/<id>.txt -> raw/pics/tall/<id>.png (skips a drawn one); the tool returns about 1672x941
set -uo pipefail
cd "$(dirname "$0")"/../E-0664-*; id=$1; here=$(pwd); mkdir -p raw/logs raw/pics/tall
[[ -f raw/pics/tall/$id.png ]] && { echo "$id is drawn"; exit 0; }
unset OPENAI_API_KEY CODEX_API_KEY OPENAI_BASE_URL CODEX_THREAD_ID
work=$(mktemp -d); brief="Use the built-in Codex image tool once on the ChatGPT subscription. Read \"$here/prompts/$id.txt\" and pass its whole text verbatim as the prompt. Wide landscape 16:9, 1920x1080 or the nearest size the tool allows. Set transparent_background false. Pass the attached picture as the only referenced image. Locate the generated PNG from output_hint and copy its unmodified bytes to \"$here/raw/pics/tall/$id.png\". Report the saved path or the exact provider error."
t0=$(date +%s)
timeout -k 30 900 codex exec --ignore-user-config --ignore-rules --skip-git-repo-check --ephemeral --enable code_mode --enable image_generation -m gpt-6.2-sol \
  -c 'model_reasoning_effort="low"' -c 'forced_login_method="chatgpt"' -c 'model_provider="openai"' \
  -C "$work" -s danger-full-access -i "$here/$2" -- "$brief" < /dev/null > "raw/logs/$id.out" 2> "raw/logs/$id.err"
[[ -f raw/pics/tall/$id.png ]] || { echo "$id NO IMAGE"; tail -3 "raw/logs/$id.out" "raw/logs/$id.err"; exit 1; }
echo "$id $(( $(date +%s) - t0 ))s"
