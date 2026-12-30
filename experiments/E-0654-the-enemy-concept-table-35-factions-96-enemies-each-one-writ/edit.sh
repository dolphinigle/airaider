#!/usr/bin/env bash
# One pose of a finished enemy sheet mended by an edit on the Codex subscription: edit.sh <enemy id>; reads edits/<id>.txt, attaches the final sheet, writes enemy2-rest/tries/edit-<id>.png
set -uo pipefail
cd "$(dirname "$0")"; id=$1; T=edits/$id.txt; O=/mnt/work/airaider/airaider-splash/pages/enemy2-rest/tries/edit-$id.png; S=/mnt/work/airaider/airaider-enemies-v6/sheet/$id.png; [[ -f $O ]] && exit 0
node ../../tools/art-gate.mjs . "$id" 2>&1 || exit 1
unset OPENAI_API_KEY CODEX_API_KEY OPENAI_BASE_URL CODEX_THREAD_ID; t0=$(date +%s)
brief="Use the built-in Codex image tool once on the ChatGPT subscription. Read \"$PWD/$T\" and pass its whole text verbatim as the prompt. 1280x1008 (80:63) or the nearest size the tool allows. Set transparent_background false. Pass the attached picture as the only referenced image. Locate the generated PNG from output_hint and copy its unmodified bytes to \"$O\". Report the saved path or the exact provider error."
timeout -k 30 900 codex exec --ignore-user-config --ignore-rules --skip-git-repo-check --ephemeral --enable code_mode --enable image_generation -m gpt-6.2-sol -c 'model_reasoning_effort="low"' -c 'forced_login_method="chatgpt"' -c 'model_provider="openai"' -C "$(mktemp -d)" -s danger-full-access -i "$S" -- "$brief" < /dev/null > /tmp/edit-$$.out 2>&1
echo "$id $(( $(date +%s) - t0 ))s $(stat -c %s "$O" 2>/dev/null || { echo 'NO IMAGE'; tail -4 /tmp/edit-$$.out; })"; rm -f /tmp/edit-$$.out
