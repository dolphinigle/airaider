#!/usr/bin/env bash
# One Haiku read of one picture against its scene text: blind to its source (Codex or API).
cd "$(dirname "$0")"; k=$1
claude -p --model haiku --allowedTools "Read" -- "Read the picture $PWD/$k.jpg and the scene text $PWD/$k.txt. The picture is a game event illustration meant to show that scene in a clean, cel-shaded anime mobile-game style. Judge it and answer in exactly this JSON, nothing else:
{\"matches_scene\": 1-10, \"scene_misses\": \"what the scene asks that is missing or wrong (people, genders, peoples such as cat ears/wolf ears/elf ears/horns/green orc skin, actions, setting), or none\", \"anatomy_errors\": \"bad hands, faces, extra or missing limbs, merged bodies, or none\", \"text_in_image\": \"any letters, numbers or writing, or none\", \"style\": 1-10, \"overall_quality\": 1-10, \"one_line\": \"one plain sentence on how good it looks as a game event picture\"}" < /dev/null > "$k.haiku.json" 2>&1
