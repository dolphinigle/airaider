#!/usr/bin/env bash
cd "$(dirname "$0")"; ls prompts | grep ^tier- | sed 's/.txt$//' | xargs -P 4 -I{} ./draw.sh {}
