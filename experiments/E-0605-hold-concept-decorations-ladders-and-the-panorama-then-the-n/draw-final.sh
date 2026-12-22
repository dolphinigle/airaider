#!/usr/bin/env bash
# E-0605 (copied from E-0603): one text-only picture on the ChatGPT subscription through codex exec (E-0600's call, no reference image).
# Usage: draw.sh <id>   reads prompts/<id>.txt, writes raw/pics/<id>.png (skips if it exists)
set -uo pipefail
cd "$(dirname "$0")"; id=$1; here=$(pwd); mkdir -p raw/pics/final raw/logs
[[ -f raw/pics/final/$id.png ]] && exit 0
unset OPENAI_API_KEY CODEX_API_KEY OPENAI_BASE_URL CODEX_THREAD_ID
brief="Use the built-in Codex image tool once on the ChatGPT subscription. Read \"$here/prompts/final/$id.txt\" and pass its whole text verbatim as the prompt. Wide landscape 16:9, 1920x1080 or the nearest size the tool allows. Set transparent_background false. Use no reference image. Locate the generated PNG from output_hint and copy its unmodified bytes to \"$here/raw/pics/final/$id.png\". Report the saved path or the exact provider error."
t0=$(date +%s)
timeout -k 30 900 codex exec --ignore-user-config --ignore-rules --skip-git-repo-check --ephemeral --enable code_mode --enable image_generation -m gpt-6.2-sol \
  -c 'model_reasoning_effort="low"' -c 'forced_login_method="chatgpt"' -c 'model_provider="openai"' \
  -s danger-full-access -- "$brief" < /dev/null > "raw/logs/$id.out" 2> "raw/logs/$id.err"
echo "$id $(( $(date +%s) - t0 ))s $(stat -c %s "raw/pics/final/$id.png" 2>/dev/null || { echo 'NO IMAGE'; tail -3 "raw/logs/$id.out" "raw/logs/$id.err"; })"
