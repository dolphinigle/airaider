#!/usr/bin/env bash
# draw.sh <land-season> <id>: one piece painted again on the ChatGPT subscription through codex exec; what is there is skipped
set -uo pipefail
cd "/mnt/work/airaider/airaider-data/panorama-all/$1" || exit 1; id=$2; here=$(pwd); [[ -f raw/pics/$id.png || -f raw/pics/$id.webp || ( -z ${TRIAL:-} && -f /mnt/work/airaider/airaider-data/panorama-all/STOP ) ]] && exit 0
[[ -f ask/$id.png ]] || python3 -c "import sys;from PIL import Image;Image.open(sys.argv[1]+'.webp').convert('RGB').save(sys.argv[1]+'.png')" "ask/$id" || exit 1
unset OPENAI_API_KEY CODEX_API_KEY OPENAI_BASE_URL CODEX_THREAD_ID
brief="Use the built-in Codex image tool once on the ChatGPT subscription. Read \"$here/prompts/$id.txt\" and pass its whole text verbatim as the prompt. The tool has no size argument: give it only the prompt and the referenced images. Pass the attached picture as the only referenced image. Locate the generated PNG from output_hint and copy its unmodified bytes to \"$here/raw/pics/$id.png\". Report the saved path or the exact provider error."
t0=$(date +%s)
timeout -k 30 600 codex exec --ignore-user-config --ignore-rules --skip-git-repo-check --ephemeral --enable code_mode --enable image_generation -m gpt-6.2-sol \
  -c 'model_reasoning_effort="low"' -c 'forced_login_method="chatgpt"' -c 'model_provider="openai"' \
  -s danger-full-access -i "$here/ask/$id.png" -- "$brief" < /dev/null > "raw/logs/$id.out" 2> "raw/logs/$id.err"
if [[ -f raw/pics/$id.png ]]; then echo "$1 $id $(( $(date +%s) - t0 ))s"; rm -f "raw/logs/$id.out" "raw/logs/$id.err"; else echo "$1 $id NO IMAGE $(tail -n 2 "raw/logs/$id.out" | tr '\n' ' ' | cut -c1-300)"; fi
# Codex keeps a second copy of every picture under the home folder: the one just saved goes
if [[ -s raw/pics/$id.png ]]; then G=$HOME/.codex/generated_images; z=$(stat -c %s "raw/pics/$id.png"); for d in $(ls -t "$G" | head -60); do for f in "$G/$d"/*.png; do [[ -f $f && $(stat -c %s "$f") == "$z" ]] && cmp -s "$f" "raw/pics/$id.png" && rm -f -- "$f" && rmdir -- "${G:?}/${d:?}" 2>/dev/null; done; done; fi
exit 0
