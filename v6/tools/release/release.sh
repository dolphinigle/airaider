#!/usr/bin/env bash
# Builds the game for Windows and Linux and puts it up as the newest build for the home network (docs/v6-play.md).
# Then it raises the number, in Directory.Build.props, for the next one.
#   tools/release/release.sh [--ready] [--as-it-is] [--known-lag] [--grown <set>,<set>]
# The first build of a version (0.7.0) passes the whole check, with the lag test; those between (0.6.5) the quick one (D-1103 points 4500, 4506).
#     --grown   the packs of these sets are meant to be much bigger than last time
#     --ready   makes and tries the build, but doesn't put it up; it waits in .build/release
#     --as-it-is    from the commit this folder is on, without what came to main since: when that was never seen running
#     --checked <commit>   every check has passed on that commit, in more than one run: none is made again. Since then nothing but tools may have changed.
#     --known-lag   a build to be tried although some page is over the limit of the lag test: all other checks as always, and it wants the line "Known lag in <number>:"
#               in docs/v6-play.md, with the pages and their times. Only folder 1 or the designer decides that; the next build has to pass again.
#   tools/release/release.sh --up        puts up the build that waits
#   tools/release/release.sh --starter   puts up the starter alone; the newest build stays the newest
set -euo pipefail
cd "$(dirname "$0")/../.."; . tools/env.sh
store=/mnt/work/airaider/airaider-data/releases service=airaider-v6-home made=$PWD/.build/release
waits=$PWD/.build/release-waits # the number of the build that is ready and not up
stop() { echo "STOPPED: $1" >&2; exit 1; }

what=all
case "${1:-}" in --ready|--up|--starter) what=${1#--}; shift ;; esac

pulls=yes
if [ "${1:-}" = --as-it-is ]; then shift; pulls=""; fi
number=$(sed -n 's|.*<Version>\(.*\)</Version>.*|\1|p' Directory.Build.props)
checks=quick; [ "${number##*.}" != 0 ] || checks=""
checked=""
if [ "${1:-}" = --checked ]; then
  checked=${2:?which commit}; shift 2
  since=$(git diff --name-only "$checked" HEAD -- . ':!tools') || stop "there is no commit $checked."
  [ -z "$since" ] || stop "since $checked more than the tools have changed: $(head -3 <<< "$since")"
fi
if [ "${1:-}" = --known-lag ]; then
  shift; checks=quick
  grep -q "Known lag in $number:" ../docs/v6-play.md || stop "docs/v6-play.md doesn't say what lags in $number."
fi

[ -z "$(git status --porcelain -- .)" ] || stop "v6 has changes that are not committed; a build belongs to one commit."
case $what in
  up) ;; # checked when it was made
  starter) git pull --rebase --autostash -q; ./check.sh quick ;; # nothing of the game is in it, so its speed says nothing here
  *) [ -z "$checked" ] || echo "every check has passed on $checked"
     if [ -z "$checked" ]; then
     [ -z "$pulls" ] || git pull --rebase --autostash -q
     ./check.sh $checks | tee .build/release-check.log
     # A PC that is always busy must not hide a lag (agreed with folder 1).
     ! grep -q "NOT MEASURED" .build/release-check.log || stop "the lag test couldn't measure everything. Try again when the PC is quieter."
     fi ;;
esac
exec 9> /tmp/airaider-heavy.lock; flock 9 # one heavy thing at a time on this PC

put_starter() {
  dotnet publish tools/release/Starter -r win-x64 -v q -o "$made-starter" 9>&-
  mkdir -p "$store/starter"
  mv "$made-starter/PlayFortMisfits.exe" "$store/starter/PlayFortMisfits.exe"
}
if [ $what = starter ]; then
  put_starter
  curl -s http://127.0.0.1:8610/starter | cmp - "$store/starter/PlayFortMisfits.exe" || stop "the starter is built, but nobody gives it out: journalctl --user -u $service"
  echo "The starter is up."; exit 0
fi

if [ $what = up ]; then
  version=$(cat "$waits" 2>/dev/null) || stop "no build waits."
else
  rm -f "$waits"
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
  dotnet .build/bin/Packer/release/Misfits.Packer.dll pack tools/media/sets.json "$packs" --only tools/release/packs.txt --all-said "$@" 9>&-
  for system in windows linux; do cp -r content "$made/$system/content"; mkdir "$made/$system/packs"; cp -l "$packs"/* "$made/$system/packs"; done
  # Without a screen: Godot shows some faults in a window even when it runs headless.
  # A new company is different every time, so several are founded; each needs its pictures and its music from the packs.
  for company in 1 2 3 4 5; do
    log=$PWD/.build/release-start-$company.log saves=$(mktemp -d)
    env -u DISPLAY -u WAYLAND_DISPLAY XDG_DATA_HOME="$saves" timeout 120 "$made/linux/FortMisfits" --headless -- --once 9>&- > "$log" 2>&1 || true
    rm -rf "${saves:?}"
    grep "Fort Misfits $version+" "$log" && ! grep -E "ERROR|Unhandled" "$log" || stop "the game does not start, misses something, or has another number: $log"
  done
  echo "$version" > "$waits"
fi
[ $what != ready ] || { echo "$version is ready and not up: tools/release/release.sh --up"; exit 0; }

put_starter
dotnet publish tools/release/Home -v q -o "$made-program" 9>&-
mkdir -p ~/.config/systemd/user
rm -rf "$store/program"; mv "$made-program" "$store/program"
dotnet "$store/program/Misfits.Home.dll" put "$store" "$version" "$made" 9>&-; rm "$waits"
cp tools/release/home.service ~/.config/systemd/user/$service.service
systemctl --user daemon-reload; systemctl --user enable -q $service; systemctl --user restart $service
curl -s --retry 10 --retry-connrefused --retry-delay 1 http://127.0.0.1:8610/newest | grep -q "\"$version\"" || stop "$version is built, but nobody gives it out: journalctl --user -u $service"

next=${version%.*}.$((${version##*.} + 1))
sed -i "s|<Version>$version</Version>|<Version>$next</Version>|" Directory.Build.props
git commit -q -m "v6: build $version is up; $next begins" Directory.Build.props
git pull --rebase --autostash -q; git push -q
