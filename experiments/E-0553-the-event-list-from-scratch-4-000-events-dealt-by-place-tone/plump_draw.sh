#!/usr/bin/env bash
# e0913-4 drawn again, its woman plump (D-1103 point 3592)
set -e; cd "$(dirname "$0")"; O=raw/plump; mkdir -p $O/pics $O/prompts $O/old; cp -n /mnt/work/airaider-events/pics/e0913-4.webp /mnt/work/airaider-events/prompts/e0913-4.txt $O/old/
python3 - <<'P'
import json; t = open('raw/plump/old/e0913-4.txt').read(); import art_lean as A
for a, b in (("Morwenna's thick body", "Morwenna's plump body"), ('smooth, silky-looking scales, thick build', 'smooth, silky-looking scales, ' + A.WORDS['woman']['plump'])): assert t.count(a) == 1, a; t = t.replace(a, b)
open('raw/plump/prompts/e0913-4.txt', 'w').write(t)
P
node ../../tools/art-gate.mjs . e0913-4 && P=$PWD/$O/prompts O=$PWD/$O/pics ./draw.sh e0913-4
