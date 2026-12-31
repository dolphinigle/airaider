#!/usr/bin/env bash
# The one command: builds everything and runs every check. Nothing goes in while it is red.
#   v6/check.sh          all of it
#   v6/check.sh quick    without the deliberate faults (they only change with the build's own files)
set -euo pipefail
cd "$(dirname "$0")"; . tools/env.sh
exec 9> /tmp/airaider-heavy.lock; flock 9 # one heavy thing at a time on this PC
out=$(mktemp -d); trap 'rm -rf "$out"' EXIT
dotnet build Misfits.sln -v q -clp:NoSummary 9>&-

jobs=()
beside() { local name=$1; shift; ("$@" > "$out/$name" 2>&1 9>&-) & jobs+=("$!:$name"); }
for tests in $(find packages tools -name '*.Tests.csproj' -exec basename {} .csproj \; | sort); do
  beside "$tests" dotnet ".build/bin/$tests/debug/Misfits.$tests.dll" -noLogo
done
[ "${1:-}" = quick ] || beside "what must be refused" tools/check/refusals.sh

red=0
for job in "${jobs[@]}"; do
  if wait "${job%%:*}"; then echo "ok    ${job#*:}"; else echo "RED   ${job#*:}"; cat "$out/${job#*:}"; red=1; fi
done
exit $red
