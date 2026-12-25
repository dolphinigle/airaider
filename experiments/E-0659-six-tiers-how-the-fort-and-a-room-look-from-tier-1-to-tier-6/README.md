---
id: E-0659
title: Six tiers: how the fort and a room look from tier 1 to tier 6
date: 2026-12-25
status: done
type: lab
question: What do tiers 1 to 6 look like, on the whole fort and in a room, so that each step reads as better and the place stays the same?
verdict: Upgrading one picture through the tiers was rejected (all the same); each tier is drawn on its own, with one line for the kind of place it is; waits for the designer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer (D-1103 point 2348): v6 has six tiers, and their look comes before the tier names. Tiers 1 to 4 of the whole fort are accepted (pt 1864), the foyer in all six (pt 2298). Open: the fort at 5 and 6, and whether one room can climb all six and stay itself, a warm public room and a frightening one.

## Setup

`six.py` writes the prompts and `jobs.txt`; `draw.sh <id> <refs>` draws (Codex subscription). Every picture is drawn from its accepted one as the anchor: the Tavern from tier 3 (E-0651 T3q1), the Torture Chamber from tier 4 (T4n2), the fort from tier 4 (E-0605, mixed company); the tier's materials from the fort picture (1 to 4) or the foyer (5, 6). The ladder of materials is the accepted one: logs; timber and plaster; stone; carved stone, dark wood and gold; white marble and gold; dark enchanted marble, silver and pale-blue light. The Torture Chamber has its own underground version of it (*Claude's*): earth; brick; stone; accepted; black marble and brass; enchanted dark marble with blue fire.

## Result

Pictures: `samples/` (`fort`, `tavern`, `torture`, T1 to T6; accepted ones: fort 1 to 4, Tavern 3, Torture Chamber 4), on the page's Six tiers tab (https://claude.ai/artifact/PKphysBF8zMGtkn2DPH1HQ). 21 drawings, 12 of them used, none refused; read by Haiku.

- **Same place in every tier:** yes, all three. Drawing each tier from the accepted picture keeps the layout.
- **Round 1, material only:** "recolors of one template", 6 of 10 distinct. Tier 6 came out gloomy: the Tavern 33% light, 36% colour; the fort cold grey, poorer than tier 5.
- **Round 2** (`b`, `c`): tier 1 lacks things (a bar of planks on barrels), 5 and 6 add one (a wine fountain; floating tankards, a dragon in the fire), tier 6 is told to be joyful. The Tavern 6 then 41% light, "the grandest", not gloomy; the fort 6 green marble, silver, floating crystals.
- **Distinct:** Tavern 6, Torture Chamber 7, fort 6 of 10.
- **Weak steps left, both at accepted pictures:** Tavern 2 to 3 (3 is the plainest; a full-stone 3, `T3c`, fits worse and has beams) and Torture Chamber 3 to 4 (the cracked, rusted 4 reads as decay beside a clean 3). Fort 3 to 4 is the weakest there.
- **Traps:** log props below ground bring a roof of logs ("its top edge cuts straight through the earth wall" cured it).
- Haiku found one torturer's sprite (the kneeling dark silhouette under a hand) could be read as sexual; the page shows the rooms empty. For the designer.

**The designer's verdict on rounds 1 and 2 (pt 2354): rejected.** "it looks absoolutely the same now just difefernt seatings etc." Haiku's "same place in every tier: yes" was the fault, not the success.

**Round 3** (`free.py`, `prompts/free/`): each tier from its own short prompt, no picture attached but a measure (a bare wall and floor with five of our people), "invent the room yourself". New rooms, but the tool fell back to one layout: something left, fire in the middle, something right. Different by Haiku: Torture Chambers 4 of 10, Taverns 6.

**Round 4:** one line a tier for the KIND of place (alehouse on two floors, garden pavilion; cave, kiln cellar, drowned cistern, theatre, island before a chasm), everything else left open. Haiku 5 to 6, but each now has a centrepiece of its own. The fort at 5 and 6 from words alone (`freefort.py`): 7.

**People:** Haiku placed three in each room, one room at a time (`place.py`; E-0651's numbered dots). The torturers' work poses hold kneeling silhouettes that Haiku reads as sexual, one as a child: the page shows them standing instead (`stand.py`). **For the designer: those silhouettes should be redrawn or dropped.**

**Used** (`samples/`, empty rooms; `raw/page/` with people): Tavern 1, 2b, accepted 3, 4, 5b, 6; Torture Chamber 1b, 2b, 3b, accepted 4, 5b, 6b; fort accepted 1 to 4, free 5 and 6.

**Stopped by the usage limit** of the Codex subscription (until 2026-12-30 16:20). The prompts are ready, `jobs5.txt`: ceilings to paint out of Tavern 2, Torture Chamber 1, 2, 3 (cropping does not cure them); another Tavern 4 (now close to 5, both with a raised bar in the middle); `free/fort-T5b`, `fort-T6b` (6 has a healer with a red cross on the arm).

## Verdict

A drawing of its own for each tier, with one line for the kind of place. Waits for the designer.
