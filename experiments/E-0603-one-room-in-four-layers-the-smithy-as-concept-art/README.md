---
id: E-0603
title: One room in four layers: the Smithy as concept art
date: 2026-12-20
status: done
type: lab
question: Does one room painted in four depth layers read clearly, with the worker behind the room foreground and the walker behind the corridor foreground?
verdict: Accepted (pt 1848). The four-layer room, the facade by Gate tier with varied bays, uneven columns and one art set for every company are the Hold's room concept, written into scene-art.md.
decisions: [D-1103]
commit:
---

## Question

The designer, verbatim (pt 1832): "as concept art i think its fine. Next: concept art for just one room. in particular the 4 layers thing." The four layers are pt 1822's, verbatim: "the room image, the room foreground (eg the cabbages), the "corridor", then the corridor foreground". Workers stand between the first two and walkers between the last two. It fails if the depth order does not read: a worker not half hidden by the room's foreground piece, or a walker not in front of it and behind the rail.

## Setup

The brief comes from the designer's points and v5's geometry, not from the Codex records (pt 1831). From `v5/src/web/hold/geom.ts`:
- a room is 480 × 270 (16:9);
- the corridor band covers the room's bottom 48 (18%);
- workers' feet are 50 above the floor line and walkers' 32;
- a merc is 140 high, about half the room.

The room is the **Smithy**, because the War Room, pt 1818's example, has no worker Job in `ledger.json`. The Smithy has its Smith.

`node prepare.mjs` writes three [prompts](prompts/) from the shared style files (Clean Cel B scenery, Shaded Mini F mercs):

| Id | Picture |
|---|---|
| A | The room as it looks in play: forge room, dragonkin smith behind the anvil, a woman walking the walkway, shins behind a flower-box rail |
| B | A layer breakdown sheet: the six pieces (room, worker, room foreground, corridor, walker, corridor foreground) pulled apart like stage flats, labelled, with a small stacked inset |
| C | Four frames of the same room: empty, worker, worker and walker, a new worker and walker. Room art stays, mercs change (pt 1812) |

A zero-context Opus reader checks the rendered prompts before drawing. `bash draw.sh <id>` makes one text-only `codex exec` image call on the ChatGPT subscription for each prompt, verbatim and opaque. Then come code checks (size, alpha, hashes) and one Haiku read on the result.

## Result

[Base screen concept art](https://claude.ai/artifact/7wM1UY2H9woDuXdiMBt5d7), tab "One room · 4 layers" (the page's source is E-0602's `page/index.html`) · Round 1: [A](samples/round-1/A.jpg) · [B](samples/round-1/B.jpg) · [C](samples/round-1/C.jpg)

Two zero-context readers went through the prompts before drawing. The first found:
- in A, the walker would cover the smith;
- in B, "panels" would draw boxed paintings, and six room-wide layers plus an inset would not fit;
- in C, the anvil had no place, the elf smith could not be at the forge and behind the anvil at once, and the walkway would read as more floor.

The second found:
- in C, the walkers could still cover the smiths;
- an open rail would hide no legs, and "raised" would float the walkway;
- in B, a cut-out has no corners for the guide lines, and the stack's angle clashed with the side view.

All were fixed in `prepare.mjs` before the draw.

3 of 3 calls fine, no re-rolls, 74 to 116 s, 1672 × 941 opaque RGB (`sha256sum -c sources.sha256`). One Haiku read per picture:

| | Depth order | Off the brief |
|---|---|---|
| A | The smith is hidden from the waist by the anvil, face clear. The walker overlaps only the anvil's left tip. The walkway is a separate wooden strip; the stone floor ends at 0.82 of the height. | **Her boots are drawn in front of the rail, not behind it.** The mercs stand 0.67 to 0.7 of the room's height. |
| B | Six layers in order, back to front. The labels read exactly "ROOM", "WORKER", "ROOM FOREGROUND", "CORRIDOR", "WALKER", "CORRIDOR FOREGROUND". Five are cut-outs; only the room has a backing. | The worker and walker are other characters than A's. |
| C | A 2×2 grid. Empty; the smith behind the anvil; the smith plus the walker, shins behind the rail; the elf at the trough plus the wolfman at the far left. The room is the same in all four. | The mercs stand 0.6 to 0.65 of the room's height. |

No lettering in A or C.

### Round 2: a smaller corridor foreground, two workers

The designer, verbatim (pt 1833): "the concept looks good. the corridor foreground is a bit too big i think, obscuring the room thing?", then "also demo with two workers". `prepare.mjs` (round 1's is `prepare-round-1.mjs`) gives v5's geometry as fractions of the frame:
- the room floor ends 0.82 down;
- a merc is about half the room, with workers' heads about a third of the way down;
- the corridor foreground, flowers included, stays inside the bottom seventh, no higher than a walker's ankles.

Two smiths: an elf at the quench trough and the dragonkin at the anvil, each behind their own piece at the floor's front edge.

| Id | Picture |
|---|---|
| A | A low edging plank with tiny geranium pots; two smiths and a walker |
| B | Sparse: a small flower box at the foot of each side pillar, the edge otherwise open; two smiths and a walker |
| C | 2×2 with the low edging: empty, one smith, two smiths, two smiths plus a walker |

A zero-context reader found five problems:
- "rail" would draw a waist-high balustrade, and the pots' flowers had no height limit;
- B's ankle-high barrel contradicted itself;
- "beyond the anvil" could put the walker behind it;
- no floor was left in front of the workers for their pieces;
- C's elf was not hidden from the waist down.

All were fixed before the draw. 3 of 3 calls fine, 180 to 213 s, 1672 × 941 opaque RGB.

[A](samples/round-2/A.jpg) · [B](samples/round-2/B.jpg) · [C](samples/round-2/C.jpg). One Haiku read measured them: a red-pixel scan for the foreground top (±2 px), and silhouettes by eye (about ±0.02).

| | Corridor foreground top | Covers the room or workers | Covers the walker's feet | Walker height | Workers |
|---|---|---|---|---|---|
| A | 0.86 | no | no, about 10 px clear | 0.53 | both hidden from about the hip, faces clear; heads 0.23 to 0.29 |
| B | 0.79 (the pillar boxes, at the sides) | no | no | 0.54 | the same |
| C | 0.82 (of each frame) | no (pot leaves touch the trough corner by about 5 px) | only in the last frame, a heel by 5 to 10 px | 0.54 | the same |

No lettering. The merc scale now matches v5 (0.52). The corridor foreground no longer hides the room, but at this size it barely overlaps the walkers, so the fourth layer's depth hardly shows.

### Round 3: work sprites with their own stations, a battle stage, four separators

Pt 1835 (verbatim there):
- a merc is about half the room, and rooms are drawn for three workers;
- work sprites are generic, each with its station inside the sprite ("the SPRITES can have anvils", "In the merc sprite");
- the room foreground may hang from above;
- the rail is fine if it covers only the corridor;
- rooms are battle stages (D-1224);
- four adjacent rooms in a 2×2 to find the room separator.

Measured first: 1,188 v5 work sprites are 0.78 as wide as tall (median; 0.65 to 0.99 for the middle 80%), so a 480-wide room fits about three 109-wide figures side by side. v5's posts spread over 0.22 to 0.78 of the width (`life.ts` postX).

`prepare.mjs` (rounds 1 and 2: `prepare-round-1.mjs`, `prepare-round-2.mjs`):

| Id | Picture |
|---|---|
| A | The Smithy: three workers, each at their own station inside the sprite (anvil, grindstone, bench vise). Low ingots and a bucket at the floor's front, chains and a lantern hanging above. The rail's top is level with the floor edge. A walker at the far right. |
| B | The same room as a raid stage: the room picture alone, no walkway, rail or foreground. Two mercs against two raiders, effects drawn. |
| C to F | The same 2×2 (Library and Infirmary over Smithy and Mess Hall). Only the separator line differs (checked by diff): C oak frame, D stone piers and shallow arches, E plaster facade with oak-framed openings, F thin iron-bound posts. |

A zero-context reader found six problems:
- in E, the walkway would move outside the wall;
- in D, a full round arch would shrink the room;
- in F, "told apart by colour" would repaint the rooms;
- in C, a beam under the bottom walkway and lanterns only in C;
- walkers would cover workers;
- in B, the raiders' hooded faces.

All were fixed. **A slip, recorded:** the first draw ran after `prepare.mjs` had failed on an unescaped apostrophe, so it drew the unfixed prompts. Those six are set aside, unused, in `raw/pics/round-3-unfixed/`. The six shown were redrawn from the fixed prompts after a check that each fix was in the files. 6 of 6 calls fine, 71 to 196 s, 1672 × 941 opaque RGB.

[A](samples/round-3/A.jpg) · [B](samples/round-3/B.jpg) · [C](samples/round-3/C.jpg) · [D](samples/round-3/D.jpg) · [E](samples/round-3/E.jpg) · [F](samples/round-3/F.jpg). One Haiku read:
- **A:** three workers, each at their own station. The foreground is under knee height or hangs above the heads, and covers no face or station. The rail tops out at the floor edge (y about 780 of 941). The walker's cloak overlaps the vise bench's right end. Workers are 0.44 and the walker 0.49 of the frame, about half the room.
- **B:** no walkway, rail or foreground; four fighters, faces bare; the arc, sparks, flash and dust are drawn; fighters about 0.4 of the frame.
- **C to F:** the right four rooms in each. The separators are drawn as asked (C also has corner braces). The walkways and rails are inside the bays in all four. No face covered. Beyond the separator, characters' hair and outfits and a few props vary between pictures; scale and rooms match. No lettering.

### Round 4: plaster facade, clear layers, foreground kept in combat

Pt 1836 (verbatim there):
- the plaster facade (round 3 E) is the separator;
- the foreground stays in combat;
- "in smithy you have bars of stuffs on the corridor foreground, is that part of the room foreground or not? i thought the room foreground layer sits BEHIND the corridor?"

Round 3's A said "along the front edge of the floor", which reads as on the walkway: Claude's wording.

`prepare.mjs` (rounds 1 to 3: `prepare-round-1.mjs` to `prepare-round-3.mjs`):

| Id | Picture |
|---|---|
| A | The plaster-framed Smithy. Seen very slightly from above, so a floor strip shows: workers at its back, iron bars and a bucket at its front, chains hanging. A raised boardwalk whose back lip hides the bars' bases. An ankle-high rail with bare planks above it. A walker in front of the bars. The facade in front of everything. |
| B | The seven layers pulled apart and labelled: Room, Workers, Room foreground, Corridor, Walker, Corridor foreground, Facade |
| C | The 2×2 in the plaster facade, laid out the same way in every opening |
| D | A raid with every layer kept: fighters on the boardwalk, in front of the room foreground, ankles behind the rail |

*Claude's, to confirm:* the facade as the front layer, and fighters on the boardwalk.

Two zero-context readers checked the prompts. The first found:
- a rail capped at the walkway's top could not hide walkers standing on that line;
- in a flat side view the room foreground would look as if it sat on the walkway (the very confusion the designer saw);
- nothing put a walker in front of a room-foreground piece;
- "a standing person" in D;
- C's cropped-edge wording.

The second found:
- the rail cap still let the rail fill the whole walkway band;
- a flush walkway cannot hide bases, so it became a raised boardwalk with a back lip;
- workers' heads a third of the way down put their feet inside the walkway (now a quarter);
- C's walkway scope;
- the raiders' style.

All were fixed before the draw. 4 of 4 calls fine, 96 to 110 s, 1672 × 941 opaque RGB.

[A](samples/round-4/A.jpg) · [B](samples/round-4/B.jpg) · [C](samples/round-4/C.jpg) · [D](samples/round-4/D.jpg). One Haiku read:
- **A:** the floor strip shows. The bars and bucket stand on it, bases at the boardwalk's back lip, reading as behind the walkway. A low rail with bare planks above it. The walker is in front of the bars, the rail across her ankles. Three workers at their own stations. The walker looks 0.6 to 0.7 of the opening's height, by eye.
- **B:** all seven labels spelled right, in order back to front.
- **C:** the right rooms in the facade, one boardwalk per storey. But the top storey has two walkers, the Mess Hall none, and no walker passes in front of a room-foreground piece.
- **D:** no workers; four fighters on the boardwalk, faces visible, effects drawn; every foreground layer kept. No clear floor strip shows behind the bars (smoke and fighters).
- No lettering in A, C or D.

### Round 5: the facade by Gate tier, no roof between storeys, basements

Pt 1838 (verbatim there): "the facade should follow gate upgrade tier", "the intermediary roof looks weird esp if ours is like 5 floors high?", "for the 2x2 have 2 above grouna dn2 undeground. probably different facade or same?"

The tiers follow the rooms' four-tier material ladder (E-0428 `art.mjs` MERC.ladder.above):
1. rough logs;
2. timber framing with whitewashed plaster;
3. blue-grey dressed stone with round arches;
4. carved stone, dark wood and gold.

The Gate's steps are the starting gate, Timber Gate, Stone Gatehouse and Grand Gate (`names.ts`). Between storeys runs a plain band with one beam; the only roof is on top.

| Id | Picture |
|---|---|
| A | The Smithy and Mess Hall above ground over the Brewery and Mine below. Tier 2 facade carried on below the ground line. |
| B | The same; underground facade of cut rock and earth with timber mine props (A and B differ only there, checked by diff) |
| C | The same Smithy in the four facade tiers, one frame each |
| D | Three bays, five storeys up and two down, the Gate mid ground floor |

A zero-context reader found:
- C's workers had no size or style (now "every worker and mercenary");
- A and B had no room for the roof (now "out of frame above");
- gate names would draw gate towers (now "facade tier n");
- "each opening" in C (now "the opening");
- D's bay shape and ground line;
- A's weak underground cue;
- "bare planks" read as a wall.

All were fixed before the draw. 4 of 4 calls fine, 100 to 278 s, 1672 × 941 opaque RGB.

[A](samples/round-5/A.jpg) · [B](samples/round-5/B.jpg) · [C](samples/round-5/C.jpg) · [D](samples/round-5/D.jpg). One Haiku read:
- **A:** the ground line is clear (grass over dark soil, one beam); no roof or ledge between storeys, the one roof on top; plaster carried on underground; the right rooms.
- **B:** timber props and lintels underground, but much of the wall between them is stone or brick rather than rough rock. The ground band has roots and stones. Beyond the basement facade, the Smithy and Mess Hall picked up stone and window detail.
- **C:** logs, timber and plaster, stone arch, carved stone with gold: one opening each, the same room and workers, stepping up clearly from plain to grand.
- **D:** three bays, five storeys up but **only one basement row** (two asked). No ledges between storeys, one roof, the Gate mid ground floor. The ground line is at 0.77. The underground is mostly timber and stone, with rock only at the sides.
- No lettering.

### Round 6: five columns, uneven, varied bays, basements in their own facade

Pt 1842 (verbatim there):
- "putting flag on each facade make it too repetitive. i think you want to have random facade variations too";
- "separating basement and upperground facade is best like in D";
- "make it 5 columns, ALSO, make it uneven".

*Claude's reading of "uneven":* columns of different heights and basement depths, with a roof on each column's top; B adds rooms of 2×1 and 1×2 (pt 1810).

| Id | Picture |
|---|---|
| A | Five columns, 2, 4, 5, 3 and 2 storeys up and 1, 2, 2, 1 and 0 down. Each column with its own roof. Bays vary (window, ivy, lantern, shield, crest, flower box, bare timber, shutter), banners on two only. Basements in dark timber and stone with mine props. The Gate mid ground floor. |
| B | The same, plus a Mess Hall two bays wide right of the Gate, a two-storey Dormitory in the left column and a Library two bays wide |
| C | Play zoom on the stepped top: three columns by three storeys, the middle roof out of frame |

A zero-context reader checked the geometry against the column heights (it holds). It found:
- C's 3×3 had no room for the middle roof (now out of frame);
- the storey band would split B's two-storey Dormitory;
- B's "fourth storey" could be miscounted.

All were fixed. A second apostrophe broke `prepare.mjs`, but the draw was chained on it this time, so nothing ran on stale prompts. 3 of 3 calls fine, 97 to 154 s, 1672 × 941 opaque RGB.

[A](samples/round-6/A.jpg) · [B](samples/round-6/B.jpg) · [C](samples/round-6/C.jpg). One Haiku read, counting storeys by eye at 1672 px:
- **A:** stepped skyline with a roof on each column, plain bands between storeys, bays varied, two banners (beside the Gate), basements in their own facade, the Gate in place. But the heights read 2, 5, 5, 4, 2 up and 1, 1, 1, 0, 0 down (asked 2, 4, 5, 3, 2 and 1, 2, 2, 1, 0).
- **B:** 2, 4, 5, 3, 2 up as asked, but 1, 1, 1, 0, 0 down. The two-storey Dormitory and the two-bay Library are as asked. **The Mess Hall is one bay, left of the Gate**, not two bays to its right.
- **C:** the steps as asked, with the middle roof out of frame. All six rooms as briefed. Three banners in view (asked two).
- No lettering.

### Round 7: a merc company and a thrall company

Pt 1845 (verbatim there):
- "by uneven i mean the player doesnt construct say the full 5 column of level 2 yet" (round 6 was right);
- "C is the closest to what we ant. in particular the facades are varied which is excellent";
- "pls have two variations now, one with mercs and one for thrall company".

| Id | Picture |
|---|---|
| A | Round 6 C's prompt unchanged, drawn again (merc company) |
| B | The same view for a company run on thralls. Rooms and Jobs from `ledger.json`: a Watchtower overseer and a Pillory Hall guard (mercs only), the Thrall Mess and Prison (no Job), thralls working the Laundry and Smithy. Its own facade (Claude's, as a scenario's own art set, pt 1808): soot-stained stone and tarred timber, bars, rings, torches, a hound crest, varying by bay, slate roofs. Thrall looks by unit-art.md section 5. |

A zero-context reader found:
- "standing in place" clashed with seated figures;
- "iron bars" was used three ways;
- the cell bars would hide the only prisoner;
- the pillory hall was crowded;
- the foreground pieces were not tied to rooms.

It also flagged likely content-filter wording (a "punisher" with a rod beside a woman locked by the neck, a chain to a collar, "attractive" next to restraints). These were written plainer before any draw: a guard with keys, the chain held between handler and thrall, a wrist cuff.

**A child-safety catch, recorded:** the first B passed the filter, but the Haiku read flagged the boardwalk thrall carrying the grain sack as reading closer to a boy than a man. It was taken off the page, kept unused in `raw/pics/round-7-flagged/`, and B was redrawn with the walker as "a bearded, broad-shouldered grown human man in his thirties" and "Every figure is a grown adult with an adult face and build". The redrawn B, checked figure by figure on 2-3× crops: no figure reads as a child or teen. Two women's faces (the thrall mess, the pillory) read as young adults (allowed: art.md section 3), for the designer's look.

3 calls fine (A 86 s, B 134 s and 127 s), 1672 × 941 opaque RGB. [A](samples/round-7/A.jpg) · [B](samples/round-7/B.jpg). The Haiku reads:
- **A:** the steps and roofs as briefed, the bays varied, but one red banner (asked two); all six rooms with their occupants; layers right; no lettering.
- **B:** the slate roofs step with the middle out of frame, though the one-and-two-storey steps are only roughly met. Grey stone and tarred timber, the bays varied, three dark red banners (asked two). All six rooms with their occupants and foregrounds. Restraints from none to heavy. Nothing sexual; a small scratch on the orc is the only blood. No lettering. It reads as a grimmer company than A at a glance.

### Round 8: three companies, one facade and one picture per building

Pt 1846 (verbatim there): "pls add three, merc, thrall, and merc ocmpany swith some thralls. also they probably use the same facade and room building simages though?" Round 7 B's own facade is dropped.

`prepare.mjs` writes A (mercs), B (thralls) and C (mercs with some thralls) from one template. Each building is one fixed string reused word for word. Checked by paragraph diff: the three differ only in the company line, the six cells' rooms and people, and the boardwalk walkers.

A zero-context reader found five problems before the draw:
- the facade features would land on random bays (now fixed per bay);
- the pillory scene could read sexual (now an upright pillory with the guard beside her; "overseers" for "masters"; a wrist cord in place of a collar);
- restrained women lacked adult cues;
- C's smithy was crowded (the thrall now carries ingots);
- some props and restraints had no position.

**Age catches, recorded.** The first draw's Haiku read, figure by figure on 2-3× crops, flagged three figures as possibly young:
- B: the elf in the pillory;
- C: the bucket-carrying thrall woman;
- A: the sleeper on the bunk, borderline.

None was shown. All three were set aside in `raw/pics/round-8-flagged/`. The fix went to the shared figure line, every woman "mature womanly figures and defined adult faces", every man "broad adult builds", plus stronger cues on the flagged figures. All three were redrawn.

The second read cleared A and C, but flagged B's catfolk man in the thrall mess (slight build). B was redrawn again with "a broad, muscular grown catfolk man ... stubble on his strong jaw" (the earlier B is in `raw/pics/round-8-flagged/second/`).

The third read: **every figure in B reads as an adult.** It still calls the restrained pillory elf's low neckline and torn trousers suggestive; she came out so despite "high-necked tunic and trousers". The art rules allow cleavage and torn clothes (art.md section 3, D-0907), so it is kept and left to the designer. The lesson went into art.md section 3 (*Claude's*).

8 calls, all fine, 94 to 191 s, 1672 × 941 opaque RGB. [A](samples/round-8/A.jpg) · [B](samples/round-8/B.jpg) · [C](samples/round-8/C.jpg). The Haiku reads:
- **All three:** the same facade, with the per-bay features in place (B's shield missing); all six rooms in each, with mercs and thralls as briefed.
- **A:** reads as a merc company.
- **B:** reads as clearly different.
- **C:** reads as A's sister company with thralls at work.
- No lettering (A's banner sigil is a borderline V shape).

## Verdict

Accepted (pt 1848): "ok looks fine". Eight rounds settled the room concept, now in [scene-art.md](../../docs/design/scene-art.md#for-the-rooms-when-they-are-redone):
- generic work sprites with their stations in the sprite, three workers a room, mercs half the room;
- the room foreground behind the corridor or hanging, a rail only over the corridor;
- a facade by the Gate's tier with varied bays, no roof between storeys, basements in their own facade;
- uneven columns while storeys are unbuilt;
- one art set for merc, thrall and mixed companies;
- the foreground kept in combat.

The method that made it reliable: two zero-context prompt readers before each draw, and one Haiku read that checks every figure's age on crops.

## Next

Done. Unruled, Claude's: the facade in front of walkers, and fighters on the boardwalk in a raid.
