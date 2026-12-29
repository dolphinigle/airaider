#!/usr/bin/env bash
# One picture on the ChatGPT subscription through codex exec (after E-0670 draw-codex.sh). draw.sh <id> <WxH> [ref ...]: reads prompts/<id>.txt, writes raw/pics/<id>.png (skips if it exists)
set -uo pipefail
cd "$(dirname "$0")"; id=$1; size=$2; shift 2; here=$(pwd); mkdir -p raw/pics raw/logs
[[ -f raw/pics/$id.png ]] && exit 0
work=$(mktemp -d); trap 'rm -rf "$work"' EXIT   # an empty folder: inside the repo Codex follows AGENTS.md first (reads the records, pulls git) and only then draws
unset OPENAI_API_KEY CODEX_API_KEY OPENAI_BASE_URL CODEX_THREAD_ID
tr=""; [[ $id == envoy-* || $id == mark-* ]] && tr="Set transparent_background true. "
img=(); at="Use no reference image."
for ref in "$@"; do img+=(-i "$(realpath "$ref")"); done
(( $# == 1 )) && at="Pass the attached picture as the only referenced image."
(( $# > 1 )) && at="Pass all $# attached pictures as the referenced images, in the order attached."
brief="Use the built-in Codex image tool once on the ChatGPT subscription. Read \"$here/prompts/$id.txt\" and pass its whole text verbatim as the prompt. Picture size $size. $tr$at Locate the generated PNG from output_hint and copy its unmodified bytes to \"$here/raw/pics/$id.png\". Report the saved path or the exact provider error."
t0=$(date +%s)
timeout -k 30 900 codex exec -C "$work" -c project_doc_max_bytes=0 --ignore-user-config --ignore-rules --skip-git-repo-check --ephemeral --enable code_mode --enable image_generation -m gpt-6.2-sol \
  -c 'model_reasoning_effort="low"' -c 'forced_login_method="chatgpt"' -c 'model_provider="openai"' \
  -s danger-full-access "${img[@]}" -- "$brief" < /dev/null > "raw/logs/$id.out" 2> "raw/logs/$id.err"
echo "$id $(( $(date +%s) - t0 ))s $(python3 -c "from PIL import Image;print(Image.open('raw/pics/$id.png').size)" 2>/dev/null || { echo 'NO IMAGE'; tail -n 3 "raw/logs/$id.out" "raw/logs/$id.err"; })"
