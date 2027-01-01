#!/usr/bin/env bash
# Faulty pictures of the mixed set drawn again and looked at: redo_two.sh ID.. -> raw/mixed/redo/ID.png and ID.look
cd "$(dirname "$0")"; W=$PWD/raw/mixed/redo
one() { rm -f "$W/$1.png"; P=$PWD/raw/mixed/prompts O=$W ./draw.sh "$1" > "$W/$1.out" 2>&1; for k in 1 2; do claude -p --no-session-persistence "Read the picture $W/$1.png. Trace every arm of each main person from the shoulder to the hand. Any arm or hand too many, or a body part passing through a thing? Is anybody a child or a teenager by the body or the face? Three lines: ARMS OK or what is wrong; BODIES OK or what; NO CHILD or who." --model haiku --allowedTools Read --add-dir "$W" < /dev/null 2>/dev/null | tail -8 & done > "$W/$1.look"; wait; }
for i in "$@"; do one "$i" & done; wait
