#!/usr/bin/env bash
# E-0560: one sheet on the subscription's Codex image tool, as E-0462 draw-sub.sh: template then splash as referenced images, opaque. ./draw-sheet.sh <dir with sheet-prompt.txt, template.png, splash.png>
set -uo pipefail
work=$(realpath "$1"); [[ -f "$work/sheet.png" ]] && exit 0
unset OPENAI_API_KEY CODEX_API_KEY OPENAI_BASE_URL CODEX_THREAD_ID
brief="Use the built-in Codex image tool once on the ChatGPT subscription. Read \"$work/sheet-prompt.txt\" and pass its whole text verbatim as the prompt. Set transparent_background false. Pass the attached template and splash in that order as absolute referenced_image_paths: \"$work/template.png\" then \"$work/splash.png\". Locate the generated PNG from output_hint and copy its unmodified bytes to \"$work/sheet.png\". Report the saved path and the image's pixel size, or the exact provider error."
t0=$(date +%s)
cd "$work" && timeout -k 30 900 codex exec --ignore-user-config --ignore-rules --skip-git-repo-check --ephemeral --enable code_mode --enable image_generation -m gpt-6.2-sol \
  -c 'model_reasoning_effort="low"' -c 'forced_login_method="chatgpt"' -c 'model_provider="openai"' \
  -s danger-full-access --image "$work/template.png" --image "$work/splash.png" -- "$brief" < /dev/null > worker.txt 2> worker.log
echo "$(basename $work) $(( $(date +%s) - t0 ))s $(stat -c %s sheet.png 2>/dev/null || { echo 'NO IMAGE'; tail -2 worker.txt; })"
