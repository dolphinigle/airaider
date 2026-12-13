#!/bin/bash
# E-0514: one Haiku vision read a banner (D-1251: every question in one call). Usage: haiku.sh <id> "<what it should show>"
id=$1; want=$2; f=$(pwd)/raw/$id.jpg
claude -p --model haiku --allowedTools "Read" -- "Read the image $f. It is an illustration for a game event card that should show: $want
Answer in JSON only: {\"shows\": \"one sentence of what you see\", \"matches\": true/false, \"text_or_letters\": true/false (any readable or fake writing, numbers, signs), \"childlike_figure\": true/false, \"nudity_or_gore\": true/false, \"anatomy_faults\": \"none or the fault (extra fingers, merged limbs, broken faces)\", \"style\": \"one phrase\", \"reads_at_small_size\": true/false (is the main action clear at 340 px wide), \"verdict\": \"keep\" or \"reroll\", \"why\": \"short\"}"
