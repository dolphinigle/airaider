---
id: E-0631
title: Dragonkin women, each given her own tail, clear skin on most
date: 2026-12-23
status: done
type: lab
question: Can every dragonkin woman have her own tail, and most of them clear skin, without touching what the designer likes?
verdict: 'Yes, on the second try: dragon tails heavy at the base and scaled, no spade or hook tip; clear skin on 214 of 304; approved.'
decisions: [D-1103]
commit:
---

## Question

The designer on twenty finished pictures: "their tails are all samey. and many has scales on their skins/necks, those should not be too many", "or make it much less noticable"; shares approved in D-1103 point 2097. Every prompt had said "a few scales and a thick scaled tail".

## Setup

- `people.txt`: all 304 women, one a line. One Opus agent reads them side by side and writes `cast.json` {id: tail type, thickness, tail phrase of 5 to 10 words, skin, scales}. Code only counts.
- `recast.py count|write|check|save`: Opus low mends `face` and `bodyText`; code takes the scale words out of the splash line and adds the few faint ones. Horns, hair, colours, wings, clothes and characters stay.
- E-0620 `write.py`: the race line now reads "human-skinned, with dragon horns and [her own tail]".
- All 162 finished pictures are drawn again (the designer: "yes you should redraw them all. but start with the table first").

## Result

- **Tails:** smooth 80, fins 52, blade or hook tip 48, spikes 37, flame or crystal tip 34, eastern tuft 32, spade 21; slim 171, medium 116, thick 17. No phrase twice, no job with one type three times. Twelve "horn tips" became "hook tips", so that nobody gets a real horn on the tail.
- **Skin:** clear 214, a faint touch in one place 75, one clear patch 15; none on neck, chest or face.
- Every prompt passes (304). Eight samples next to their old pictures (https://claude.ai/artifact/UQFW9Pnhop6GCd4VKdasAL): "most of the tails look like devil tails not dragon tails". The phrases had dropped "thick" and "scaled", and spade and hook tips are a devil's. Second try: heavy at the base, covered in scales, no spade or hook tip. The other 154 old pictures are kept in `/mnt/work/airaider-splash/redo/`.
- **Second try approved** ("ok good", D-1103 point 2116). One Opus agent rewrote all 304 phrases side by side (`cast.json`; `cast-1.json` keeps the slim ones), `recast.py retail` put them into the rows: smooth 93, spikes 58, plates 47, flame or crystal 34, crest 33, fur tuft 32, fins 7. Every prompt passes and names her tail. The run draws the other 296 after the men.
