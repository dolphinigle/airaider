#!/usr/bin/env bash
# What stands at the left while the year runs, by Codex as the concept artist. corner.sh <n> "<the idea, or the freedom>" -> raw/pics/corner-<n>.png, corner-<n>.md. On the ChatGPT subscription.
set -uo pipefail
cd "$(dirname "$0")"; here=$(pwd); n=$1; unset OPENAI_API_KEY CODEX_API_KEY OPENAI_BASE_URL CODEX_THREAD_ID; t0=$(date +%s)
python3 - "$n" "$2" <<'P'
import sys;open(f'raw/logs/corner-{sys.argv[1]}.md','w').write(open('prompts/corner-brief.md').read().replace('__IDEA__',sys.argv[2]))
P
timeout -k 30 1500 codex exec --ignore-user-config --ignore-rules --skip-git-repo-check --ephemeral --enable code_mode --enable image_generation -m gpt-6.2-sol \
  -c 'model_reasoning_effort="medium"' -c 'forced_login_method="chatgpt"' -c 'model_provider="openai"' -s danger-full-access -i raw/pics/cellar-full-stars.png -i raw/pics/cellar-part-stars.png -- \
"Read \"$here/raw/logs/corner-$n.md\" and do the job. The attached pictures are, in order: cellar-full-stars.png, cellar-part-stars.png. Use only the built-in Codex image tool on the ChatGPT subscription. Copy the finished picture's unmodified bytes to \"$here/raw/pics/corner-$n.png\" and write \"$here/raw/pics/corner-$n.md\": a short name and one plain sentence saying the idea. Write or change nothing else." < /dev/null > raw/logs/corner-$n.out 2> raw/logs/corner-$n.err
echo "corner-$n $(( $(date +%s) - t0 ))s"; cat raw/pics/corner-$n.md
