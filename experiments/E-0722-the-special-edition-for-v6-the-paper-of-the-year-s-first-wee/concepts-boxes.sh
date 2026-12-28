#!/usr/bin/env bash
# Codex as the concept artist, second job (point 3487): the bordered boxes made beautiful -> raw/pics/boxes-1..4.png, boxes.md
set -uo pipefail
cd "$(dirname "$0")"; here=$(pwd); unset OPENAI_API_KEY CODEX_API_KEY OPENAI_BASE_URL CODEX_THREAD_ID; mkdir -p raw/logs; t0=$(date +%s)
timeout -k 30 1800 codex exec --ignore-user-config --ignore-rules --skip-git-repo-check --ephemeral --enable code_mode --enable image_generation -m gpt-6.2-sol \
  -c 'model_reasoning_effort="medium"' -c 'forced_login_method="chatgpt"' -c 'model_provider="openai"' -s danger-full-access -i raw/pics/ref-boxes.png -i raw/pics/ref-cast.png -i raw/pics/ref-woodcut.png -- \
"Read \"$here/prompts/boxes-brief.md\" and do the job. The three attached pictures are ref-boxes.png, ref-cast.png and ref-woodcut.png. Use only the built-in Codex image tool on the ChatGPT subscription. Copy each finished picture's unmodified bytes to \"$here/raw/pics/boxes-1.png\" to \"boxes-4.png\" as soon as it is ready, and write \"$here/raw/pics/boxes.md\": for each picture a short name and one plain sentence saying the idea. Write or change nothing else." < /dev/null > raw/logs/boxes.out 2> raw/logs/boxes.err
echo "$(( $(date +%s) - t0 ))s"; ls -la raw/pics/boxes*; tail -n 5 raw/logs/boxes.out
