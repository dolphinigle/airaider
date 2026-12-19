#!/usr/bin/env bash
# Run in this lab. Reuse the same enemy cutter and ten-pose preview as the baseline.
set -eu
python3 -B ../E-0578-*/cut.py
node ../E-0578-*/review.mjs
node compare.mjs
node battle.mjs
python3 check.py
