#!/usr/bin/env bash
# Takes pictures of the Kit without a screen: tools/kit.sh <folder> [view,view ...]. Each is taken twice, the second time in the made-up long language.
set -euo pipefail
to=$(realpath -m "$1") views=${2:-buttons,pieces,question,menu,menu-page,save,load,options,popup,page,toasts,people-cards,people-rows,people-captives}
mkdir -p "$to"; cd "$(dirname "$0")/.."; . tools/env.sh
dotnet build apps/game/Misfits.csproj -v q -clp:NoSummary -m:2
dotnet build tools/saves/Saves.csproj -v q -clp:NoSummary -m:2; dotnet .build/bin/Saves/debug/Misfits.Saves.dll .build/saves > "$to/saves.log"
"$GODOT" --headless --path apps/game --import > "$to/import.log" 2>&1
take() { # name of the log, more options
  local log=$to/$1.log; shift
  env -u WAYLAND_DISPLAY timeout -k 2 200 xvfb-run -a -s "-screen 0 1920x1080x24" "$GODOT" --path apps/game --display-driver x11 --audio-driver Dummy --resolution 1920x1080 \
    -- "--kit=$views" "--pictures=$to" "$@" > "$log" 2>&1 || { echo "ENDED BADLY: $log"; return 1; }
  ! grep -E '^ERROR|Unhandled|^   at ' "$log" || { echo "FAULT: $log"; return 1; }
}
take plain & plain=$!; take long --long & long=$!
wait $plain; wait $long; ls "$to"/*.png
