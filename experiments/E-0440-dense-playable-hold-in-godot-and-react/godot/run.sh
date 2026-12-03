#!/usr/bin/env bash
# E-0440 Ashen Hold mock, Godot 4.5.1 .NET (C#). Uses the toolchain E-0438 installed.
#   ./run.sh                 play at 1280x720 (rebuilds first when src/*.cs or the csproj changed)
#   ./run.sh build           restore + compile the C# assembly (offline, Godot's own nupkgs)
#   HOLD_SMOKE=/abs/result.json ./run.sh      smoke test: drives the rendered UI, writes result.json + PNGs
#   ./run.sh smoke /abs/result.json           same as above
# Smoke runs under `flock /tmp/airaider-heavy.lock` and inside xvfb-run when present
# (HOLD_SMOKE_DISPLAY=1 uses the current desktop instead).
# Overrides: GODOT=  DOTNET=  HOLD_FIXTURE=/abs/fixture.json  HOLD_ASSETS=/abs/assets/dir
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
EXP="$(cd "$HERE/.." && pwd)"
TC="$(cd "$EXP/../E-0438-v6-ubuntu-engine-comparison/raw/toolchain" 2>/dev/null && pwd -P || true)"

GODOT="${GODOT:-$TC/Godot_v4.5.1-stable_mono_linux_x86_64/Godot_v4.5.1-stable_mono_linux.x86_64}"
DOTNET="${DOTNET:-$TC/dotnet/dotnet}"
[ -x "$GODOT" ] || { echo "Godot 4.5.1 mono not found (E-0438 raw/toolchain); set GODOT=" >&2; exit 1; }
[ -x "$DOTNET" ] || { echo "dotnet not found (E-0438 raw/toolchain); set DOTNET=" >&2; exit 1; }
NUPKGS="$(dirname "$GODOT")/GodotSharp/Tools/nupkgs"

export DOTNET_ROOT="$(dirname "$DOTNET")"
export PATH="$DOTNET_ROOT:$PATH"
export DOTNET_CLI_TELEMETRY_OPTOUT=1 DOTNET_NOLOGO=1 DOTNET_SKIP_FIRST_TIME_EXPERIENCE=1
export DOTNET_CLI_HOME="$HERE/.dotnet-home"
export NUGET_PACKAGES="$HERE/.nuget/packages"
export HOLD_FIXTURE="${HOLD_FIXTURE:-$EXP/fixture.json}"
export HOLD_ASSETS="${HOLD_ASSETS:-$EXP/raw/assets}"

DLL="$HERE/.godot/mono/temp/bin/Debug/HoldGodot.dll"
STAMP="$HERE/.build-stamp"

build() {
  cat > "$HERE/nuget.config" <<EOF
<?xml version="1.0" encoding="utf-8"?>
<configuration>
  <packageSources>
    <clear />
    <add key="godot-local" value="$NUPKGS" />
  </packageSources>
</configuration>
EOF
  (cd "$HERE" && "$DOTNET" build HoldGodot.csproj -c Debug -nologo -v:q --disable-build-servers -p:UseSharedCompilation=false) || return 1
  if [ ! -f "$HERE/.godot/.scanned" ]; then   # first run: let Godot scan the project once, no editor UI
    "$GODOT" --headless --path "$HERE" --import >/dev/null 2>&1 || true
    mkdir -p "$HERE/.godot" && touch "$HERE/.godot/.scanned"
  fi
  touch "$STAMP"
}

stale() {
  [ -f "$DLL" ] && [ -f "$STAMP" ] || return 0
  [ -n "$(find "$HERE/src" "$HERE/HoldGodot.csproj" -newer "$STAMP" -print -quit)" ]
}
ensure_built() { if stale; then echo "building..." >&2; build; fi; }

RUNFLAGS=(--path "$HERE" --rendering-driver opengl3 --rendering-method gl_compatibility --resolution 1280x720)

smoke() {
  local out="$1"
  case "$out" in /*) ;; *) echo "HOLD_SMOKE must be an absolute path" >&2; exit 2 ;; esac
  mkdir -p "$(dirname "$out")"
  exec 9>/tmp/airaider-heavy.lock
  flock 9
  ensure_built
  if [ "${HOLD_SMOKE_DISPLAY:-0}" != 1 ] && command -v xvfb-run >/dev/null; then
    HOLD_SMOKE="$out" timeout 180 xvfb-run -a -s "-screen 0 1280x720x24" "$GODOT" "${RUNFLAGS[@]}" --windowed
  else
    HOLD_SMOKE="$out" timeout 180 "$GODOT" "${RUNFLAGS[@]}" --windowed
  fi
}

if [ -n "${HOLD_SMOKE:-}" ] && [ "${1:-play}" = play ]; then smoke "$HOLD_SMOKE"; exit; fi

case "${1:-play}" in
  build) build ;;
  play) ensure_built; exec "$GODOT" "${RUNFLAGS[@]}" ;;
  smoke) smoke "${2:?absolute result.json path}" ;;
  *) echo "usage: $0 [play|build|smoke /abs/result.json]" >&2; exit 2 ;;
esac
