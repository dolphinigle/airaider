#!/usr/bin/env bash
# "Your child", 162 births of the player's own (D-1103 point 4034). Unit airaider-family-yours, log raw/family/yours.log
cd "$(dirname "$0")"; export RUN=1; F=table/family; w() { [ -s $F/$1.jsonl ] || python3 -u family_events.py write $1; }
{ w k1; w k2; } & { w k3; w k4; } & wait
for n in k0 k1 k2; do python3 -u family_events.py read $n & done; wait; for n in k3 k4; do python3 -u family_events.py read $n & done; wait
while systemctl --user -q is-active airaider-family-returns || systemctl --user -q is-active airaider-family-births || systemctl --user -q is-active airaider-family-birthdays; do sleep 3; done
python3 -u family_events.py mend k0 k1 k2 k3 k4; for n in k1 k2 k3 k4; do python3 -u family_events.py read $n & done; wait; echo YOURS DONE
