---
id: E-0605
title: Hold concept: decorations, ladders and the panorama, then the nine finals
date: 2026-12-20
status: running           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: How are the Hold's player-placed decorations, its ladders between storeys and its panorama drawn, so the nine final concept pictures (full base, 2 × 3 zoom, one room, for three companies) can be made?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer reopened the accepted room concept (pt 1849, reopening pt 1848): it lacks the player-placed decorations, the ladders between storeys and the panorama. The phase ends in nine FINAL concept pictures: a full base view, a zoom on 2 × 3 rooms and one single room, each for a merc company, a thrall company and a mixed company.

Settled going in: decorations are trophies, Prestige rewards for now (pt 830), on the sprite settings (pt 1804), placed on walkways (D-1220); the stairs ("ladders") link storeys and slide along a floor on the Decorate layer (pt 1226); the panorama is one painted land per biome (13) in four seasons, the sky and the weather in code (D-1200, D-1206); the room concept of [E-0603](../E-0603-one-room-in-four-layers-the-smithy-as-concept-art/README.md) (scene-art.md). Codex records are history, not a source (pt 1831).

## Setup

Method as E-0602/E-0603: `prepare.mjs` writes `prompts/`, `draw.sh <id>` draws one picture text-only on the Codex subscription (gpt-6.2-sol, low reasoning, opaque); two zero-context Opus readers on every prompt before drawing; size, alpha and sha256 checks in code; one Haiku vision read per picture with a figure-by-figure age check. Pictures go on the Base screen concept art page (artifact 7wM1UY2H9woDuXdiMBt5d7).

**Round 1** (Claude's three ways, for the designer to pick and mix), in the mixed company's zoom (three columns, the Gate bottom middle, uneven heights, the yard below):
- A, keep the rooms clear: narrow upright ladders inside a bay through a hatch in the boardwalk above; small trophies (at most waist high) on the boardwalks.
- B, lived-in boardwalks: diagonal stair flights inside the bays (v5's shape); trophies as tall as a walker on the boardwalks.
- C, outside the bays: ladders fixed to the facade piers; big trophies in the yard and on a roof, boardwalks bare.
- P1, P2, P3, the panorama: the whole fort (five uneven columns, basements cut into the earth) with its land in three distances, hills in summer, hills in winter, desert in summer.

## Result

**Round 1** (`samples/round-1/`, page tabs "Ladders and trophies" and "Panorama", version 1797770612-bf76). Two Opus readers per draft, two drafts: the first had ladders leading into roofs (the columns they stood in had no storey above), the middle roof unplaced, the road arriving from behind a wall, comma chains that multiply figures; all fixed before drawing. Six pictures, all 1672 × 941 opaque, distinct.
- A: both ladders join real storeys (mess hall to library, prison to war room); the knee-high trophies read; the beast skull came out on the wall, not on a post.
- B: both stair flights join real storeys and cover about a third of their bay; the tall trophies stand at the edges and hide no worker.
- C: the outside ladder runs past the boardwalks and its top stops in the air: the weak point of ladders outside the facade, since the boardwalks sit behind it. Big yard trophies read and hide nothing.
- P1, P2, P3: five uneven columns, basements in an earth cross-section, the land in three distances to both edges, the road through the Gate's arch. Above-ground ladders were dropped in P1 and P2 (drawn only below ground); P3 drew them everywhere, and the one-storey shed's ladder runs into its ceiling. P2 kept snow outside the rooms. The model added thrall-discipline scenes in basements (P1: a merc with a whip over three kneeling captives).
- Age: Haiku flagged soft faces (A and B's bucket thrall, B's war-room woman; P1's three kneeling captives; P2's three women); every one re-checked at 5× reads clearly adult. No text or interface in any.

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.

**Round 2** (pt 1852; `prepare.mjs`, `samples/round-2/`, page tab "Corridors, ladders, weather", version 1797772050-f848). Round 1 had no corridor (the designer; a Haiku comparison found every storey drawn as a balcony rail inside each room, even round 8's upper storeys), because the prompt put the boardwalk in "the bottom fifth of the opening". Round 2 makes the corridor its own band: one plank walkway per storey running across the piers, the only band between storeys. Ladders as round 1 A on every storey link; trophies in two sizes; the full fort in the hills in four weathers, the land in three layers.
- Z: one railed deck per storey across the piers (not balconies); both ladders reach a deck at each end; the bucket thrall again walks the yard, nobody on a ladder; all adult.
- F1, F4: a deck on every storey, basements too; ladders link the storeys; weather kept off the rooms; all adult on 16 tiles at 4×. Each drew a cross symbol in the infirmary (F1 a white cross on a red banner, F4 a red cross armband): a protected emblem, kept out of later briefs.
- F2, F3: drawn three times. The first two of each had figures read as young (a short grey-haired walker; slim patrol guards about 85–90% height; a short cloaked figure), plus bare earth inside the fort. The fix went into every full view: one or two broad-built adults a room, all of one height, no slim, slight or short figures, burly walkers; every basement room finished with a back wall; the infirmary marked by cots and herbs only. The third draws are clean on 16 tiles; F3's top tower deck came out as a bare ledge.
- Flagged draws kept in raw/pics/round-2-flagged.

**Round 3** (pt 1853; `prepare.mjs`, `samples/round-3/`, page tab "Stairs and decorations", version 1797774358-99b3). Stairs, never ladders, two ways: A foreground flights as v5 (broad, gently slanting, resting on one corridor's deck and landing on the next through gaps in the rails, covering part of a room); B a narrow stair room, closed by the facade but for a dark doorway on each storey. Decorations are v5's catalogue pieces on the corridors' decks at the front edge.
- ZA: real flights with treads and a rail, a thrall climbing; the corridor breaks where a flight crosses it; the ground floor came out as plain floor. All adult.
- ZB: second draw. The first showed the stairs inside the shaft and drew the bucket thrall at 43% of the cook's height (adult face, child scale). The fix: doorways that show only darkness, the walker standing on the deck in front of the doorway as tall as the smith. Second draw: dark doorways, all adult (the thrall at about 85% of the cook).
- FA: drawn twice; both times the model drew only some flights (the second four of five, leaving the top two storeys joined only to each other). All adult on 16 tiles. Taken as the image model's limit at full-fort scale, not the design's: the engine places one flight per link.
- FB: second draw. The first showed stairs in the doorways, had a short bald worker and a kneeling woman read as young, a red-cross armband and a cross on a shield. The fix, into every full view: every figure stands upright (none sits, kneels or crouches), a sickroom whose healer wears a plain white apron, shields and banners bear only beast emblems. Second draw clean.
- Decorations: the readers saw the palm, bust, weapon rack, chest and lemon tree, mostly standing on the decks just behind the rails rather than on the front edge.
- Flagged draws kept in raw/pics/round-3-flagged.

**Finals** (pts 1856, 1857; `prepare-finals.mjs`, `draw-final.sh`, `prompts/final/`). The finished base concept: the whole base zoomed out, scene only, a merc (M), thrall (T) and mixed (X) company at tiers 1-4, one season a tier, the fort growing with the tier (Claude's), one template. Two Opus readers: room counts and stair links all held; fixed before drawing: captives "sat" against the standing rule, the thrall line in the merc-only prompts, the healer line and work lines naming rooms not built, the races named only for mercs, X1 nearly M1 (now Kitchen and Laundry above ground), a banner colour per company (M red with a gold wolf, T black with a white bull and iron window grilles, X blue with a silver stag), repeats as "another".
- First pass (raw/pics/final-first): twelve drawn; Haiku per picture on 16 tiles at 4×. Clean: M2, T1, T2, X3. Age flags (a figure that could read young): M1 (a slim catgirl, a small man on a stair), M3 (a short red-caped man), T4 (a slim small catgirl), X1 (a silver catgirl, round face, read as a teen), X2 (a short round-faced man), X4 (a small slim cloaked figure); edge cases in M4 and T3 (seated or crouched catgirls). Not SFW: T4 a bare-chested woman in the Bathhouse, X2 a bare-chested captive woman, X4 a nearly topless woman. Symbols: M1 a white cross on a medicine box, M3 a gold cross-like ornament on the Reliquary altar.
- The fix into the one template (all twelve redrawn on it, so the set comes from one brief): no catfolk in the whole-base views (catgirls drew most of the young reads at this size), no round childlike faces, every woman's top covers her chest, the Bathhouse replaced by a Guild Hall, the Infirmary's medicine chests plain wood.
- Second pass (all twelve on the fixed brief) and the redraws after it. Haiku per picture, then 6× close crops of every doubtful figure, then a last full-coverage pass: overlapping 3× tiles edge to edge (7 × 4 a picture), because the first tiles covered only the frame's middle and the model draws the fort wider than asked, so outer rooms went unchecked. Failures and fixes, each into the one template:
  - furry women ("wolfmen furry all over, men and women" gave a furry wolf woman): wolfmen are always men;
  - captive and thrall women bare or in a strap only (T1, T2, X2, X3, M4's miner): captives wear plain knee-length linen shifts, every woman a full tunic, shirt or bodice, a thrall woman in rags a ragged tunic;
  - slim elves read young (M3): elf women tall and full-figured, elf men broad;
  - dragon-snouted dragonkin women (M1, M2, M3): dragonkin men fully scaled, dragonkin women human faces with horns, a tail and a few scales; every woman has a human face.
- Final set (`samples/final/`, page tabs "Final: merc / thrall / mixed company", version 1797777556-47e2): all twelve PASS the full-coverage check (no young reads, no bare chests, no animal-headed women, no crosses, letters or interface). Drawn on: M1, M2, M3 the last brief; T2, T3, T4 one line short of it (the dragonkin line); M4, T1 two short (also the captive shifts and full tunics); X2, X3 three short (also the elf line); X1, X4 four short (also the wolfmen line). Each passes the same final check; `prompts/final/` holds the last brief. Every rejected draw is kept in raw/pics/final-first and raw/pics/final-flagged.

**Merc round 2** (pt 1858; `samples/merc-2/`, page tab "Merc, round 2", version 1797779950-09a3). The designer on the merc finals: rooms too narrow; the Mine and bedroom striking, the Library blurred brown; add a Farm and Pasture (ground floor only) and windows; the road through the Gate doesn't match the land. Brief changes (two Opus readers): each room its own vivid colour and light with no two neighbours alike and no repeated room, the Library deep purple with red, green and blue books under a cool lamp, browns replaced (red crates and yellow sacks, a green workbench, copper on teal); real buildings added (Salon, Atelier, Apothecary, Scriptorium, Training Pit, Contracts Office); the fort's width and height in the frame stated per tier so bays stay 16:9; the Farm and Pasture on the ground floor, seasonal; windows in most rooms; the land through the arch the same land, its road running on, the horizon low; facade variations on the piers only; T1 builds all five columns.
- Result: bays about 1.3:1 at T1, 1.65:1 at T2, 2:1 at T3 and about 2.4:1 at T4 (the image model stretches a short fort's storeys to fill the frame); every room its own colour, none plain brown; Farm and Pasture with the season; windows in most rooms. The Gate's view still sets its own low horizon under the far mountains: in a side cut-away the land behind has one horizon, and the arch at ground level can only show the near fields, so a true match needs the whole horizon at the arch (the designer's call).
- Taken out after failing checks: the Infirmary (a red cross on the healer, twice), the Shrine and Reliquary (altars with cross-shaped swords and sunbursts); dragonkin become men only in the whole-base views (dragonkin women came out with scaled or snouted heads three times despite a human-face line). M3 is from before the Infirmary swap and passed. All four pass the full-coverage safety check.

**Merc round 3** (pt 1859; `samples/merc-3/`, page tab "Merc, round 3", version 1797781050-24af). The designer: vivid is good; the Farm, Pasture and Gate backgrounds still don't match the panorama; no upgrade T1 to T4 in those rooms; rooms still not wide enough (fit three mercs), the fort to cover the width with small margins, the panorama seen through the windows. Brief (two Opus readers): the fort spans nearly the whole width; bays at least 2:1, wide enough for three; one landscape behind the whole fort, its horizon one straight line at the Gate arch's top, the second storey's windows showing the peaks and higher windows only sky; per-tier furniture plus per-tier details for the recurring rooms and for the Farm (plot, trellises, raised beds, greenhouse), Pasture (stick pen, timber pen, stone stable, carved stable) and Gate (torch, lanterns, portcullis, gilded portcullis); stairs moved off the Farm and Pasture; T1 builds four columns two storeys high.
- Single pictures: the fort spans 96-99% of the width, bays 1.6:1 (T1) to 2.3:1 (T4), none brown; safety PASS for M1-M3, M4 FAIL (a candelabra with a cross-shaped top). The openings still show different horizons (only M3 roughly continuous): one picture call paints each opening as its own small landscape.
- Composite pilot (`prompts/comp/`, `draw-comp*.sh`, raw/pics/comp): the landscape painted alone (L1, horizon at the middle) and the fort drawn on a transparent background (transparent_background true; 27.5% see-through: sky, margins, windows, the Farm's, Pasture's and Gate's backs), laid together in code with the landscape's horizon set just below the top of the Gate opening (found from the alpha). One field and one horizon through every opening; safety PASS; no halos seen. Left: the fort now runs to the frame edges and sits on a hard dirt slab; bays 1.4:1 in this draw.
