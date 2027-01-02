#!/usr/bin/env bash
# play.sh [companies] [years] [first seed] [save to begin from]: whole games, played as somebody sensible would (tools/player; docs/design/v6-work.md 6.14).
# It finds what breaks and what nobody has met yet; no number of the game comes from it. Run by hand and seldom: no check and no release calls it.
set -uo pipefail
cd "$(dirname "$0")/.."; . tools/env.sh
exec 9> /tmp/airaider-heavy.lock; flock 9
dotnet build tools/player -v q --nologo || exit 1
dotnet .build/bin/Player/debug/Misfits.Player.dll content .build/played "$@"
