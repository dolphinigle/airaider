#!/usr/bin/env bash
# The one command: builds everything and runs every check. Nothing goes in while it is red.
#   v6/check.sh          all of it
#   v6/check.sh quick    without the deliberate faults (they only change with the build's own files) and without the lag test
set -euo pipefail
cd "$(dirname "$0")"; . tools/env.sh
# It waits its turn among all heavy things on this PC, the quick one too: two checks beside each other take longer than one after the other.
exec 9> /tmp/airaider-heavy.lock; flock 9
out=$(mktemp -d); trap 'rm -rf "$out"' EXIT
dotnet build Misfits.sln -v q -clp:NoSummary -m:2 9>&-

AtOnce=3   # of 4 cores; each test program has threads of its own
jobs=()
beside() {
  local name=$1; shift
  while (( $(jobs -rp | wc -l) >= AtOnce )); do sleep 0.2; done
  (gently "$@" > "$out/$name" 2>&1 9>&-) & jobs+=("$!:$name")
}
for tests in $(find packages tools apps -name '*.Tests.csproj' -exec basename {} .csproj \; | sort); do
  beside "$tests" dotnet ".build/bin/$tests/debug/Misfits.$tests.dll" -noLogo
done
beside "the app" tools/try.sh
beside "the AI server" tools/ai.sh
beside "the content" dotnet .build/bin/Check/debug/Misfits.Check.dll .
[ "${1:-}" = quick ] || beside "what must be refused" tools/check/refusals.sh

red=0
for job in "${jobs[@]}"; do
  if wait "${job%%:*}"; then echo "ok    ${job#*:}"; else echo "RED   ${job#*:}"; cat "$out/${job#*:}"; red=1; fi
done
# Alone and last: it measures time.
if [ "${1:-}" != quick ]; then
  lag=0; tools/lag.sh > "$out/lag" 2>&1 9>&- || lag=$?
  case $lag in
    0) echo "ok    no lag" ;;
    3) echo "?     no lag: NOT MEASURED. $(grep "^Not measured" "$out/lag") Run tools/lag.sh again later; a release wants it measured." ; grep '^busy' "$out/lag" || true ;;
    *) echo "RED   no lag"; cat "$out/lag"; red=1 ;;
  esac
fi
exit $red
