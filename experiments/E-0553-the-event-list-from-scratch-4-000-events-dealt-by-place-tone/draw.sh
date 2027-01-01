#!/usr/bin/env bash
# E-0553: E-0551's draw call, nothing attached. Usage: draw.sh ID-TELLING
set -uo pipefail
cd "$(dirname "$0")"; id=$1; here=$(pwd); P=${P:-$here/prompts} O=${O:-$here/raw/pics}  # draw_run.py gives its own folders
[[ -f $O/$id.png ]] && exit 0
unset OPENAI_API_KEY CODEX_API_KEY OPENAI_BASE_URL CODEX_THREAD_ID
at="Pass no referenced images."; img=()
brief="Use the built-in Codex image tool once on the ChatGPT subscription. Read \"$P/$id.txt\" and pass its whole text verbatim as the prompt. Set transparent_background false. $at Locate the generated PNG from output_hint and copy its unmodified bytes to \"$O/$id.png\". Report the saved path or the exact provider error."
t0=$(date +%s)
work=$(mktemp -d); trap 'rmdir "$work" 2>/dev/null' EXIT  # outside the repo: the worker read AGENTS.md there, searched the web and tried a git pull (2026-12-22)
for try in 1 2 3; do
timeout -k 30 900 codex exec --ignore-user-config --ignore-rules --skip-git-repo-check --ephemeral --enable code_mode --enable image_generation -m gpt-6.2-sol \
  -c 'model_reasoning_effort="low"' -c 'forced_login_method="chatgpt"' -c 'model_provider="openai"' \
  -C "$work" -s danger-full-access "${img[@]}" -- "$brief" < /dev/null > "$O/$id-worker.txt" 2> "$O/$id-worker.log"
[[ -f $O/$id.png ]] && break; grep -q "429\|rate_limit" "$O/$id-worker.txt" || break; sleep $((try * 5))  # a passing rate limit
done
# Codex keeps its own copy of every picture on the small home disk (214 GB by 2027-01-01): the one that is byte for byte ours goes
if [[ -s $O/$id.png ]]; then G=$HOME/.codex/generated_images; z=$(stat -c %s "$O/$id.png"); for d in $(ls "$G" | tail -80); do for f in "$G/$d"/*.png; do [[ -f $f && $(stat -c %s "$f") == "$z" ]] && cmp -s "$f" "$O/$id.png" && rm -f -- "$f" && rmdir -- "${G:?}/${d:?}" 2>/dev/null; done; done; fi
echo "$id $(( $(date +%s) - t0 ))s $(stat -c %s "$O/$id.png" 2>/dev/null || { echo 'NO IMAGE'; tail -2 "$O/$id-worker.txt"; })"
