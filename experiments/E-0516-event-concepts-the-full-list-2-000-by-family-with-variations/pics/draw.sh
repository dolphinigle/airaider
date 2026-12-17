#!/usr/bin/env bash
# E-0517: draw one prompt on the ChatGPT subscription through Codex's built-in image tool (E-0450 draw-pair.sh's call), no picture
# attached (D-1103 point 1650). Usage: draw.sh ID  → raw/ID.png, raw/ID-worker.{txt,log}, raw/ID.secs
set -uo pipefail
cd "$(dirname "$0")"; id=$1; here=$(pwd)
unset OPENAI_API_KEY CODEX_API_KEY OPENAI_BASE_URL CODEX_THREAD_ID
brief="Use the built-in Codex image tool once on the ChatGPT subscription. Read \"$here/${PROMPTS:-prompts}/$id.txt\" and pass its whole text verbatim as the prompt. Set transparent_background false. Pass no referenced images. Locate the generated PNG from output_hint and copy its unmodified bytes to \"$here/raw/$id.png\". Report the saved path or the exact provider error."
t0=$(date +%s)
codex exec --ignore-user-config --ignore-rules --skip-git-repo-check --ephemeral --enable code_mode --enable image_generation -m gpt-6.2-sol \
  -c 'model_reasoning_effort="low"' -c 'forced_login_method="chatgpt"' -c 'model_provider="openai"' \
  -s danger-full-access -- "$brief" < /dev/null > "raw/$id-worker.txt" 2> "raw/$id-worker.log"
echo $(( $(date +%s) - t0 )) > "raw/$id.secs"
ls -la "raw/$id.png" 2>/dev/null || { echo "$id: no image"; tail -3 "raw/$id-worker.log"; }
