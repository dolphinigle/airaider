#!/bin/bash
# cut the sounds named in a json list, N parts at once: ./some.sh raw/cut/todo.json [parts]
cd "$(dirname "$0")"; N=${2:-3}; for i in $(seq 0 $((N-1))); do nice -n 5 raw/ears/venv/bin/python cut.py part $i $N "$1" > raw/cut/part-$i.log 2>&1 & done; wait; raw/ears/venv/bin/python cut.py join $N
