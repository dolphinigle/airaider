#!/usr/bin/env bash
# Codex as the concept artist (point 3483): it reads prompts/notices-brief.md, thinks up four ideas and draws them -> raw/pics/notices-1..4.png and raw/pics/notices.md. On the ChatGPT subscription.
set -uo pipefail
cd "$(dirname "$0")"; here=$(pwd); unset OPENAI_API_KEY CODEX_API_KEY OPENAI_BASE_URL CODEX_THREAD_ID; mkdir -p raw/logs; t0=$(date +%s)
timeout -k 30 1800 codex exec --ignore-user-config --ignore-rules --skip-git-repo-check --ephemeral --enable code_mode --enable image_generation -m gpt-6.2-sol \
  -c 'model_reasoning_effort="medium"' -c 'forced_login_method="chatgpt"' -c 'model_provider="openai"' -s danger-full-access -i raw/pics/ref-page.png -i raw/pics/ref-cast.png -- \
"Read \"$here/prompts/notices-brief.md\" and do the job. The two attached pictures are ref-page.png and ref-cast.png. Use only the built-in Codex image tool on the ChatGPT subscription. Copy each finished picture's unmodified bytes to \"$here/raw/pics/notices-1.png\" to \"notices-4.png\" as soon as it is ready, and write \"$here/raw/pics/notices.md\": for each picture a short name and one plain sentence saying the idea. Write or change nothing else." < /dev/null > raw/logs/notices.out 2> raw/logs/notices.err
echo "$(( $(date +%s) - t0 ))s"; ls -la raw/pics/notices*; tail -n 5 raw/logs/notices.out
