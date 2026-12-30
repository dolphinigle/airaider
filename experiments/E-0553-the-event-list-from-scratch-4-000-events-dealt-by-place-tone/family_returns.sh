#!/usr/bin/env bash
# The 324 returns (D-1103 point 4025): written, read, mended, read. Unit airaider-family-returns, log raw/family/returns.log
cd "$(dirname "$0")"; export RUN=1; F=table/family; go() { [ -s $F/$1.jsonl ] || python3 -u family_events.py write $1; python3 -u family_events.py read $1; }
{ for k in 1 2 3 4; do go rm$k; done; } & { for k in 1 2 3 4; do go rd$k; done; } & wait
while systemctl --user -q is-active airaider-family-second || systemctl --user -q is-active airaider-family-onep; do sleep 3; done  # one mend at a time: they share twins.json
python3 -u family_events.py mend rm1 rm2 rm3 rm4 rd1 rd2 rd3 rd4
for k in 1 2 3 4; do python3 -u family_events.py read rm$k & python3 -u family_events.py read rd$k & wait; done; echo RETURNS DONE
