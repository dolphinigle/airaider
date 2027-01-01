#!/bin/bash
# Waits until the sizes' run has come past the last wall, then lays all of them and looks once at the new unsure ones (place.py table, unsure; bulk.py write).
cd "$(dirname "$0")"
until python3 -B -c "
import re, sys
n = re.findall(r'(\d+) of 5401 all', open('raw/all.log').read()); sys.exit(int(n[-1]) < 1200)"; do sleep 120; systemctl --user is-active -q airaider-curio-size-all || sleep 600; done
python3 -B place.py table; echo 1 > raw/borrowed; python3 -B place.py unsure; rm -f raw/borrowed; python3 -B -c "import bulk; print(len(bulk.write()), 'sizes written')"; echo "walls laid"
