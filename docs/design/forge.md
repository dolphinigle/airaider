# Relic forge
Rare Materials are found, shaped by a forge (Type first, Skill qualities, a Craftsmanship cost) into relics that fill Type-gated slots; Gear is removed. Accepted by D-0427; not built. Captives do not use it (D-0428).

Every number on this page is a starting sketch that testing may change (D-0321); the mock that settled the shape is E-0103 (`forge-mock.html`). Slots, score and the merc card: [mercs.md](mercs.md). Tickets, Unknowns and the Market: [quests.md](quests.md). Building slots: [base.md](base.md). Gold sinks and hoarding: BT-005, BT-006, BT-010 in [balancer-todo.md](../balancer-todo.md).

## The idea
A rare Material is the gamble (what arrives, and what Material currencies do to it). The forge is the last, legible step: pick what you want, pay for it in Craftsmanship, see it land on a bell curve, and meet a small unaimed surprise (D-0427, designer: "FORGING is the last step, the gambling itself is on the material").

## Rules
1. **A Material is an unfinished relic** (D-0427): a base star (becomes Craftsmanship), 1 to 2 found qualities with stars from Element (6), Style (11) and Attribute (5: STR, DEX, INT, CHA, CON), several Type affinities, and 1 to 2 Skill leanings. It never holds a Skill quality. It is found rarely, only once the forge is unlocked (D-0426). Raw relics no longer drop.
2. **Forging always makes a relic** (D-0427). Pick the **Type** first (one of eight: Furniture, Decor, Tool, Literature, Baubles, Restraint, Equipment, Provision; no subtypes). The forge needs no merc: it reads the best relevant skill in the roster and names who it is. Claude's lean for the skills each Type reads: Equipment: Smithing, Tailoring; Tool and Restraint: Smithing; Decor: Artistry, Tailoring; Furniture: Crafting; Baubles: Crafting, Artistry; Literature: Lore; Provision: Cooking, Alchemy, Doctoring.
3. **The forge adds a Skill quality** (any of the 19 Skills, with stars): the player names it and its stars, or leaves it to chance (usually a Skill the Material leans toward). Found qualities are never changed. Sometimes (placeholder 25%) a bonus second Skill quality at 1 star comes too, at random.
4. **Picks always land and cost Craftsmanship** (D-0427). Placeholders: a Type outside the Material's affinities costs half a star; naming a Skill costs half a star, each star above 1 half a star more; a leaning Skill costs half a star less. Craftsmanship is shown as an expected value and drawn from the usual bell curve around it, so the player can be lucky or unlucky; the spread is the balancer's. The expected value always falls as picks are added.
5. **The roster's best skill is a threshold, not a slope** (D-0427, BT-010). The Material's stars set what it can reach; a roster skill at or above the threshold (placeholder 2 x base star - 1) gives full value, below it costs rise and the spread widens (a low-skill attempt is allowed but risky), and over-leveling gives nothing.
6. **The forge also rolls unaimed traits** (D-0427): 0 to 2 (placeholder 40% / 45% / 15%), binary, no stars, mild: Sturdy, Gleaming, Blessed, Heirloom, Warding, Storied are Claude's examples. Traits are the forge's small surprise.
7. **Cost is gold**, growing with the Material's stars and the picks (balancer). Nothing is ever destroyed; a relic can be sold at its base price at any time.
8. **Material currencies** (very rare, later, after the core settles) act on a Material before it is forged: Reforge (redraw its found qualities, no keep-old), Lift (a chance of +half a star), Add (a chance of a second found quality) are Claude's lean (D-0427). Quests pay gold and goods first.
9. **A relic has** one Type, Craftsmanship, 2 to 4 qualities (found Element, Style, Attribute; forged Skill) and 0 to 2 traits. The slot score keeps D-0299's rule: Craftsmanship stars plus the stars of every wanted quality it holds (plus trait bonuses).
10. **Slots are Type-gated again** (D-0427, replacing D-0300's "any relic fits"): the engine or AI picks the Type each slot asks for, possibly "A or B"; with the AI off, the engine deals it. A merc has a room relic slot (raises Morale) and one equipped relic slot, both gated; a cell has one; a building has one. Gear and the kit are removed.
11. **Uses:** sell, fill a Contracts Office relic buyer (a Type plus a quality or trait ask, always fillable by something the player can aim for), or place it in a slot.
12. **Captives do not share the forge** (D-0428, amending D-0427): a person is conditioned, not priced like an object. Captives are free stock in pens that train skills, sell, fill a Contracts Office captive buyer or upgrade to a thrall; see [mercs.md](mercs.md). Like the forge, pens and forging are semi-optional content gated by their unlock (BT-011).

## Open (not decided)
- What a Skill quality does on an equipped merc (lean: a small rise to that skill's working level per star, taking over the removed Gear's skill mods); what an Attribute quality does in a building slot (lean: counts toward the slot score when it matches the Job's attribute).
- The equipped slot's Type list and how it opens; the Provision Type's name and whether it is a permanent showpiece (lean: yes).
- How the player hunts a specific found quality (lean: ticket hints, a few Market Materials; leanings already hint at the use).
- The numbers in rules 4 to 7 and the supply of Materials against the number of slots (the balancer).
- Migration of existing relics (they have subtypes and no traits), saves with kits, and removing the kit code, kit quest drops and the Smithy forge.
