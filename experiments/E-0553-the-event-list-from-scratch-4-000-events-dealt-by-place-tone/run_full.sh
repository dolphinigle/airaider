#!/bin/bash
# E-0553 phase 1, the full table (D-1103 points 1750-1770): write (one call at a time in a category, 13 categories side by side, 6 calls at once), the repeat check, code check, reader, fix (three passes at most).
cd "$(dirname "$0")"
export TABLE_RUN=full TABLE_PLAN=full TABLE_WIDTH=1 TABLE_CALLS=6 TABLE_SHARE=${TABLE_SHARE:-1}
python3 table.py write && python3 table.py dupes && python3 table.py check > /dev/null && python3 table.py read && python3 table.py fix && python3 table.py check | head -20
