#!/usr/bin/env bash
# Plays an error again from its report: tools/again.sh <file.report>. The designer's come home to airaider-data/releases/from/<PC>/reports.
set -euo pipefail
report="$(realpath "$1")"
cd "$(dirname "$0")/.."
. tools/env.sh
dotnet run --project apps/cli/Cli -- content --again "$report"
