#!/bin/bash
# cut everything, N parts at once: ./run.sh [parts]; each part takes every Nth sound; the results are joined at the end
cd "$(dirname "$0")"; N=${1:-3}; for i in $(seq 0 $((N-1))); do nice -n 10 raw/ears/venv/bin/python cut.py part $i $N > raw/cut/part-$i.log 2>&1 & done; wait; raw/ears/venv/bin/python cut.py join $N; cat raw/cut/part-*.log | grep -v '^ ' | sort > raw/cut/all.log
