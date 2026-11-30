---
id: D-1181
title: The Reliquary's Artisan crafts the relic at its best skill; skill Type leans; a sacrificed material gives its value from T2; Made by and AI-only lore
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-30
decided-by: designer      # D-1103 points 716-718
supersedes: []
amends: [D-1179]
superseded-by:
evidence: []
sources: []
---

The designer found the Reliquary's relic "not very fun because the relic isnt "related" to the merc" (D-1103 point 716) and asked that the unit in its Job craft the relic, as artwork is made in RimWorld. D-1179 stands otherwise: the free weekly relic Unknown at the lowest Value, its rarity by the Inn's rule, the notices, the Relic menu, one relic a unit.

## The rules

- **The Artisan** (point 716, was the Relic Hunter on Leadership, mercs only, point 712): the Reliquary's one Job, open to any unit (mercs and thralls), one place.
  - **Its skill:** by default the worker's highest skill, so it works for every skill (the designer: "by default it should use the highest skill the assigned merc have, so it works for ALL skills"). When the Skill notice names a skill, it works at that one instead, even a low one ("the upgrade fors kill selection allwos you to pick the skill").
  - **Work and Effectiveness** read exactly as any Job at that skill ("the "effectivness" computation for this should be special: its the skill's, instead of a fixed skill"). The ticket's rarity stays the Inn's rule on that work x (1 + Effectiveness).
  - **The relic leans to that skill:** its Skill quality, at the notice's strength (Likely, 80%).
- **Skill Type leans** (**amended by D-1182, D-1103 points 723-724:** the skill leans one of its subtypes, the designer's table, and the Type follows; the Type notice names one of those Types) (point 716, Claude's table, accepted by "ok go ahead"; the designer: "the type should be a LEAN instead of fixed. some can have multiple leans, some can have no leans"). The crafting skill adds a Type lean at Likely: one of its Types picked at random when it has two, none when it has none. The Type notice beats it.

  | Skill | Type lean |
  |---|---|
  | Melee | Metalwork |
  | Ranged | Metalwork / Clothing |
  | Magic | Literature / Baubles |
  | Spirit | Baubles / Artwork |
  | Smithing | Metalwork |
  | Mining | Metalwork / Baubles |
  | Crafting | Furniture |
  | Tailoring | Clothing |
  | Artistry | Artwork |
  | Lore | Literature |
  | Cooking | Metalwork / Baubles |
  | Alchemy | Baubles |
  | Doctor | Baubles / Literature |
  | Nature | Baubles |
  | Animal Handling | Clothing |
  | Survival | Clothing / Artwork |
  | Roguery | Baubles |
  | Intimidation | Metalwork |
  | Athletics, Leadership, Negotiation | none |

- **The material, from the Reliquary's tier 2** (point 717: "you should be able to SACRIFICE another relic there to use as material -- it will TRANSFER the value stars"; then "ok starting from T2").
  - A material slot on the Reliquary's card and in the Relic menu: any relic in the stock; a held one is taken off first.
  - At End week, if the Artisan worked, the crafted relic takes the material's value (so its Value stars) in place of the lowest, and the material is consumed. One a week. With no crafter that week, the material stays.
  - The material adds two leans at a new weakest strength, **Slight (20%)** (point 718: "40% is too high. i think 15-20%"): its Type and its best-starred quality, marked as the material's on the ticket. **Amended by D-1182 (points 719, 721):** no leans; the material carries over by chance (its value shrunk 5% or 10% half the time, one quality 25%); Slight is gone.
  - Strength order: the notices, then the crafter's skill, then the material; a weaker lean of the same kind gives way.
- **"Made by" and lore** (point 718).
  - The relic stores its crafter (unit id and name) and its material (name, Type). Both UIs show "Made by <name>" (the face on the web) and "Material: <relic>" as data.
  - The lore is AI-written only ("just rmb this "lore" writing is AI-wirtten not engine written"). The relic call is given the crafter's name, one of the crafter's memories and the material's name and Type, and writes the relic's text as a RimWorld-style art description of the piece. The engine writes no stock lore: with the AI off a crafted relic has no lore text, only the facts.
- **The paper:** unchanged. It already books a worker's skill at its level, and the material only moves value from one relic to another.

## Built

Built 2026-11-30 (on the side branch after D-1179; the rules above unchanged). Where: the source page `docs/production-chains.html` (the Artisan's card) ported to `data/ledger.json`; `data/index.ts` (`JobDef.bestSkill`, set by a Job whose skill phrase names "best skill"); `data/content.ts` (`SKILL_TYPE_LEANS`); `data/icons.ts` (`STRENGTH_GLYPH.slight` ○); `P.tickets.strength.slight` 0.2, `P.relic.craftStrength`, `materialTier`, `materialStrength`; `roster/artisan.ts` (new: `artisanSkill`, `artisanOf`, `skillQuality`, `craftTypes`, `craftLeans`, `materialOpen`, `reliquaryMaterial`, `materialLeans`, `craftPlan`, `craftLines`, `craftWhy`, `madeText`, `ticketMade`, `leanKind`); `roster/index.ts` (`reliquaryTicket` crafts, the reveal passes `made`, `relicSummary` names it); `roster/relics.ts` (`newRelic`'s `made`, `relicForLine`); `roster/tickets.ts` (Slight; a material lean's chip and tip); `base/rules.ts` (`workJob`: the Artisan at its skill); `base/actions.ts` (`materialChoices` rmt<n> / rmtx on the card and the menu, the `relicMaterial` command, giving the material clears the slot); `types` (`Strength` 'slight', `Lean.from`, `RelicMade`, `Ticket.made`, `Relic.made`, `BuildingState.material`, `RelicReq.maker` / `memory` / `material`); `text/ai.ts` (`relicRequest`'s crafter, memory and material; a crafted line up to 260 characters); `ai/prompts/relic.ts` (the crafted variant); the text UI (`cli/screens/base.ts` the craft lines and the Artisan's skill on its worker line, `cli/screens/relics.ts` the material slot and lore); the web UI (`Building.tsx` the craft panel, `Relics.tsx` Made by, the material chip, the lore and the stock's Sacrifice, `icons.tsx` the Slight icon and ♻️ mark); the auto-player (`artisanSlot`, `materialAct`); tests (`test/artisan.test.ts`; `test/gui/relics-save.ts`, `relics.mjs`).

Claude's readings in the build (each the simplest):
- **"The highest skill"** is the skill's own level, ties by the level it works at, then its star, then the skill list's order. A Skill notice naming Combat or Magic (a Skill quality, not a skill) works at the worker's best fighting class (Melee, Ranged) or best magic class (Magic, Spirit).
- **The crafter's Skill lean** names the skill's Skill quality: a work skill itself, a fighting class Combat, a magic class Magic.
- **Clashes:** a lean's kind is its Type, its Skill, or a found quality's group. The notices' and the crafter's leans win over a dealt lean of their kind (as the notices did); the material's Slight leans give way to any lean of their kind, dealt ones included. The material's quality lean is its best-starred quality whose kind is still free (so it tries to count); a found quality keeps its star as the floor, a Skill quality has none (as a relic ticket's Skill lean).
- **The crafter** is the unit in the Artisan's place at End week (a staffed week means it was home). The material slot reads the Reliquary's bought tier (as thralls do). A relic in the slot that is given to a unit leaves the slot; one sold or combined is simply gone.
- **The ticket's text** for a crafted relic is facts ("Relic 2★: crafted by Ilse Varn from the Frost Cloak"); the relic revealed from it has text '' until the AI writes its lore.
- **The memory** is one of the crafter's five rarest memories, picked by the relic's hash, written as the memories list writes it with digits and stars removed; none, the line is left out. The relic call asks for two sentences under thirty words, the picture worked into the piece and how the crafter made it; its wording was read by three zero-context Opus agents (the third read every field as meant; the remaining notes, which kind the powers pick and "pair" against the no-numbers rule, are flavour choices any answer passes).
- **Both UIs:** the Reliquary's card shows the Artisan (face, skill, level, why), the next relic's known leans (a two-Type skill's pair as "one of"; ♻️ marks the material's) and the material slot (Change, Empty); the Relic menu's cards show "Made by" with the face, the material chip and the lore; its stock shows the slot and a Sacrifice button. The text UI prints the same lines (`craftLines`) and the rmt / rmtx hints.
- **The auto-player** staffs the Artisan at 60 as before, now any unit, the best at its own skill among those left; with the slot open and empty it sacrifices the stock relic of most value that no unit would take, when its value is above 0, and never sells or combines the material.
- **The paper:** no change; `node tools/balance-table.mjs --check --fresh` flags only R35, R38, R87 and the parked start.gold / start.stock.
