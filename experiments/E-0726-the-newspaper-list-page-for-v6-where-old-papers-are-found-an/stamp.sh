#!/usr/bin/env bash
# One look of the stamp on both papers, by Codex as the concept artist. stamp.sh <n> "<the look>" -> raw/pics/stamp-<n>-two.png, stamp-<n>-alone.png. On the ChatGPT subscription.
set -uo pipefail
cd "$(dirname "$0")"; here=$(pwd); n=$1; unset OPENAI_API_KEY CODEX_API_KEY OPENAI_BASE_URL CODEX_THREAD_ID; t0=$(date +%s)
python3 - "$n" "$2" <<'P'
import sys;open(f'raw/logs/stamp-{sys.argv[1]}.md','w').write(open('prompts/stamps-brief.md').read().replace('__LOOK__',sys.argv[2]))
P
timeout -k 30 1500 codex exec --ignore-user-config --ignore-rules --skip-git-repo-check --ephemeral --enable code_mode --enable image_generation -m gpt-6.2-sol \
  -c 'model_reasoning_effort="medium"' -c 'forced_login_method="chatgpt"' -c 'model_provider="openai"' -s danger-full-access -i raw/pics/two-musts-2.png -i raw/pics/ref-alone.jpg -- \
"Read \"$here/raw/logs/stamp-$n.md\" and do the job. The attached pictures are, in order: two-musts-2.png, ref-alone.jpg. Use only the built-in Codex image tool on the ChatGPT subscription. Copy each finished picture's unmodified bytes to \"$here/raw/pics/stamp-$n-two.png\" and \"$here/raw/pics/stamp-$n-alone.png\". Write or change nothing else." < /dev/null > raw/logs/stamp-$n.out 2> raw/logs/stamp-$n.err
echo "stamp-$n $(( $(date +%s) - t0 ))s"; ls raw/pics | grep "stamp-$n"; tail -n 3 raw/logs/stamp-$n.out
