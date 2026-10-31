---
id: E-0031
title: v5 relic slots: which rooms want Furniture, and what a merc's bedroom wants
date: 2026-10-31
status: done           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Do the relic qualities (D-0299) give each room and each merc's bedroom a sensible, varied set of Furniture wants, and can the game AI pick a merc's bedroom wants from the card?
verdict: The qualities read clearly and the wants follow the card, but the AI picks the safe quality (Sturdy, Craftsmanship) and always the race's Style; one random quality and a less certain race Style are proposed.
decisions: [D-0299]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer (2026-10-31): "ok test what rooms want furniture, and what kind of qualities it will like. in particular merc bedrooms -- the \"wants\" will depend on the merc. so can try making a merc card then based on that the furniture slot for that merc room." The quality list is D-0299's: Elements (Fiery, Icy, Thunder, Holy, Dark), 11 Styles, Ornate, Craftsmanship, Enchanted, and Furniture's own Sturdy. The list is wrong if the wants come out generic (every merc wants the same), or if the AI misreads a name.

## Setup

- Round 2: `prompt2.md`, `node run2.mjs 1` (seed 1): the engine deals 3 Styles (the race's own + 2 random) and 4 of the other qualities; the AI picks 1 Style + 2 → `samples/wants2-seed1.txt`.
- `cards.txt`: 8 merc cards made by hand to D-0298 (race, background, traits, skills), spread over the races and personalities.
- `prompt.md`: the AI picks 3 bedroom-Furniture wants from the full list, with a reason. `node run.mjs 2` runs it on **gpt-6-luna** (the game model; a mistake: the designer ruled that tests use Haiku or Sonnet stand-ins, so rerun with those), 2 runs per card, 16 calls in all → `samples/wants.txt`.
- Rooms other than bedrooms: pen and paper (Claude).

## Result

**Round 1, the AI picks from the full list** (`samples/wants.txt`):

| Merc | Wants (both runs) |
|---|---|
| Brann, northern quarryman | Sturdy, Rustic, Martial ×2 |
| Sefa, catfolk performer | Ornate, Elven, Enchanted ×2 |
| Ithil, elf scholar, Frost | Elven, Icy, Enchanted ×2 |
| Grakka, orc pit fighter | Fiery, Martial, Sturdy / Martial, Sturdy, Tribal |
| Aldric, western monk, Holy | Holy, Martial, Rustic / Holy, Martial, Sturdy |
| Ryo, eastern artisan | Japanese, Craftsmanship, Sturdy ×2 |
| Khaz, dragonkin merchant, Fire | Fiery, Ornate, Sturdy ×2 |
| Mara, wolfkin hunter | Rustic, Sturdy, Tribal ×2 |

- **Every name was read right**, with no context, and every pick has a sensible reason that comes from the card (race, background, magic, personality).
- **Sturdy is the safe pick:** 6 of 8 mercs want it, for "a mercenary's life". Martial comes next (4 of 8). As in E-0030, the AI keeps taking the safe choice.
- **Two Styles in one slot** (Brann Rustic + Martial, Mara Rustic + Tribal, Grakka Martial + Tribal). A relic has at most one Style, so no relic can meet both.
- **Arabesque and Ancient were never picked.** The catfolk performer got Elven ("graceful"), and the dragonkin got Fiery, not Ancient. The prompt doesn't show the race links (engine data).
- The same card gives the same wants every run, which is right for a merc's fixed taste.

**Round 2, the engine deals and the AI picks 1 Style + 2 qualities** (`samples/wants2-seed1.txt`):

| Merc | Dealt Styles | Wants |
|---|---|---|
| Brann | Rustic, Classical, Japanese | Rustic, Craftsmanship, Dark |
| Sefa | Arabesque, Elven, Medieval | Arabesque, Enchanted, Craftsmanship |
| Ithil | Martial, Rustic, Elven | Elven, Sturdy, Dark |
| Grakka | Martial, Elven, Japanese | Martial, Sturdy, Craftsmanship |
| Aldric | Classical, Elven, Medieval | Medieval, Holy, Craftsmanship |
| Ryo | Japanese, Arabesque, Ancient | Japanese, Ornate, Fiery |
| Khaz | Martial, Elven, Ancient | Ancient, Craftsmanship, Enchanted |
| Mara | Arabesque, Tribal, Rustic | Tribal, Dark, Icy |

- **One Style a slot fixes the double Style**, and Arabesque and Ancient now land on the right mercs.
- **The race's Style wins 8 of 8 times** when it is dealt, so a bedroom's Style is just the race and the two other Styles are noise. Classical and Gothic, which have no race, never come up.
- **Craftsmanship takes Sturdy's place as the safe pick** (5 of 8). A small deal also forces weak fits: Mara's Icy "hard nature" and Brann's Dark "intimidating side".

**Round 3, skill qualities on Furniture** (`samples/skill-furniture-haiku.txt`). The designer (2026-10-31): "ok try see if it makes sense. especially some of them like intimidation, does an intimidation furniture make sense for example. check one by one with ai if u need." A Haiku agent (game-AI stand-in) was asked, for each of the 32 skills, to invent one piece of furniture useful for "Skill: X", or answer NONE.
- **The first prompt said "name one Furniture relic"; Haiku answered NONE for all 32** ("no relic list was given"). A cheap model reads "name" as "look up". "Invent" fixed it.
- **Haiku never answered NONE**, and to do it it stretched "furniture" to forges, firepits, pens, chalk circles, training dummies, archery butts and a lightning rod. Claude's reading of which answers are truly Furniture:
  - **Real Furniture (12):** Construction (plans table), Crafting (workbench), Negotiation (ledger desk), Leadership (war table), Lore (bookshelf), Doctor (surgery table), Alchemy (reagent shelf), Artistry (easel), Cooking (butcher's block or stove, borderline), Performance (stage), Mining (ore sorting table, weak), Animal Companion (a pet's bed, weak).
  - **Another Type:** Intimidation (a trophy wall: Trophy), Smithing (anvil and forge: Tool), Nature (planter: Plant or Tool), Roguery (lock board: Tool), Unarmed (mat: Decor or textile).
  - **Not a relic:** Athletics, Survival, Animal Handling, and the 8 weapon skills (training gear and fixtures). The 5 magic skills got a focus (brazier, altar, circle), which "Enchanted: X" already covers.

**Rooms that want Furniture** (pen and paper):

| Room | What furniture | Wants (building's own) | Theme |
|---|---|---|---|
| Bedroom | bed, chair, chest | from the merc's card (above) | the merc |
| Cell | cot, bench | Sturdy | Gothic |
| Tavern | tables, benches | Craftsmanship | the player's theme Style |
| Library | desks, reading chairs | Craftsmanship, Enchanted | Classical or Elven |
| Infirmary | cots | Holy, Sturdy | |
| Training yard | racks, benches | Sturdy | Martial |
| Smithy, Kitchen | workbench, table | Sturdy, Craftsmanship (Fiery for the forge) | |
| Farm, Mine | none (Tools only) | | |

- Work buildings lean on Sturdy and Craftsmanship, and leisure rooms on a Style. A work building's wants are fixed by its kind; its Style comes from the theme the player picks (D-0291).

## Verdict

The qualities read clearly to the game model with no context, and the reasons come from the card, so a bedroom's wants can come from the merc. Two problems: **the AI takes the safe, generic quality** (Sturdy, then Craftsmanship) whatever the card, and **it always takes the race's Style** when it is offered. Claude's proposal, for the designer: the AI picks the Style and one quality; the engine adds **one random quality** (the E-0030 rule, which made the hook there); the race's Style is dealt about half the time, so Classical and Gothic tastes appear; and the work qualities (Sturdy, Craftsmanship) belong to work rooms, not bedrooms.

**Round 3:** a model invents a sensible piece for any skill on any Type, so the AI can't be the filter: **the engine decides which skill qualities a Type can roll** (like Type-specific qualities). Furniture fits about 10 of the 32 skills.
