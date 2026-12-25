#!/bin/bash
# Cuts every sheet again; the 2-star picture is also saved with 1 star's grey hem.  ./one.sh
cd "$(dirname "$0")"
nice -n 19 python3 cut.py $(cut -d' ' -f1 raw/logs/recut-cov.txt) > raw/logs/one-cov.txt 2>&1
nice -n 19 python3 open_cut.py $(cut -d' ' -f1 raw/logs/recut-open.txt | grep -E "fly|cloth") {ranged,negotiation,catfolk,eastern-human}-left > raw/logs/one-open.txt 2>&1
rm -f raw/open/*-[2345]-seat.webp
echo done $(wc -l < raw/logs/one-cov.txt) $(wc -l < raw/logs/one-open.txt)
