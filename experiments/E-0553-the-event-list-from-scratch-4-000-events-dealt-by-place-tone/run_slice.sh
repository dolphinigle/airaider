#!/bin/bash
# E-0553: the pilot of the 1★ slice-of-life rule (point 1782): four 1★ slots a category, the whole process.
cd "$(dirname "$0")"
export TABLE_RUN=slice TABLE_PLAN=slice TABLE_WIDTH=1 TABLE_CALLS=6
python3 table.py write && python3 table.py dupes && python3 table.py check > /dev/null && python3 table.py read && python3 table.py fix && python3 table.py check | head -20
