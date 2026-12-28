#!/usr/bin/env bash
cd "$(dirname "$0")"
./office.sh 1 "the clerk's archive: a wall of dark wooden pigeonholes behind a clerk's desk, with a green-shaded lamp, ink pots, string and a rolling ladder." &
./office.sh 2 "the busy editor's office: pigeonholes above a cluttered desk, bundles of papers tied with string stacked to the ceiling, a coffee mug, a coat on a hook, morning light through the blinds." &
./office.sh 3 "the cellar archive under the fort: a stone vault with iron-bound shelves, labelled years of bound papers going back into the dark, lanterns, dust in the light." &
wait
