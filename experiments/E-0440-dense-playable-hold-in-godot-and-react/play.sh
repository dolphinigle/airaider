#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
case "${1:-}" in
    godot|web) engine=$1 ;;
    *) echo "Usage: $0 godot|web" >&2; exit 2 ;;
esac
python3 prepare.py
exec "./$engine/run.sh"
