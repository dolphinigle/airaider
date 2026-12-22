#!/usr/bin/env bash
# E-0623: renders one clip's frames with Godot's Movie Maker on a virtual display.  ./run.sh unit 0 | ./run.sh line large | ./run.sh line game
#   OUT=<scratch dir for PNG frames>   FRAMES=<n>
set -euo pipefail
E="$(cd "$(dirname "$0")" && pwd)"
G="${GODOT:-$E/../E-0438-v6-ubuntu-engine-comparison/raw/toolchain/Godot_v4.5.1-stable_mono_linux_x86_64/Godot_v4.5.1-stable_mono_linux.x86_64}"
export DOTNET_ROOT="$(dirname "$(dirname "$G")")/dotnet"; export PATH="$DOTNET_ROOT:$PATH"   # the .NET build wants its runtime, though this project is GDScript only
unset WAYLAND_DISPLAY   # nothing, an error box included, may reach the real desktop: only the virtual display is left
export GDK_BACKEND=x11 QT_QPA_PLATFORM=xcb XDG_SESSION_TYPE=x11
case "$1-$2" in
  unit-*) name="unit$2"; res=1320x540; a=(scene=unit "unit=$2");;
  line-large) name=large; res=1680x540; a=(scene=line k=1 step=325 left=190);;
  try-*) name="try-$2-$3"; res=1180x380; a=(scene=line k=0.7 step=325 left=195 y=358 "speed=$2" "move=$3");;   # ./run.sh try 1.5 1.7
  line-game) name=game; res=800x264; a=(scene=line k=0.47 step=325 left=205 y=246);;
esac
d="$OUT/$name"; mkdir -p "$d"; rm -f "$d"/*.png
nice -n 19 xvfb-run -a -s "-screen 0 1920x1080x24" "$G" --path "$E/godot" --display-driver x11 --rendering-driver opengl3 --audio-driver Dummy --resolution "$res" \
  --fixed-fps 60 --write-movie "$d/f.png" --quit-after "$FRAMES" -- "${a[@]}" > "$d/log.txt" 2>&1 || { tail -20 "$d/log.txt"; exit 1; }
grep -i -E "error|warning" "$d/log.txt" | sort | uniq -c | head || true
