#!/usr/bin/env bash
# every sheet not drawn yet, N at once: draw-all.sh [N]
cd "$(dirname "$0")"; python3 - <<'E' | xargs -P "${1:-5}" -L1 ./draw.sh
import plan as P, os
for i, v in {**P.J, **P.W}.items():
    if not os.path.exists(f'{P.H}/raw/pics/{i}.png'): print(i, *([f'raw/plan/{i}.png'] if i in P.J else []), f'raw/plan/look-{v[0]}.png')
E
