#!/usr/bin/env bash
set -eu
d="$PWD"
cd ../../v5
mkdir -p .tmp
cp "$d/vite.test.txt" .tmp/e0593-vite.ts
AI_PROXY_PORT=5198 node_modules/.bin/vite --config .tmp/e0593-vite.ts --host 127.0.0.1 --port 5199 --strictPort > "$d/raw/vite.log" 2>&1 &
server=$!
trap 'kill "$server" 2>/dev/null || true' EXIT
cd "$d"
for i in {1..24}; do
  kill -0 "$server" || { cat raw/vite.log; exit 1; }
  if curl -fs 127.0.0.1:5199 >/dev/null; then break; fi
  sleep 0.25
done
node capture.mjs
