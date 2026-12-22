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

Rerun: `python3 cut.py && node check.mjs`.

Page: https://claude.ai/artifact/BZM3yjjbYj4iYPnfb9bYpR (slug `557f8b58-b8c4-4c21-8948-e8159986e12a`).

## Result

Faults found in v5 on the way:
- The bow plays an arrow landing at the moment it fires; nothing plays when the arrow lands. Every launcher does, so guns sound like the bow, and `shot-gun` is never played.
- `hit-bone` reaches its loudest crack about 0.4 s after the blow.

The designer's picks: waiting.

## Verdict

Open.
