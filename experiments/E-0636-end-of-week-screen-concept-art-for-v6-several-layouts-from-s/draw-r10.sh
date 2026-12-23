#!/usr/bin/env bash
# E-0636 round 10: draws every option in make-r10.py's REFS, up to 3 tries each, all at once.
cd "$(dirname "$0")"
one() { for t in 1 2 3; do ./draw.sh "$@"; [[ -f raw/pics/$1.png ]] && return; sleep $((40*t)); done; echo "$1 FAILED after 3 tries"; }
while read -r id refs; do one $id $refs < /dev/null & done < <(python3 -c "
import importlib.util as u; s=u.spec_from_file_location('m','make-r10.py'); m=u.module_from_spec(s); s.loader.exec_module(m)
for k,r in m.REFS.items(): print(k,*r)")
wait
