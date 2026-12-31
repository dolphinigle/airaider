#!/usr/bin/env bash
# Builds v6 and checks everything. Green here means it may be committed.
#   ./check.sh           build, tests
#   ./check.sh --all     the same, and the wrong uses the build must refuse (after a change to the build or the analyzer)
set -euo pipefail
cd "$(dirname "$0")"; . ./env.sh
dotnet build Misfits.slnx -v quiet
dotnet run --project tests --no-build
if [ "${1:-}" = --all ]; then tests/refused.sh; fi
