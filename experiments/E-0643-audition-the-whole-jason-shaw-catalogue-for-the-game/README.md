---
id: E-0643
title: Audition the whole Jason Shaw catalogue for the game
date: 2026-12-23
status: running
type: research
question: Is only Go Not Gently this good, or is more of Jason Shaw's catalogue usable in the game, and where?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer (2026-12-24), verbatim: "jason shaw music is great. especially go not gently. any other of their music usable in our game? pls propose. pls scour their entire list and create an artifact with samples so i can check if its just this thats great or everything is great", then "and do check its license". This is the open half of FT-092.

53 of the 399 files on audionautix.com already ship, all in the hold. If the designer likes few of the proposals, the catalogue is spent and FT-092 closes; if they like most, the picks go into the hold, quest and victory pools. Lessons touched (findings.md): measure the audio, not only the title (sound picks); read a file's embedded licence tags, not only its page (E-0604); exploration wants a lead melody (E-0459).

## Setup

2026-12-24. `catalogue.py` read all 30 genre pages and New Stuff on audionautix.com: 399 files, 53 already shipped. `download.py` and `download_tail.py` fetched every file. `analyse.py` measured the 347 others (files not in the catalog, plus *Go Not Gently*'s own as the reference): embedded tags, tempo, pulse, timbre, and which of 90 shipped recordings (30 hold, 30 exploration, 30 battle) each sits nearest. `proposals.json` is Claude's pick, `build.py` cuts the samples (60 s for proposals, 30 s for the rest, evened to -18 dBFS), `pack.py` bundles them for `page/index.html`. Full files and samples: `/mnt/work/shaw-audition` (re-downloadable). Nobody on Claude's side can hear: the picks rest on his own genre and mood labels and the measurements, which do not separate a real orchestra from a synthesizer well.

## Result

- **Page (private):** https://claude.ai/artifact/BR2yCyMFShSL3o3dDhDzG2. 58 proposals in seven groups (closest to *Go Not Gently*, hold, exploration, caves and otherworld, epic battles, guitar battles, victory) and the other 283. Ratings (Love, OK, No) save to the page's database, collection `ratings`.
- **Left off the page:** three other cuts of shipped tracks (*In The Field*, *Walk In The Park*, *Running Waters*), the rock cut of *Dirt Road Traveler*, and *Cold Morning* (rejected, D-1103 point 1468).
- **License:** CC BY 4.0, commercial use yes, video games named in his FAQ; credit, link and change notice required; no standalone resale. No embedded tag says NC, ND or SA (checked in all 347; some older files say "Creative Commons 3.0"). 12 tracks name another composer (Hugh Shaw, Christopher Christofi, Mya Shaw, Rob Wood) and are not proposed.

## Verdict

Waiting for the designer's ratings.

## Next

Read the ratings, then add the picks by [the music guide](../../v6/tools/music/README.md) and close FT-092.
