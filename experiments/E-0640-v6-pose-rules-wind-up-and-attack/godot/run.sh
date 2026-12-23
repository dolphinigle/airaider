#!/usr/bin/env bash
# E-0640 round 15: ./run.sh NAME SIZE FRAMES args.. -> gd/out/NAME/f%08d.png, on a virtual display (as E-0623's run.sh)
set -euo pipefail
E="$(cd "$(dirname "$0")" && pwd)"; T="$E/../../E-0438-v6-ubuntu-engine-comparison/raw/toolchain"; G="$T/Godot_v4.5.1-stable_mono_linux_x86_64/Godot_v4.5.1-stable_mono_linux.x86_64"
export DOTNET_ROOT="$T/dotnet"; export PATH="$DOTNET_ROOT:$PATH"; unset WAYLAND_DISPLAY; export GDK_BACKEND=x11 QT_QPA_PLATFORM=xcb XDG_SESSION_TYPE=x11
d="/mnt/work/airaider-splash/pages/pose4/gd/out/$1"; mkdir -p "$d"; rm -f "$d"/f*.png; res=$2; n=$3; name=$1; shift 3
nice -n 19 xvfb-run -a -s "-screen 0 1920x1080x24" "$G" --path "$E" --display-driver x11 --rendering-driver opengl3 --audio-driver Dummy --resolution "$res" --fixed-fps 60 --write-movie "$d/f.png" --quit-after "$n" -- "$@" > "$d/log.txt" 2>&1 || { tail -20 "$d/log.txt"; exit 1; }
grep -i -E "error|warning" "$d/log.txt" | sort | uniq -c | head || true; echo "$name $(ls "$d" | grep -c png) frames"
