#!/usr/bin/env bash
# Builds the game for Linux and lets it measure itself (docs/design/v6-media.md part 7). Needs packs made with proof.txt; see README.md.
#   measure.sh [folder of packs] [--walk | --sound]      one question alone
set -euo pipefail
cd "$(dirname "$0")/../.."; . tools/env.sh
packs=${1:-/mnt/work/airaider/airaider-data/v6-packs-proof} to=$PWD/.build/measure
[ -d "$packs" ] || { echo "There are no packs in $packs. Pack them first (1.8 GB):
  dotnet run --project tools/media/Packer -c Release -- pack tools/media/sets.json $packs --only tools/media/proof.txt"; exit 1; }
exec 9> /tmp/airaider-heavy.lock; flock 9 # one heavy thing at a time on this PC
mkdir -p "$to"
"$GODOT" --headless --path apps/game --export-release linux "$to/FortMisfits" > "$to/export.log" 2>&1 9>&- || { cat "$to/export.log"; exit 1; }
# The packs leave the memory first, so that they are read from the disk as on a fresh start.
python3 -c 'import os, sys
for f in os.scandir(sys.argv[1]): os.posix_fadvise(os.open(f.path, os.O_RDONLY), 0, 0, os.POSIX_FADV_DONTNEED)' "$packs"
timeout 150 "$to/FortMisfits" -- --measure --packs="$packs" "${@:2}" 9>&-
