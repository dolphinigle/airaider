#!/usr/bin/env bash
set -eu
sha256sum -c sources.sha256
for s in A B C D; do
  ln -sfn "$(realpath ../E-0580*/raw/cuts/${s}1)" "raw/cuts/${s}1"
done
python3 -B ../../v5/server/unitart/cut.py raw/cuts/E1 180 --part sheet --no-ai --no-fx >raw/cut.log
node review.mjs
