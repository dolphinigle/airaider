#!/usr/bin/env bash
# Codex as the concept artist, on the ChatGPT subscription: concepts.sh a|b reads prompts/<set>-brief.md and draws raw/pics/<set>-1..5.png, one paper a star, and raw/pics/<set>.md.
set -uo pipefail
cd "$(dirname "$0")"; here=$(pwd); s=$1; unset OPENAI_API_KEY CODEX_API_KEY OPENAI_BASE_URL CODEX_THREAD_ID; t0=$(date +%s)
refs=(week button year4 year5 star1 star2 star3 star4 star5); img=(); for r in "${refs[@]}"; do img+=(-i "raw/ref/$r.png"); done
timeout -k 30 2700 codex exec --ignore-user-config --ignore-rules --skip-git-repo-check --ephemeral --enable code_mode --enable image_generation -m gpt-6.2-sol \
  -c 'model_reasoning_effort="medium"' -c 'forced_login_method="chatgpt"' -c 'model_provider="openai"' -s danger-full-access "${img[@]}" -- \
"Read \"$here/prompts/$s-brief.md\" and do the job. The attached pictures are, in order: ${refs[*]}. Use only the built-in Codex image tool on the ChatGPT subscription. For each paper pass as references the week paper, the button and that star's own event picture, and for 4 and 5 stars the year picture too; from the second paper on, also pass the paper you drew before, so that the set stays one newspaper. Copy each finished picture's unmodified bytes to \"$here/raw/pics/$s-1.png\" to \"$s-5.png\" (the number is the stars) as soon as it is ready. Look at each: if a word of the story is misspelled, the event's picture is a different scene, or the step from the one before is not plain, draw that one once more. Write \"$here/raw/pics/$s.md\": one plain sentence a star saying what changes. Write or change nothing else." < /dev/null > raw/logs/$s.out 2> raw/logs/$s.err
echo "$s $(( $(date +%s) - t0 ))s"; ls -la raw/pics/$s*; tail -n 5 raw/logs/$s.out
