#!/usr/bin/env bash
# Builds the game for Windows and Linux and puts it up as the newest build for the home network (docs/v6-play.md).
# Then it raises the number, in Directory.Build.props, for the next one.
#   tools/release/release.sh [--grown <set>,<set>]   the packs of these sets are meant to be much bigger than last time
set -euo pipefail
cd "$(dirname "$0")/../.."; . tools/env.sh
store=/mnt/work/airaider/airaider-data/releases service=airaider-v6-home made=$PWD/.build/release
stop() { echo "STOPPED: $1" >&2; exit 1; }

[ -z "$(git status --porcelain -- .)" ] || stop "v6 has changes that are not committed; a build belongs to one commit."
git pull --rebase --autostash -q
./check.sh
exec 9> /tmp/airaider-heavy.lock; flock 9 # one heavy thing at a time on this PC
version=$(dotnet msbuild apps/game/Misfits.csproj -getProperty:Version 9>&-)

rm -rf "$made"; mkdir -p "$made"/{windows,linux}
build() { # system, program
  local to=$made/$1 log=$PWD/.build/release-$1.log
  "$GODOT" --headless --path apps/game --export-release "$1" "$to/$2" > "$log" 2>&1 9>&- || stop "no $1 build: $log"
  # Godot only warns when it has left out our own code, and calls it done.
  ! grep -qE '^ERROR|completed with warnings' "$log" || stop "the $1 build has errors: $log"
  for file in "$2" "${2%.exe}.pck" data_Misfits_*/Misfits.dll; do
    compgen -G "$to/$file" > /dev/null || stop "the $1 build has no $file."
  done
}
build windows FortMisfits.exe
build linux FortMisfits
# Beside each game: the words and tables, and the packs of the sets in packs.txt. Packs are only added to, so that an update stays small.
# They lie on this disk once, however many builds have them (cp -l): the packer gives a pack that changes a file of its own.
dotnet build tools/media/Packer -c Release -v q -clp:NoSummary 9>&-
packs=/mnt/work/airaider/airaider-data/v6-packs; mkdir -p "$packs"
dotnet .build/bin/Packer/release/Misfits.Packer.dll pack tools/media/sets.json "$packs" --only tools/release/packs.txt "$@" 9>&-
for system in windows linux; do cp -r content "$made/$system/content"; mkdir "$made/$system/packs"; cp -l "$packs"/* "$made/$system/packs"; done
# Without a screen: Godot shows some faults in a window even when it runs headless.
env -u DISPLAY -u WAYLAND_DISPLAY timeout 120 "$made/linux/FortMisfits" --headless -- --once 9>&- > "$PWD/.build/release-start.log" 2>&1 || true
grep "Fort Misfits $version+" .build/release-start.log && ! grep -E "ERROR|Unhandled" .build/release-start.log || stop "the game does not start, or has another number."

dotnet publish tools/release/Starter -r win-x64 -v q -o "$made-starter" 9>&-
dotnet publish tools/release/Home -v q -o "$made-program" 9>&-
mkdir -p "$store/starter" ~/.config/systemd/user
mv "$made-starter/PlayFortMisfits.exe" "$store/starter/PlayFortMisfits.exe"
rm -rf "$store/program"; mv "$made-program" "$store/program"
dotnet "$store/program/Misfits.Home.dll" put "$store" "$version" "$made" 9>&-
cp tools/release/home.service ~/.config/systemd/user/$service.service
systemctl --user daemon-reload; systemctl --user enable -q $service; systemctl --user restart $service
curl -s --retry 10 --retry-connrefused --retry-delay 1 http://127.0.0.1:8610/newest | grep -q "\"$version\"" || stop "$version is built, but nobody gives it out: journalctl --user -u $service"

next=${version%.*}.$((${version##*.} + 1))
sed -i "s|<Version>$version</Version>|<Version>$next</Version>|" Directory.Build.props
git commit -q -m "v6: build $version is up; $next begins" Directory.Build.props
git pull --rebase --autostash -q; git push -q
