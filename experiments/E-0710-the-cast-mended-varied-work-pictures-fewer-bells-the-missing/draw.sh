#!/usr/bin/env bash
# E-0707 (from E-0705): one picture on the ChatGPT subscription through codex exec.
# Usage: draw.sh <id> [ref.png ...]   reads prompts/<id>.txt, writes raw/pics/<id>.png (skips if it exists); refs = the attached pictures, in order
set -uo pipefail
cd "$(dirname "$0")"; id=$1; shift; here=$(pwd); mkdir -p "raw/pics/$(dirname "$id")" "raw/logs/$(dirname "$id")"
[[ -f raw/pics/$id.png ]] && exit 0
[[ -z ${FORCE:-} && -f /mnt/work/airaider/airaider-splash-v6/pics/${id/\~//}.webp ]] && { echo "$id is in the final set (WebP) already; FORCE=1 draws it anyway"; exit 0; }
node ../../tools/art-gate.mjs . "$id" 2>&1 || exit 1   # no full draw without the full art concept table (docs/design/tables.md)
unset OPENAI_API_KEY CODEX_API_KEY OPENAI_BASE_URL CODEX_THREAD_ID
img=(); at="Use no reference image."
for ref in "$@"; do img+=(-i "$here/$ref"); done
(( $# == 1 )) && at="Pass the attached picture as the only referenced image."
(( $# > 1 )) && at="Pass all $# attached pictures as the referenced images, in the order attached."
case $id in sheet-*) shape="1280x1008 (80:63) or the nearest size the tool allows.";; *-r[0-9]*|*-w[0-9]*) shape="Wide landscape 16:9, 1920x1080 or the nearest size the tool allows.";; *) shape="Square, 1024x1024 or the nearest square size the tool allows.";; esac; grep -qi "transparent" "prompts/$id.txt" && shape="$shape Set transparent_background true." || shape="$shape Set transparent_background false."
work=$(mktemp -d); brief="Use the built-in Codex image tool once on the ChatGPT subscription. Read \"$here/prompts/$id.txt\" and pass its whole text verbatim as the prompt. $shape $at Locate the generated PNG from output_hint and copy its unmodified bytes to \"$here/raw/pics/$id.png\". Report the saved path or the exact provider error."
t0=$(date +%s)
timeout -k 30 900 codex exec --ignore-user-config --ignore-rules --skip-git-repo-check --ephemeral --enable code_mode --enable image_generation -m gpt-6.2-sol \
  -c 'model_reasoning_effort="low"' -c 'forced_login_method="chatgpt"' -c 'model_provider="openai"' \
  -C "$work" -s danger-full-access "${img[@]}" -- "$brief" < /dev/null > "raw/logs/$id.out" 2> "raw/logs/$id.err"
echo "$id $(( $(date +%s) - t0 ))s $(stat -c %s "raw/pics/$id.png" 2>/dev/null || { echo 'NO IMAGE'; tail -3 "raw/logs/$id.out" "raw/logs/$id.err"; })"
