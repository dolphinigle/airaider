#!/usr/bin/env bash
# Ubuntu x86-64. The experiment owns these tools in its ignored raw directory.
set -eu
here=$(cd "$(dirname "$0")" && pwd)
mkdir -p "$here/raw/toolchain"
cd "$here/raw/toolchain"
download_zip() {
  local url=$1 file=$2 expected=$3 destination=$4
  if [ ! -f "$file" ]; then curl --fail --location --retry 2 --output "$file.partial" "$url"; mv "$file.partial" "$file"; fi
  echo "$expected  $file" | sha256sum --check
  unzip -qo "$file" -d "$destination"
}
download_zip 'https://github.com/godotengine/godot/releases/download/4.5.1-stable/Godot_v4.5.1-stable_mono_linux_x86_64.zip' godot.zip b61697dd6921da76e3d2358ab592263dfaae398d0ac1229e82eab7e4a7c36cbf .
electron_file=electron-v36.4.0-linux-x64.zip
if [ -f "$HOME/.cache/electron/$electron_file" ] && [ ! -e "$electron_file" ]; then ln -s "$HOME/.cache/electron/$electron_file" "$electron_file"; fi
download_zip "https://github.com/electron/electron/releases/download/v36.4.0/$electron_file" "$electron_file" d2ef32b2bff3fe2594774fca81abda8d617d5f6c0c40529e39900296309e4a3c electron
if [ ! -x dotnet/dotnet ]; then
  curl --fail --location --output dotnet-install.sh https://dot.net/v1/dotnet-install.sh
  bash dotnet-install.sh --version 8.0.428 --install-dir "$PWD/dotnet"
fi
python3 "$here/fetch-template.py" "$PWD"
python3 "$here/prepare-assets.py"
(cd "$here/web" && npm ci)
