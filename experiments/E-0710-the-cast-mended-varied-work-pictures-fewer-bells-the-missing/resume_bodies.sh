#!/usr/bin/env bash
# the almoner's new splash in place, then the whole run goes on (everybody without a sheet but raw/hold.json)
cd "$(dirname "$0")"; k=westerner-woman~faith-1; for n in $(seq 100); do [ -f raw/pics/plump-$k.png ] && break; sleep 4; done; sleep 2
[ -f raw/pics/plump-$k.png ] && cp -p raw/pics/plump-$k.png raw/pics/$k.png && cp prompts/plump-$k.txt prompts/$k.txt
exec ./go.sh 14
