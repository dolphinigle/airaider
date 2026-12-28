#!/usr/bin/env bash
# Codex as the concept artist: it reads prompts/<job>-brief.md, thinks up its ideas and draws them -> raw/pics/<job>-1..4.png and raw/pics/<job>.md. concepts.sh <job> <ref...>. On the ChatGPT subscription.
set -uo pipefail
cd "$(dirname "$0")"; here=$(pwd); job=$1; shift; unset OPENAI_API_KEY CODEX_API_KEY OPENAI_BASE_URL CODEX_THREAD_ID; mkdir -p raw/logs raw/pics; t0=$(date +%s)
img=(); for r in "$@"; do img+=(-i "raw/pics/$r.png"); done
timeout -k 30 1800 codex exec --ignore-user-config --ignore-rules --skip-git-repo-check --ephemeral --enable code_mode --enable image_generation -m gpt-6.2-sol \
  -c 'model_reasoning_effort="medium"' -c 'forced_login_method="chatgpt"' -c 'model_provider="openai"' -s danger-full-access "${img[@]}" -- \
"Read \"$here/prompts/$job-brief.md\" and do the job. The attached pictures are, in order: $*. Use only the built-in Codex image tool on the ChatGPT subscription. Copy each finished picture's unmodified bytes to \"$here/raw/pics/$job-1.png\" to \"$job-4.png\" as soon as it is ready, and write \"$here/raw/pics/$job.md\": for each picture a short name and one plain sentence saying the idea. Write or change nothing else." < /dev/null > raw/logs/$job.out 2> raw/logs/$job.err
echo "$(( $(date +%s) - t0 ))s"; ls -la raw/pics/$job*; tail -n 5 raw/logs/$job.out
