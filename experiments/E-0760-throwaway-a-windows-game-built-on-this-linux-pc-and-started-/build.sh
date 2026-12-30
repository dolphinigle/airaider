#!/usr/bin/env bash
# THROWAWAY (E-0760): builds the test for Windows (and Linux, to try it here) and the starter.
set -eu
here=$(cd "$(dirname "$0")" && pwd); T=/mnt/work/airaider/airaider-data/tools-v6
export DOTNET_ROOT=$T/dotnet PATH=$T/dotnet:$PATH DOTNET_CLI_TELEMETRY_OPTOUT=1 DOTNET_NOLOGO=1 NUGET_PACKAGES=$T/nuget
G=$T/Godot_v4.8-stable_mono_linux_x86_64/Godot_v4.8-stable_mono_linux.x86_64
room=/mnt/work/airaider/assets/v6/fort/rooms/alchemy-lab-t3.webp
cd "$here/game"
[ -f FortTest.sln ] || { dotnet new sln --format sln -n FortTest; dotnet sln FortTest.sln add FortTest.csproj; }
for p in Windows:windows/FortTest.exe Linux:linux/FortTest; do
  out=$here/raw/${p#*:}; rm -rf "$(dirname "$out")"; mkdir -p "$(dirname "$out")/packs"
  "$G" --headless --path . --export-release "${p%%:*}" "$out"
  cp "$room" "$(dirname "$out")/packs/room.webp"
done
dotnet publish "$here/starter" -c Release -r win-x64 -o "$here/raw/starter"
dotnet publish "$here/starter" -c Release -r linux-x64 -o "$here/raw/starter-linux"
du -sh "$here"/raw/{windows,linux,starter}
