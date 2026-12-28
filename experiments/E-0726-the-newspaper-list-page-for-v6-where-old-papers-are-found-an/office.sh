#!/usr/bin/env bash
# One office for the old papers, by Codex as the concept artist. office.sh <n> "<the office in one line>" -> raw/pics/office-<n>.png. On the ChatGPT subscription.
set -uo pipefail
cd "$(dirname "$0")"; here=$(pwd); n=$1; unset OPENAI_API_KEY CODEX_API_KEY OPENAI_BASE_URL CODEX_THREAD_ID; t0=$(date +%s)
python3 - "$n" "$2" <<'P'
import sys;open(f'raw/logs/office-{sys.argv[1]}.md','w').write(open('prompts/office-brief.md').read().replace('__OFFICE__',sys.argv[2]))
P
timeout -k 30 1500 codex exec --ignore-user-config --ignore-rules --skip-git-repo-check --ephemeral --enable code_mode --enable image_generation -m gpt-6.2-sol \
  -c 'model_reasoning_effort="medium"' -c 'forced_login_method="chatgpt"' -c 'model_provider="openai"' -s danger-full-access -i raw/pics/old-papers-2.png -i raw/pics/ref-week.png -i raw/pics/ref-year.png -- \
"Read \"$here/raw/logs/office-$n.md\" and do the job. The attached pictures are, in order: old-papers-2.png, ref-week.png, ref-year.png. Use only the built-in Codex image tool on the ChatGPT subscription. Copy the finished picture's unmodified bytes to \"$here/raw/pics/office-$n.png\". Write or change nothing else." < /dev/null > raw/logs/office-$n.out 2> raw/logs/office-$n.err
echo "office-$n $(( $(date +%s) - t0 ))s"; ls -la raw/pics/office-$n.png; tail -n 4 raw/logs/office-$n.out
