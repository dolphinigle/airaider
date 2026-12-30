#!/bin/bash
# once the copy from the archive is there: listen to every file, then cut everything
cd "$(dirname "$0")"; while [ "$(tail -c 12 "$1" | cut -c1-6)" != "6 of 6" ] && ! grep -q "^6 of 6" "$1"; do sleep 10; done
while [ -d "/proc/$2" ]; do sleep 5; done; nice -n 5 raw/ears/venv/bin/python ears.py index; echo indexed
