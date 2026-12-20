---
id: E-0604
title: Shortlist victory music by quest location type
date: 2026-12-20
status: done
type: research
question: Which licensed victory fanfares fit each of the ten quest location types, so a win plays music for its location?
verdict: All 29 cleared candidates went into the game by terrain unheard (D-1103 point 1844); the designer tunes them in play.
decisions: [D-1103]
commit:
---

## Question

The designer (2026-12-20), verbatim: "the victory music variety is severley lacking. it should be increased. in particular best if the music depends on the locaiton, like how quest music depends on location". Today two cues play, PeriTune's *Result Celtic* A and B, alternating on every win (`library.json` "victory"). The [music authoring guide](../../v6/tools/music/README.md) says to bring a small listening shortlist before a bulk selection. This record holds that shortlist: candidates for each of the ten terrains, with licences checked, for the designer to hear and pick.

## Setup

A research agent searches the sources the catalog already credits (PeriTune CC BY 4.0, MusMus and YouFulca free terms, Alexander Nakarada, Juhani Junkala and the other CC BY / CC0 composers) for short victory fanfares, results jingles and stingers. Each candidate gets: terrain, title, artist, work page, direct download, licence with commercial game use and editing confirmed, length, and why it fits the terrain.

## Result

A research agent (Opus) found 30 candidates, three per terrain, each with its licence read on the work page, a measured length and a SHA-256: [shortlist.md](shortlist.md), [shortlist.json](shortlist.json). Nobody has listened yet; fit is judged from titles, tags and the composers' own labels, and the cut points from a loudness scan.

- **Strong:** stronghold, sanctum, ruins, settlement (stronghold and sanctum have spares, under "Also considered").
- **Thin:** otherworld (one calm piece, one tagged electronic), waterside (no true shanty victory jingle), mountains-frozen-north (only *Icy Level Up* is made for it), wastes (two need cuts, one is a guess).
- **Sources:** OpenGameArt gave 20 of the 30 (several composers already in the catalog); MusMus has a jingle category; PeriTune's usable short pieces are *Choir Chant* and *Healing* (of *Win1-3* only Win2 is orchestral, listed as a spare).
- **Licence notes:** SketchyLogic's *War of the Arcane* album is CC BY 3.0 on its OpenGameArt page, but its MP3 tags say CC BY-NC-SA 3.0 (its Jamendo release). The 11 SketchyLogic recordings already in the catalog come from the same ZIP, so this was a question for the shipped catalog too. The designer ruled them out (D-1103 point 1843): the 11, four NC-ND-tagged Bartmann hold tracks and candidate 16 are gone; every candidate's file tags are now checked too. Jonathan Shaw's ZIPs carry a licence PDF calling the grant "non-transferable" next to the page's CC BY 3.0 (the catalog already ships his tracks). Rejected: Zhelanov's *fanfare* (its author calls it almost the 20th Century Fox fanfare), anything CC BY-SA or GPL.

**Listening page:** `~/airaider-data/experiments/E-0604/listen.html` (open as file:///home/irvan/airaider-data/experiments/E-0604/listen.html): the 30 clips numbered 1-30, cut at the suggested points and evened to -16 LUFS, grouped by terrain.

## Verdict

The designer: "victory music just put, ill give feedbacks as i play" (D-1103 point 1844). All 29 candidates but SketchyLogic's (point 1843) are in `library.json` "victory" with their terrain, mastered by `prepare.py` (−16 LUFS on the part that plays, the shortlist's cuts and fade-outs) into the shared audio folder. Ruins has two cues, every other terrain three; the two *Result Celtic* cues stay for any place. Masters were staged in `~/airaider-data/experiments/E-0604/masters`.
