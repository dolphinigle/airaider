#!/usr/bin/env bash
set -eu
sha256sum -c sources.sha256
ln -sfn "$(realpath ../E-0580*/raw/cuts/B1)" raw/cuts/B1
ln -sfn "$(realpath ../E-0583*/raw/cuts/E1)" raw/cuts/E1
# Omit the two-pixel sheet border from the cut as in E-0580. Preserve the original.
mkdir -p raw/cuts/F1
ffmpeg -loglevel error -y -i raw/F1.png -vf "crop=iw-4:ih-4:2:2" raw/cuts/F1/sheet.png
python3 -B ../../v5/server/unitart/cut.py raw/cuts/F1 180 --part sheet --no-ai --no-fx >raw/cut.log
node -e "const c=require('./raw/cuts/F1/report.json').checks; console.log(c.size,c.frames_pass,c.flags,c.canvas_clip); if(c.frames_pass!==14 || c.canvas_clip.length)process.exit(1)"
node review.mjs
