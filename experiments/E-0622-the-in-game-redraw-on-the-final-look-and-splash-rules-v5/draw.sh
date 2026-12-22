#!/usr/bin/env bash
# E-0622 (from E-0564 pilot-draw.sh): one Codex draw call on the subscription, nothing attached. Usage: draw.sh LOOK-ID
set -uo pipefail
cd "$(dirname "$0")"; id=$1; here=$(pwd)
P=${P:-pilot/prompts}; O=${O:-pilot}; mkdir -p raw/$O
[[ -f raw/$O/$id.png ]] && exit 0
unset OPENAI_API_KEY CODEX_API_KEY OPENAI_BASE_URL CODEX_THREAD_ID
# Point 1787. Respect the original mode when replaying prepared prompts.
transparent=false
if grep -Eq 'In the right column, transparent canvas|Background: Transparent canvas|Only the background behind the four portraits is transparent|Transparent space surrounds and separates the four portraits' "$here/$P/$id.txt"; then transparent=true; fi
brief="Use the built-in Codex image tool once on the ChatGPT subscription. Read \"$here/$P/$id.txt\" and pass its whole text verbatim as the prompt. Set transparent_background $transparent. Pass no referenced images. Locate the generated PNG from output_hint and copy its unmodified bytes to \"$here/raw/$O/$id.png\". Report the saved path or the exact provider error."
t0=$(date +%s)
# From an empty folder: started inside the repo, the worker reads AGENTS.md and does its session start, `git pull --rebase` in the shared folder included (4 of 6 calls; it failed only because the tree was dirty).
cd "$(mktemp -d)"
timeout -k 30 900 codex exec --ignore-user-config --ignore-rules --skip-git-repo-check --ephemeral --enable code_mode --enable image_generation -m gpt-6.2-sol \
  -c 'model_reasoning_effort="low"' -c 'forced_login_method="chatgpt"' -c 'model_provider="openai"' \
  -s danger-full-access -- "$brief" < /dev/null > "$here/raw/$O/$id-worker.txt" 2> "$here/raw/$O/$id-worker.log"
echo "$id $(( $(date +%s) - t0 ))s $(stat -c %s "$here/raw/$O/$id.png" 2>/dev/null || { echo 'NO IMAGE'; tail -2 "$here/raw/$O/$id-worker.txt"; })"
