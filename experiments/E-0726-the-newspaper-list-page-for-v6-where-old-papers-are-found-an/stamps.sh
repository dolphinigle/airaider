#!/usr/bin/env bash
cd "$(dirname "$0")"
./stamp.sh 1 "a plain rubber stamp in red ink: a heavy double frame round heavy letters, uneven where the ink ran thin, pressed over a corner of the story's picture." &
./stamp.sh 2 "a woodblock print in red ink by the paper's own woodcutter: the word on a carved banner with a small ringing alarm bell on it." &
./stamp.sh 3 "a big red wax seal with a fluttering red ribbon across it, the word on the ribbon in cream letters." &
./stamp.sh 4 "the whole story marked: the red stamp stands in a break at the top of a thick, rough border of red ink that somebody rolled around the entire story." &
wait
