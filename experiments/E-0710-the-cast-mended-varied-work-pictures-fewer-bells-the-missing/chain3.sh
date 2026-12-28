#!/bin/bash
# the changed people: splash read and mended, then ideas and lines for their sprites
cd "$(dirname "$0")"; nice python3 -B art.py splashfix > raw-splashfix.log 2>&1
nice python3 -B art.py concept > raw-concept.log 2>&1; nice python3 -B art.py lines > raw-lines.log 2>&1; tail -qn 1 raw-concept.log raw-lines.log
