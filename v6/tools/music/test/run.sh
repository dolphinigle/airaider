#!/usr/bin/env bash
# Exercise the production Node and audio from an exported offline Godot package.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
music=${MUSIC_DIR:-$(cd "$here/../../../apps/game/music" && pwd)}
godot=${GODOT:-godot}
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
project="$work/project"
mkdir -p "$project" "$work/shipped"
cp -RL "$music" "$project/music"  # -L: audio/ is a link to the shared store (tools/assets.txt)
cp "$here/check.gd" "$project/check.gd"
cat > "$project/project.godot" <<'EOF'
config_version=5
[application]
config/name="Airaider music check"
run/main_scene="res://check.tscn"
[rendering]
renderer/rendering_method="gl_compatibility"
EOF
cat > "$project/check.tscn" <<'EOF'
[gd_scene load_steps=2 format=3]
[ext_resource type="Script" path="res://check.gd" id="1"]
[node name="Check" type="Node"]
script = ExtResource("1")
EOF
cat > "$project/export_presets.cfg" <<'EOF'
[preset.0]
name="Music test"
platform="Linux"
runnable=true
export_filter="all_resources"
include_filter="*.json,*.txt"
exclude_filter=""
[preset.0.options]
binary_format/architecture="x86_64"
EOF
"$godot" --headless --path "$project" --import > "$work/import.log" 2>&1 || { cat "$work/import.log"; exit 1; }
"$godot" --headless --path "$project" --export-pack 'Music test' "$work/shipped/music.pck" > "$work/export.log" 2>&1 || { cat "$work/export.log"; exit 1; }
cd "$work/shipped"
timeout 60 "$godot" --headless --main-pack music.pck 2>&1 | tee "$work/play.log"
if grep -Eq 'SCRIPT ERROR|^ERROR:' "$work/play.log"; then exit 1; fi
grep -q '0 errors' "$work/play.log"
