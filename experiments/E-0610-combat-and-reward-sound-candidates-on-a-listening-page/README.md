---
id: E-0610
title: Combat and reward sound candidates on a listening page
date: 2026-12-22
status: running
type: lab
question: Which free recordings make each weapon, spell landing and reward stand apart, to the designer's ear?
verdict:
decisions: []
commit:
---

## Question

D-1103 point 1955: free sounds only, the libraries already on disk; v5's sound "is about right in most places, just some will have to be distinguished"; combat "is the part thats the most unclear". The page proposes a structure for combat and candidates for the few sounds that need to stand apart. If the designer rejects most candidates, the free libraries miss those families; if the whole fight sounds muddy, the structure is wrong.

## Setup

- **What a blow plays today** (`v5/src/web/stage/beat.ts`): one of two swings, then the struck material and the force. The weapon's shape (blade, haft, point, flexible, unarmed, natural, launcher, thrown, focus, shield) is known there and never reaches the sound.
- **Proposed:** each weapon has its own swing and its own landing, over the struck material (quieter) and the force. A blocked blow keeps the metal and drops the weapon's landing. Spells keep their cast and gain a landing by element.
- `cut.py`: slots, candidates and layers. It takes the fullest single take of each file, starts impacts 50 ms before their loudest moment, levels candidates alike, and keeps today's files at the level v5 plays them. Writes `raw/clips.json` and `raw/page/index.html` from `page.html`.
- `check.mjs`: decodes every clip in Chromium, plays a blow, and measures today against proposed (normal blow on flesh: within 1.5 dB except the gun, 2.9 dB quieter).
- Candidates were picked by name and measurement. Nobody has listened to them. All are Kenney (CC0) or Sonniss GDC (royalty-free, commercial use, no credit).
- Kept from earlier rulings: the crit stays the medium hit (point 294).

- **Interface round (point 1960, the page's first tab; the fight tab waits).** `tunes.py` writes the reward tunes note by note and plays them on VSCO 2 Community Edition (real instrument recordings, CC0; 203 files fetched to the sound library's `vsco2-ce/`). Four rarity sets (harp and flute, brass, village band, wooden bars), each one rising call that grows over six rungs from about 0.7 s (Common) to 3.2 to 6.6 s (Mythic), all in D major. Three prestige tunes and three week's end tunes (a fourth to seventh in the third round) the same way, plus two found CC0 fanfares (OpenGameArt: celestialghost8's Victory, just-a-random-fanfare). Checked by measurement only: each instrument in its real range, samples retuned, every tune ending on its home chord.
- Back, assign, take off, squad, relic, hire, build and decline: Kenney and Sonniss candidates against today's.
- `check-ui.mjs`: every button of the interface tab plays, picks reach the text box and survive a reload, nothing overflows at 1200, 700 and 390 px.

Rerun: `python3 tunes.py && python3 mixes.py && python3 cut.py && node check.mjs && node check-ui.mjs`.

Page: https://claude.ai/artifact/BZM3yjjbYj4iYPnfb9bYpR (slug `557f8b58-b8c4-4c21-8948-e8159986e12a`).

## Result

Faults found in v5 on the way:
- The bow plays an arrow landing at the moment it fires; nothing plays when the arrow lands. Every launcher does, so guns sound like the bow, and `shot-gun` is never played.
- `hit-bone` reaches its loudest crack about 0.4 s after the blow.

- Opening a box plays no rarity sound at all (`BoxReveal.tsx`): the same chime as a passed check once every card is turned, or the level-up sound when the best find is Epic or better. The four `loot-*` sounds play for quest loot, and each comes from an unrelated pack.
- Assigning, taking off, joining the squad and giving a relic all play the one `drop` thud; back and cancel have no sound of their own.

The designer's picks, first round (point 1960): level up, main button and new blueprint stay as today; paying gold is B (coins into a leather pouch); prestige: none fits, wants a short celebration tune; rarity sounds all bad, wants more; week's end not great; a back sound and assignment sounds are missing.

Second round (point 1968): rarity set A (harp and flute), prestige A (brass march), back A (short tick), take off C (leather let go), join the squad D (strap, then clasp), build or upgrade A (two hammer blows on wood), decline or dismiss D (dull knock). None fits: end of week, put on a job, give a relic, hire.

The eight settled sounds (these seven and paying gold) are in v5: `cut.py` writes them as new files (`v6-*.ogg` in the sound library's `picked/`) and `final.json`, `v5/scripts/port-sounds.mjs` adds them to the game's table, `v5/test/gui/ui-sounds.mjs` hears them in play. A box now sounds each find's rarity as its card turns; a tune cuts the one before it and lowers the music while it plays.

Third round: 20 new candidates for the four that did not fit, leaning to real hand-made sounds, harp and horn. Picks (point 1972): put on a job B (a game piece set on a board), give a relic C (harp and a small bell); end of week and hire: none fits.

Fourth round (point 1972; `mixes.py`): 46 new candidates. Asked for: end of week (gong, clock ticking), hire, and captives (into the pens, made a thrall, won over). Found by going through every command and event of v5, sharing a plain click or notice today: raising a skill's star, a death or departure, bad news, delivering a side quest, picking a quest, the week's paper. The gongs, clocks, cuffs, chains, anvil, keys and paper are BigSoundBank recordings (bigsoundbank.com, CC0; the sound library's `bigsoundbank/`, its README names each file).

Fourth round's picks (point 1980, all in v5 but the last): end of week E, hire D, into the pens D, made a thrall D, won over D, skill star D, someone leaves C, bad news B, pick a quest A, the week's paper B; deliver a side quest: none fits. Also ruled: the Prestige march only at a new tier, the small rungs' popup removed; Common and Uncommon finds one or two soft harp notes, no longer a tune; Back rejected in play; spending gold always sounds as coins; buying an upgrade keeps its earlier sound, not the hammer.

Fifth round (point 1980; `mixes.py`): six sounds for delivering a side quest, and six for Back made from the standard button's click and its relatives, shown as pairs of buttons (standard, Back) to press one after the other. Result (point 1981): Back A, the button sound lower; delivering, none fits: it pays gold, so it plays the gold sound. The interface sounds are settled; fights are next.

Moments that take an already picked sound: a ticket's card turns to its rarity's tune; a relic taken off, a lesson stopped and a thrall sent back to the pens play take off; a lesson started and a room, stair or decoration set down play put on a job. Found on the way: the "rare find" notice played the rare tune before the ticket's cards had turned (silenced then), and the Prestige march could start again when the game state refreshed (fixed).

Sources of the sounds the designer called good: click is Kenney UI Audio; main button, toggle, open and close are Kenney Interface Sounds; blueprint is Cinematic Sound Design's User Interface pack (Sonniss GDC 2026); level up is Epic Stock Media's Anime Game (Sonniss GDC 2026).

## Verdict

Open.
