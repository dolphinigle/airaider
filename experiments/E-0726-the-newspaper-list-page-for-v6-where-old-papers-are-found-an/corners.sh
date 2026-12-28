#!/usr/bin/env bash
cd "$(dirname "$0")"
./corner.sh 1 "Start from this: the company's own wooden printing press, resting between two weeks." &
./corner.sh 2 "Start from this: the archivist's corner, where the year's keepsakes from quests pile up until they are written about." &
./corner.sh 3 "The idea is yours. Think of ten, leave out a printing press and a pile of keepsakes, and draw the most charming one." &
./corner.sh 4 "The idea is yours. Think of ten, and draw the one that best shows how far the year has come, seven weeks of twelve, without a word or a number." &
wait
