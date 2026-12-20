#!/usr/bin/env bash
# E-0605 tiered walkways: edit one accepted final (attached as the reference) by prompts/tiered/<id>.txt. Usage: draw-tiered.sh <id>
# writes raw/pics/tiered/<id>.png (skips if it exists); the merc finals are in raw/pics/final-v1, thrall and mixed in raw/pics/final
set -uo pipefail
cd "$(dirname "$0")"; id=$1; here=$(pwd); mkdir -p raw/pics/tiered raw/logs
[[ -f raw/pics/tiered/$id.png ]] && exit 0
c=${id:0:1}; [[ $c == M ]] && src=final-v1 || src=final; ref="$here/raw/pics/$src/$id.png"
unset OPENAI_API_KEY CODEX_API_KEY OPENAI_BASE_URL CODEX_THREAD_ID
brief="Use the built-in Codex image tool once on the ChatGPT subscription. Read \"$here/prompts/tiered/$id.txt\" and pass its whole text verbatim as the prompt. Wide landscape 16:9, 1920x1080 or the nearest size the tool allows. Set transparent_background false. Pass the attached picture as the only referenced image. Locate the generated PNG from output_hint and copy its unmodified bytes to \"$here/raw/pics/tiered/$id.png\". Report the saved path or the exact provider error."
t0=$(date +%s)
timeout -k 30 900 codex exec --ignore-user-config --ignore-rules --skip-git-repo-check --ephemeral --enable code_mode --enable image_generation -m gpt-6.2-sol \
  -c 'model_reasoning_effort="low"' -c 'forced_login_method="chatgpt"' -c 'model_provider="openai"' \
  -s danger-full-access -i "$ref" -- "$brief" < /dev/null > "raw/logs/tiered-$id.out" 2> "raw/logs/tiered-$id.err"
echo "$id $(( $(date +%s) - t0 ))s $(stat -c %s "raw/pics/tiered/$id.png" 2>/dev/null || { echo 'NO IMAGE'; tail -3 "raw/logs/tiered-$id.out" "raw/logs/tiered-$id.err"; })"
