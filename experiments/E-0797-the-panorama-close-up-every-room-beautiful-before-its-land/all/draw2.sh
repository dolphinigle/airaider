#!/usr/bin/env bash
# draw2.sh <folder> <id> <second picture>: like draw.sh, with a second attached picture (ask/<second>.png), for a ground that lies like one land's and looks like another's
cd "/mnt/work/airaider/airaider-data/panorama-all/$1" || exit 1; id=$2; here=$(pwd); [[ -f raw/pics/$id.png ]] && exit 0
unset OPENAI_API_KEY CODEX_API_KEY OPENAI_BASE_URL CODEX_THREAD_ID
brief="Use the built-in Codex image tool once on the ChatGPT subscription. Read \"$here/prompts/$id.txt\" and pass its whole text verbatim as the prompt. The tool has no size argument: give it only the prompt and the referenced images. Pass the two attached pictures as the referenced images, in their order. Locate the generated PNG from output_hint and copy its unmodified bytes to \"$here/raw/pics/$id.png\". Report the saved path or the exact provider error."
timeout -k 30 600 codex exec --ignore-user-config --ignore-rules --skip-git-repo-check --ephemeral --enable code_mode --enable image_generation -m gpt-6.2-sol -c 'model_reasoning_effort="low"' -c 'forced_login_method="chatgpt"' -c 'model_provider="openai"' -s danger-full-access -i "$here/ask/$id.png" -i "$here/ask/$3.png" -- "$brief" < /dev/null > "raw/logs/$id.out" 2> "raw/logs/$id.err"
[[ -f raw/pics/$id.png ]] && echo "$1 $id drawn" || echo "$1 $id NO IMAGE $(tail -n 2 "raw/logs/$id.out" | tr '\n' ' ' | cut -c1-300)"
