---
id: E-0625
title: Dragonkin men with varied dragon features, and pillories drawn right
date: 2026-12-23
status: done           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Can every dragonkin man have a clearly different head, and can a pillory be worded so it is drawn right?
verdict: "Yes: smooth raked-back dragon horns, crocodile and lizard muzzles that jut out, no beaks, T-rex the only dinosaur; approved. A pillory needs its fixed wording and a Haiku look."
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer on the 72 samples of E-0621 (D-1103 point 2060): "pillories are often getting drawn wrong", "way too many have water dragon ears i think? pls check. the dragon features should vary more? (males only)", a tongue with no dog, a lump on an angry face, a third arm; "all good except dragonkin men. pls fix then pilot the dragonkin men, like 10". While it ran: wings for some, "same for the dragon girls", "you can also add dinosaurs", "but only the cool ones like trex", "no weird headed ones".

## Setup

- `heads.py plan|write|extras|rewrite|save`: Opus medium plans all the heads of a kind side by side (200 mercs, 105 thralls); Opus low writes them into the table's `face`, the splash `look` and the faces that named a lost part; `extras` picks dinosaurs, wings and the odd heads to change. The women get wings only.
- `plain_faces.py`: Opus low reads all four portraits of all 5,482 looks for lines that draw something else.
- `stocks.py`: fixed words for the two boards, 31 thralls; pose and kit fitted to them.
- `see.py dragon|stock|arms`: Haiku, three reads a picture. `pick.py`, `draw1.sh`: the pilot, 16 pictures, 6 redraws and 5 wording tests on the Codex subscription.

## Result

- **Before:** 202 of 305 men had horns and no other feature of the head. Fin ears or frills stood in about one text in ten, but Haiku saw them on 4 of 8 drawn men, one of them never written so: the image model adds them by itself.
- **After:** the plan has sides "smooth, no ears" on 248, fins on 12, small scaled ears on 31, a scale pattern on 119, a jaw feature on 125, no two dragons with the same horns; 30 dinosaurs; wings on 49 men and 49 women.
- **Pilot, ten men:** no fin ears by two reads of three on any. Horns still pull towards swept back in the drawing (text "curving forward" and "straight, like compass needles" both came out swept back); antlers and no horns drew as asked.
- **Dinosaurs:** first try Haiku said "monitor lizard"; naming the dinosaur in place of "a fully scaled anthro dragon" (now in E-0620 `write.py`) did not change its word. Open for the designer's eye.
- **Pillories:** "stock" drew two people holding a bar like a handle. The wrist plank drew right 4 of 4. The shoulder plank: 3 of 5, then with "his neck through a round hole in its middle" 2 of 3 (a seated woman unclear). So the review stays.
- **Portraits:** 1,627 of 21,928 lines (7%) named a prop, another's touch or a saying, and were rewritten.
- **The third arm:** Haiku missed it 3 of 3 when asked to count limbs, found it in 2 of 3 when made to trace every hand and sleeve at high effort. The 16 pilot pictures pass; the redrawn thrall master has one read of three that says a third sleeve.

Page: claude.ai/artifact/EJSAbCG9azD3oMp97vBnQM, tab "Dragonkin men".

**After the designer's look** ("the thrallmaster one has weird horns", the broadsword knight "extremely hot", the frost officer good, "stick with just trex"): `heads.py trex` gave the 24 other dinosaurs dragon heads again (one Opus medium call; nine horns set by the session in `horns-by-hand.json`, since the call still gave a nose horn, padlock shackles and a double pair). 6 T-rex men stay. Six more drawn (`pilot-2.json`): two arms on all, no fin ears, the map seller's plank right.

**Then** ("the wall gun artilleryman has very weird horns, good otherwise", "in general dont make them have weird horns", "like the tonic brewer horns is also weird"): `heads.py horns|lines` gave 198 of 299 dragon men one natural matched pair (swept back, ram, ibex, bull, antlers, one snapped); `check.py` finds no odd pair left. Three drawn (`pilot-3.json`), horns as asked, two arms each. The artilleryman was refused by the image filter ("violence") and is held; the same pose had drawn before.

The three are good ("esp. the iron buyer. that snout is what works"). **Then the snouts:** the brewer's was a beak (his text said "hawk-hooked") and the fossil digger's face was a man's (no prompt said the muzzle juts out). A first pass that would have changed 120 and more was stopped and undone ("the other snouts are fine too"). `heads.py snouts|snoutlines` changed 38; only the frost officer, who is liked, keeps a hooked one. `lips.py`: the six T-rex men, no teeth over a closed mouth. Six drawn (`pilot-4.json`). Checks by Haiku: `see.py head` saw teeth over closed lips in every read of the old T-rex and in none of the new three; it does **not** see a beak or a man-like face (tested on the two bad pictures), so `pair.py` compares old with new: the fossil digger's old face the more human in 6 of 6, the brewer's old snout the more beak-like in 4 of 6.

**Then the goat horns** ("way too many have that goat like horns", "thats not very dragon-ey"): 87 of 305 men had ram, ibex or gazelle horns, the shapes the "no weird horns" call had offered. `heads.py dragon` (one Opus medium call a kind), `lines`, `save`: 108 men (ridged and ringed ones too) got dragon horns; six rams stay. The prompt now says "dragon horns" for plain swept-back ones as well. Six drawn (`pilot-5.json`). `pair.py`, old against new: on the four who had goat horns the old picture is the goat-like one in 24 of 24 reads; the two who had plain horns, no difference. Two arms on all. The women's tables have curled or ram horns on 61 of 304: not touched, the designer passed their pictures; asked.

**Approved** ("looks good now"). "ensure theres one thats basically a muscular half naked dragonkin wielding a big weapon": the stone-axe warlord, drawn wielding his axe.
