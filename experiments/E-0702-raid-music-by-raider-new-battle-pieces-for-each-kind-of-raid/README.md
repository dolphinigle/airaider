---
id: E-0702
title: Raid music by raider: new battle pieces for each kind of raider
date: 2026-12-27
status: done
type: research
question: Which new, free-to-sell battle piece fits each kind of raider at the gates, now that PeriTune is used up?
verdict: "The designer picked by ear: nine raiders keep their piece, four get another, two share one, Grotesques goes to the eldritch places, Raeuber to the fort in winter; ready, not yet in the game."
decisions: [D-1103]
commit:
---

## Question

The designer (2026-12-27, D-1103 point 3071), verbatim: "raider at the gates should have different music dpeending on the raider." / "pls find more music, we already use all peritune or no?" Every raid played the stronghold's default, *Showdown of Misdeeds*. This finds a new recording for each raider: the six that raid on their own and the nine factions that come for a debt.

## Setup

- **PeriTune:** used up but for its newer terms. 390 of 476 works ship, 64 fit no scene (E-0489), 22 published since March 2026 were held back, and two came out since (*Emperor's Capital*, *Snowy Stroll*). The new terms allow a paid game if the files cannot be taken out directly, so an encrypted Godot package would clear them (FT-155).
- **Searched:** YouFulca's normal and boss battles (all), OpenGameArt by 30 raider words, PeriTune's new works, MusMus (left out: its terms do not allow a download that skips the site's advertisements), Maou Damashii (free for paid games, 300 game pieces, a few downloads a day; not used yet).
- **Kept:** CC0, CC BY and YouFulca's own terms, the licence read on the work's page and in the file's tags. Pieces of about 30 seconds were dropped.
- `measure.py` (length, loudness, how soon the fight is on), `yf_loops.py` (YouFulca's loop files and loop points), `add.py` (the catalogue rows), `stage.py` (masters outside the live game), `check_part.py` (the full check in parts), `small.py` (a small library for the Godot check), `page.py` (the listening page).

## Result

One recording a raider, all new to the game:

| Raider | Recording | By | Licence |
|---|---|---|---|
| Bandits | *Macaroni Western Battle* | YouFulca | YouFulca free game-music terms |
| Beasts | *Beast From Hell* | YouFulca | YouFulca free game-music terms |
| Greenskins | *Champion Fight* | Spring Spring | CC BY 4.0 |
| Slavers | *Grotesques Writhing in the Dark* | YouFulca | YouFulca free game-music terms |
| Soldiers | *The March of Devils Dome* | Eldritch Grim | CC0 1.0 |
| Tribesmen | *Song of the Kannagi* | YouFulca | YouFulca free game-music terms |
| Northern Jarldom | *Ragnarök* | William Hector | CC BY 4.0 |
| Western Kingdom | *Noble Excution* | YouFulca | YouFulca free game-music terms |
| Eastern Empire | *Ayakashi of the Purple Cherry* | YouFulca | YouFulca free game-music terms |
| Southern Isles | *Pirate's Orchestra* | Dizzy Crow | CC0 1.0 |
| Wolfkin Tribes | *Drums in the Deepwood* | Elyvilon | CC BY 4.0 |
| Catfolk Bazaar | *(Cinematic) Arabian Princess* | Clement Panchout | CC BY 4.0 |
| Elven Woods | *The Girl Who Inherits the Rapier* | YouFulca | YouFulca free game-music terms |
| Dragon Throne | *Decisive Battle with the Demon General* | YouFulca | YouFulca free game-music terms |
| Orc Horde | *March of the Horde* | William Hector | CC BY 4.0 |

**Nobody has listened yet:** the fit is judged from titles, tags, the composers' own descriptions and the measurements. **Listening page (local, since YouFulca's pieces may not go on a public listening page):** `raw/listen.html`, 35 numbered players, the first of each raider in the game, 20 alternatives. **The same page as a private artifact (2026-12-29, the designer asked):** https://claude.ai/artifact/W4nU91kL9UM3ZS7oq45TuJ, made by `artifact.py`, every piece at the same loudness and at most 2.5 minutes. Keep it private: YouFulca's terms.

**Checks:** all 15 masters at −14 LUFS and loud within the first 3 seconds; the orc march's quiet first 12 seconds are cut; YouFulca's eight play their composer's own loop. v5 typecheck, the music tests and the 18 catalogue tests pass. The Godot player, exported with all 15 raids and a small library, plays each raider's own piece with 0 errors (the full 3 GB library was not exported again: the computer was busy with the drawing). The full check of all 790 recordings (`check_part.py`, two halves) found 0 faults.

## Verdict

A raid now plays its raiders' own piece in v5 and in v6's player. The designer's ear decides the fit.

## The designer's picks by ear (2026-12-29, D-1103 points 3608, 3609)

| Raider | Now plays |
|---|---|
| Slavers | *Deadly Sins* (YouFulca) |
| Soldiers | *Fantasy Armies* (Alexandr Zhelanov, CC BY 3.0), already in the game (*Claude's pick*) |
| Greenskins | *Beast From Hell*, as the beasts |
| Southern Isles | *War on Water: Chapter 3* (yd, CC0 1.0) |
| Catfolk Bazaar | *Folk Arabian* (PeriTune, CC BY 4.0), already in the game (*Claude's pick*) |
| Orc Horde | *Drums in the Deepwood*, as the wolfkin (*Claude's pick*) |
| The other nine | as in the table above |

- **Eldritch places (all ten):** *Grotesques Writhing in the Dark* is their battle music. Two scores that only an eldritch place used go to the cultists' ruins and the devils' otherworld.
- **The fort:** *Raeuber* (Jan125, CC BY 4.0) in winter.
- **Rejected, never bring back:** The March of Devils Dome, Medieval: Battle, Little War March, War: Humans March, Champion Fight, Raiders March, The Grumpy Goblin, Blood Rage, A Knight's Challenge, Pirate's Orchestra, Arabian Princess, Epic Desert Boss, Here Be Dragons, The Fire Dragon, March of the Horde; *Raeuber* as a battle piece.
- **Liked, in reserve:** The Howling Wolf, SAMURAI BLADE.
- **Out for their terms (point 3609):** PeriTune's works from March 2026 on (*Relentless*, *Gilded Bazaar*, *Emperor's Capital*) may go in a paid game only if it is encrypted (https://peritune.com/about/). The designer does not want that. Bring no new piece with such terms.

**READY, NOT YET IN THE GAME:** waits for the designer's word that files may go into the shared `assets` folder. Everything is built and checked: `picks.py` writes `raw/library.json`, `raw/CREDITS.txt` beside it, the three new masters (`raid-youfulca-deadly`, `raid-war-on-water`, `hold-jan125-raeuber`) in `raw/masters`. With the new catalogue in place v5's typecheck, its music tests and the catalogue tests pass. To put it in: copy the three masters to `v6/apps/game/music/audio` and push the assets repo; copy the catalogue and credits, commit, push; update [music.md](../../docs/design/music.md) and the counts in the authoring guide (788 recordings, fort 394: winter 95); once folder 1 has pulled, `git rm` the five masters that are out (`raid-arabian-princess`, `-champion-fight`, `-march-of-devils-dome`, `-march-of-the-horde`, `-pirates-orchestra`).
