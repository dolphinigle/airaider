#!/usr/bin/env bash
cd "$(dirname "$0")"; for s in splash splashfix concept lines; do echo "== $s"; python3 -B mature_art.py $s; done; echo CHAIN END
