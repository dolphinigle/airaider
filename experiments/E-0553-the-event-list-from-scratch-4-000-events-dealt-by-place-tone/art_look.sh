#!/usr/bin/env bash
# one Haiku look at a sample picture against its prompt: art_look.sh ID (demos only, never the bulk)
D=$(cd "$(dirname "$0")"; pwd); cd "$2"
r=$(claude -p --no-session-persistence "Read the picture $D/raw/pics/ar-$1.png and the text $D/prompts/ar-$1.txt it was drawn from. List only real faults, one short line each, or say OK: a story fact shown wrong or missing; the wrong sex, people or number of big figures; an extra or missing limb; anybody who looks under 18; readable writing; nudity or gore; the act hard to read at a glance." --model haiku --allowedTools Read < /dev/null 2>/dev/null | grep -v "Permission allow"); printf '== %s\n%s\n' "$1" "$r"
