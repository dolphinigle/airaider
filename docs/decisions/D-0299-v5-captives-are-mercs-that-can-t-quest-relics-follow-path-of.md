---
id: D-0299
title: v5 captives are mercs that can't quest; relics follow Path of Exile with a static level
status: proposed          # proposed | accepted | rejected | superseded
date: 2026-10-30
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0031]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Smaller decision 2, the second half: captives and relics (traits with them, D-0298). The merc design is in D-0298; captives fill rooms and buildings (D-0291), their slots are as scarce as mercs', and a bad captive can be sold (D-0291). Relics follow Path of Exile (D-0289). Claude proposed captives as mercs without battle skills or levels, and relics as a star, traits and mods with an item level.

## Decision

The designer's rulings (2026-10-30: "captive should still have battle skills in case we want a captive -> merc conversion later on. captive should be able ato level up. captive basically mercs that cannot go to quests, can fill several captive-only slots, and be sold. > relics should heavily be based on path of exile, agree. relic should have level thats static then is what ur saying."):

- **A captive is a merc that can't go on quests**: made by the same generator (D-0298), battle skills included, so a captive can later become a merc.
- **Captives level up.**
- **Captives can fill several captive-only slots, and can be sold.**
- **Relics are heavily based on Path of Exile.** A relic has a **static level** (Path of Exile's item level): set when it drops, never raised.

Claude's notes, for the designer's ruling:
- **What gates a captive's level-up**, since Morale gates a merc's: Claude suggests the captive quarters' upgrade level, so captive growth is part of the base spine (D-0291).
- **The relic:** a star (rarity, the tilted distribution, D-0298); 1–3 traits from the room-taste vocabulary (D-0291); mods rolled with a count nudged by the star, boosting a building or room (+10% Smithing output, +2 Morale in a bedroom); Chaos Orb-like currencies reroll them (D-0289). **The level is the quest level it dropped from and sets how strong its mods can roll**, so late relics are better with no relic grind.
- **Relics have no skills**: a mod can name a skill (+10% Smithing); skills on an item would bring XP and caps to something meant to be found, slotted, sold or rerolled.

**Graded qualities and binary traits** (designer, 2026-10-30, on a "Shiny" relic: "is it better as a boolean or like a skill, STARS on how shiny it is?"; Claude: graded, Path of Exile tiers, capped by the relic's level, summed in a room, rerollable by currencies; designer: "sounds good. [...] so in a sense, relic \"traits\" are basiclaly merc \"skills\" engine / logic wise, theyre not traits. its how SHINY they are for example, correct? the TRAITS for relic are the binary stuff for example whether tis a furniture, or weapon"):
- **A relic's graded properties work like a merc's skills**: how Shiny, how Ancient, rolled with a grade (pips, like stars), never grown by XP. Claude's notes: the relic's level caps the top grade it can roll (Path of Exile mod tiers); currencies reroll grades; a room sums the matching grades and a merc's taste turns the total into Morale, so slots trade against grade. Name: Claude suggests **qualities**, so "skill" stays a merc word.
- **A relic's traits are binary**: what it is, Furniture or Weapon and the like. Claude's notes: the binary traits decide **where a relic can go** (a bedroom takes Furniture, a Smithy takes Tools), which answers NOW's "where a relic can go".

**Captives level through work** (designer, 2026-10-31: "captives: they do jobs similar to mercs right? so thats how they level up. but training camp is replaced with something else. any other decisions with them?"):
- **Captives do jobs like mercs and level from their work XP** (D-0298).
- **Mercs' Training building has a captive counterpart**, to be named.

Claude's notes, for the designer's ruling:
- **The Overseer:** the captive counterpart of Training is a merc job in the captive quarters (Intimidation or Leadership) that adds XP to the captives. It gives mercs a skilled home job that captives can't take, which answers E-0028 (captives holding every labor slot left the mercs idle).
- ~~**No Morale for captives:** no wage, no room, no tastes. They eat food. The captive quarters' upgrade level caps their level, in place of Morale.~~ Replaced by Terror, below.
- ~~**Two slot kinds:** each building has merc slots and captive slots, so captives never push the mercs out. A captive can also serve in a merc's room (a servant), which counts towards that merc's Morale like a relic does.~~ Three kinds, below.
- ~~**Selling is the reroll:** no captive reroll. Sell price goes by star and level.~~ Rerolls come eventually, below.
- **Conversion to a merc comes after v5.** Captives don't escape or revolt in v5 (unmet needs, item 10).

The designer's rulings on those notes (2026-10-31: "replace morale on them with like terror or something? should work the same just based on diff stuff like their cell decorations. i think three types, some are mrec only, some captive only, some either. the reroll thing just allow eventually."):
- **Captives have Terror in place of Morale.** It works the same way, gating the level-up click, but comes from different sources, such as the decorations in their cell. The name is a working one.
- **There are three kinds of slot:** merc-only, captive-only, and either.
- **Captive rerolls come eventually**, not in the first pass.

Claude's notes, for the designer's ruling: Terror's sources mirror Morale's (D-0291): the cell's relics, through grim qualities like Menacing or Cold; the Overseer's level; food. Captives keep tastes like mercs, so the cell is personal too. A Diligent captive or a merc-only Smithy fits naturally into the three slot kinds.

**Relic traits are trait classes, like a merc's; qualities replace mods** (designer, 2026-10-31, on Claude's draft of qualities, traits and mods: "traits here are similar with mercs. so for example, this \"type\" is like \"race\". i think we have: \"furniture\", \"decor\", \"tool\", \"trophy\", \"book\", \"instrument\", \"baubles\", what else? what other type of trait types fit relics? i think qualities replace mods so maybe drop mods."):
- **Relic traits come in classes, as merc traits do (D-0298).** The first class is **Type**, the relic's "race": Furniture, Decor, Tool, Trophy, Book, Instrument, Baubles, and more to come.
- **Relics have no mods. Qualities take their place**, so a relic is its level, its qualities and its traits.

**Style, and the room rating** (designer, 2026-10-31, on Claude's draft classes Material, Origin, Size and Condition: "origin or style is good, probably style better. named after a race. the rest are not great. for effects, i think relic shouldnt have effects for now. matching a relic perfectly with what the relic slot wants increase the rooms rating, which in turn directly affects what the room does. for example farm rating increase farm production."):
- **Relic trait classes: Type and Style.** Style is named after a race (Dwarven, Elven). Material, Size and Condition are dropped.
- **Relics have no effects of their own for now.**
- **A relic slot wants something. The better a relic matches it, the higher the room's rating**, and the rating drives what the room does: a Farm's rating raises its production.

Claude's notes, for the designer's ruling:
- **What a slot wants:** a Type, a Style, and one or two qualities at a grade ("a Dwarven Tool, Ancient 3"). The match scores the Type, then the Style, then the quality pips up to the asked grade; a perfect match is all three.
- **The rating is one number per room**, built from its slots' matches and its upgrade level. One rule covers every room: a bedroom's rating is that merc's Morale from their room (D-0291), a cell's is Terror, and a Farm's or Smithy's is output.
- **What a slot wants is dealt by the engine and named by the AI**, from the room's theme or the merc's character (the room tastes of D-0291). Without the AI, the engine's deal stands.

**Slots have requirements and wanted qualities; Style is a quality** (designer, 2026-10-31: "slot should in general have REQUIREMENTS and qualities that it wants. requirements are generally on the traits, e.g., \"decor OR furniture\". then the quality, if found a matching one, contributes to the room's effetiveness. i think in this sense, the \"style\" should be a quality then, remove it from trait. trait really is just the type. give sample qualities."):
- **A slot has requirements and wanted qualities.** The requirements are on traits ("Decor OR Furniture"): a relic that doesn't meet them can't go in the slot. **Each wanted quality the relic has adds to the room's effectiveness.**
- **A relic's only trait is its Type.** Style becomes a quality, graded like the rest ("Dwarven 3").

**Some qualities belong to certain Types** (designer, 2026-10-31: "qualities also should some be only applicable for certain things. for example, if we decide to add a weapon relic, then sharpness is a quality for it but not for books."): a Type-specific quality only rolls on relics of that Type. A Weapon can be Sharp; a Book can't.

Claude's notes, for the designer's ruling: a relic rolls from two pools, the shared one (Styles, Look, Feel) and its Type's own. Samples of the Type pools: Tool: Sturdy, Precise. Furniture: Comfortable, Sturdy. Book: Learned, Illuminated. Instrument: Tuned, Loud. Trophy: Fearsome, Rare. Baubles: Glittering, Delicate. Weapon: Sharp, Balanced. A slot can only want a Type quality from a Type it requires, so a Smithy's Tool slot can ask for Precise.

**Slots reward traits; slot design comes next** (designer, 2026-10-31: "ok slot design is a todo after this. for example, we want captive slots to also reward hvaing certain traits. for example (i forgot toa dd these traits, pls add to body traits), performance gain extra from having the \"handsome/beautiful\" trait and worse from the ugly trait"):
- **A slot can reward or punish certain traits:** a Performance slot gives extra output to a Handsome or Beautiful worker and less to an Ugly one (Looks, D-0298). Looks later became a CHA shift (D-0298), so it reaches Performance through CHA; slots rewarding traits still stands.
- **Slot design is the next todo**, after captives and relics: each building's worker slots (merc-only, captive-only, either), their skills and the traits they reward, and its relic slots.

Claude's notes, for the designer's ruling: this applies to merc slots as much as captive ones (a Strong worker on the Bellows, a Cruel Overseer), so traits matter at home and not only on quests. Two or three rewarded traits per slot is enough.

**A slot's wants have no grade: more is better** (designer, 2026-10-31, on a sample slot wanting "Precise 3 · Dwarven 2 · Sturdy": "i think the wants, its weird it says \"wants 3\"? isnt just more = better?"): a slot names the qualities it wants, and **every pip of a wanted quality adds to the room's rating**. Nothing is capped at a grade. Claude's note: the relic's level already caps how high a grade can roll, so better relics come from higher quests.

**A relic's level only caps its quality stars** (designer, 2026-10-31: "i think LEVEL should work similarly like in path of exile. its only effect is LIMITING the amount of max stars the qualities can roll."): like Path of Exile's item level, the level does nothing else.

Claude's notes, for the designer's ruling: mirror the merc star caps (D-0298), so one table serves both. A relic of level up to 5 rolls at most 1★, up to 7 1½★, 9 2★, 11 2½★, 13 3★, 15 3½★, 17 4★, 19 4½★, and 20+ 5★. A quest's relics drop at its level, so the top grades come only from the hardest quests.

**The cap table stands, and an item rerolls the stars** (designer, 2026-10-31: "sounds good. we'll add an item to reroll star too like in path of exile etc"): the relic level cap table above is ruled. A currency item rerolls a relic's quality stars, as in Path of Exile (D-0289). Claude's note: this is like Path of Exile's Divine Orb, rerolling the stars within the level cap and keeping the qualities; a Chaos Orb-like item would reroll which qualities a relic has. Both are RNG, with no deterministic crafting (D-0289).

**The global qualities come first** (designer, 2026-10-31: "lets do the generic ones first. First are the mutually exclusive elemental ones: Fiery, Icy, Lightning, Holy, Dark. Then the race mutually exclusive: Wolfkin, elf, draconic, and one for each of the human region (eg western etc, pls check docs) (the name should be easy for ai without context to understand, so instead of northern use scandinavian then translate back to northern maybe) (have an \"ai name\" that gets fed to prompts and the regular name i suggest). Then: Ornate. Any other useful \"global\" qualities that applicable to everything?"):
- **Global qualities fit every Type.** Some come in **mutually exclusive groups**: a relic rolls at most one from each group.
- **Element group:** Fiery, Icy, Lightning, Holy, Dark.
- **Race group:** one per race, and one per human people.
- **Ornate.**
- **Every quality has two names:** a display name for the player, and an **AI name** for prompts, which a model with no context understands.

Claude's draft names (the AI name is in the prompt; the display name is on screen). Catfolk and Orcish are added because they are v5 races (D-0298):

| Group | Display | AI name |
|---|---|---|
| Element | Fiery | fire |
| Element | Icy | ice |
| Element | Thunder | thunder |
| Element | Holy | holy light |
| Element | Dark | dark magic |
| Race | Wolfkin | wolf-folk |
| Race | Catfolk | cat-folk |
| Race | Elven | elven |
| Race | Draconic | dragon |
| Race | Orcish | orc |
| Race | Northern | Scandinavian |
| Race | Western | medieval European |
| Race | Eastern | Japanese |
| Race | Southern | African |
| — | Ornate | ornate |

**The global list is closed** (designer, 2026-10-31, on Claude's candidates Ancient, Gilded, Grim, Martial, Natural and an Ornate/Rustic pair: "pick at most one not pick one. change to thunder, lightning is ambiguous with \"emits light\". gilded is too close to ornate. martial is completely unclear. natural is probably \"elven\". ok i think these are enough."):
- **A relic rolls at most one quality from each exclusive group**, and may roll none.
- **Lightning becomes Thunder**, as both the display name and the AI name, since "lightning" can read as "gives off light".
- **Dropped:** Gilded (too close to Ornate), Martial (unclear), Natural (Elven covers it).
- **The global qualities are:** the element group, the race group, Ornate, and Claude's Ancient ("ancient"), Grim ("bones and death") and Rustic ("simple and handmade"). Claude reads "these are enough" as keeping those three. Claude suggests Rustic and Ornate form an exclusive pair.

**Furniture's qualities, first pass** (designer, 2026-10-31, on Claude's Comfortable, Sturdy, Spacious, Luxurious, Clean, Shackled and Shelved, each placed in the rooms that would want it: "We want Artistic/Beauty (useful on many i think). Comfortable is weird because eg Table is not really relevant with it. I think craftmasnhip better? (aka \"quality\"). sturdy good. spacious terrible. luxurious is duped with ornate. clean bad. shackled terrible. shelved terrible. with these approved ones can you suggest more?"):
- **Approved:** Artistic (beauty), Craftsmanship (how well it is made), Sturdy.
- **Dropped:** Comfortable (it doesn't fit every piece: a table), Spacious, Luxurious (a duplicate of Ornate), Clean, Shackled, Shelved.
- Claude's lesson: a Type quality has to fit **every** item of the Type, so it describes the object, not the room's job.

**Styles carry the look** (designer, 2026-10-31, on Claude's Grand, Cozy, Heavy and Antique: "all are pretty bad. i think instead, we earlier had a per-race thing right? it should be called STYLE. show me the list. this should be covering these. for eaxmple, elf style should be something like wooden, rustic, or the like. pls suggest"):
- **The race group is named Style.**
- **A Style covers a whole look**: Elven means wooden, rustic and the like. The looks Claude kept proposing as separate qualities live inside the Styles.
- **Dropped:** Grand, Cozy, Heavy and Antique.

**A Style's stars are its beauty** (designer, 2026-10-31, after Claude suggested unstarred tags for Style and Element: "nah i think we'll keep this AND replace artistic. basically higher tier on style = more artistic/beautiful it is but only with respect to that style. sounds good?"):
- **Styles keep their stars.** More stars means a more artistic, more beautiful piece within that Style: Elven 1★ is a plain wooden stool, Elven 5★ an elven masterpiece.
- **Artistic is dropped**, because a Style's stars carry it.

Claude's notes: Ornate (how much decoration) now sits close to a Style's stars (how beautiful). One reading keeps them apart: Ornate is busy, and an Eastern 5★ piece is beautiful and plain.

**Styles are named for the look, and races link to them** (designer, 2026-10-31: "so it should be the other way aorund i think. instead of naming it after race, name after a style, then it is associatd with certain races. For eaxmple, Rustic is for Northern. Medieval is for Western. Japanese is for Eastern. Tropical is for Southern. Elven keep though since i think ppl understand. Chagne wolfkin to Tribal? Catfolk is Desert -- whats the name for aladdin style? Draconic is Ancient? grand? Orcish is Martial? what do you think? any particular sytle missing"; then, on Claude's AI names, Arabesque, Brutal, Classical, Gothic, Nautical and Dwarven: "i think the expanded ai names doesnt help, just remove? martial is better though than brutal, brutal is even less clear. add: Classical and Gothic."):
- **A Style is named for its look, and is linked to races.** A Style's name is also its AI name, with no expanded description.
- **The Styles** (11):

  | Style | Linked races |
  |---|---|
  | Elven | elf |
  | Tribal | wolfkin |
  | Arabesque (the Aladdin look; Claude) | catfolk |
  | Ancient | dragonkin |
  | Martial | orc |
  | Rustic | human, northern |
  | Medieval | human, western |
  | Japanese | human, eastern |
  | Tropical | human, southern |
  | Classical | none |
  | Gothic | none |

- With Ancient and Rustic now Styles, they leave the global list. **The global qualities are:** Element (at most one), Style (at most one; stars are beauty), Ornate, Grim, Craftsmanship.

**Grim is dropped; Gothic replaces it** (designer, 2026-10-31: "remove Grim, its replaced by Gothic. any other good ideas?"). The global qualities are Element, Style, Ornate and Craftsmanship; Furniture's own is Sturdy.

**Bedroom wants, and Craftsmanship everywhere** (designer, 2026-10-31, on E-0031's proposal: "^ the above is fine. also should have an \"always exist\" quality of \"Craftsmanship\" i think -- its always included in every check."):
- **A bedroom slot's wants:** the AI picks one Style and one quality from a deal; the engine adds **one random quality** (the E-0030 rule). Without the AI, the engine's deal stands.
- **The race's Style is dealt about half the time**, so tastes beyond race (Classical, Gothic) come up.
- **Sturdy is a work-room want**, never a bedroom one.
- **Craftsmanship always exists:** every relic has it, and it counts in every slot's score, as if every slot wanted it. It is never dealt as a want. A well-made relic helps in any slot, and the wants decide which relic fits best.

**Always-there qualities are a relic's common skills** (designer, 2026-10-31: "its similar to how mercs also have an \"always there\" skills like global skills. diff: for relics these \"always exist\" are always star-rolled."): like a merc's common skills (D-0298), every relic has its always-there qualities. **Unlike a merc's common skills, which sit at 1★, they are always star-rolled**, within the level cap. Craftsmanship is the first one.

**Qualities are picked like merc skills, and relics have a star** (designer, 2026-10-31, on Claude's comparison table and the relic-star option: "furniture \"quality selection\" is same logic as merc skill selection right?", then "ok sounds good ecept: the relic itself should have star right? the relic star determines how easy it is to roll the stars -- same as merc/captive star?"):
- **A relic's qualities are chosen the way a merc's skills are (D-0298).** Craftsmanship is always there. The number of rolled qualities (1–3) is rolled. The AI picks from a deal plus one completely random quality. Each relic rolls at most one Element and at most one Style, and its Type decides which qualities it can have.
- **A relic has a star, rolled at the drop.** Like a merc's or a captive's star, it tilts the distribution its qualities' stars roll from. The relic's level still caps those stars.

**Which rooms take Furniture, and the room examples** (designer, 2026-10-31, on Claude's room table and the sample Bedroom and Tavern: "ok sounds decent. save record then propose the qualities for the next type"). Claude's drafts, accepted as a direction (slot design comes later):
- **The room's kind sets each slot's requirement.** A room where people sit, sleep or work at a surface always has a Furniture slot: bedroom, cell, Tavern, Infirmary, Hall, captive quarters. A room that works through tools gets one only as an "OR" slot, through an upgrade ("Tool OR Furniture" in a Kitchen or Smithy, "Furniture OR Book" in a Library). Farm and Mine take none.
- **The theme sets the Style want.** The player themes a Tavern or Hall (D-0291), and every slot in it wants that Style. **The room's job sets the other wants:** Sturdy for work rooms, an Element for faith or magic, Ornate for show rooms. **A bedroom follows its merc**, not a theme.
- **A room's wants apply to every slot in it.** Each slot has its own requirement (bed: Furniture; corner: Decor OR Baubles), and its upgrade level decides how many slots it has. The rating is the sum over the slots, Craftsmanship always included. A mismatched relic still earns its Craftsmanship, so it is a stopgap, never worthless.
- Example: Khaz's bedroom wants Ancient, Ornate and Holy (a random roll, so he keeps a shrine corner). The Japanese Tavern wants Japanese and Ornate.

**Skill qualities, and enchantment names** (designer, 2026-10-31, on Tool's Sturdy and Precise: "ok looking at this, i think we can add a new set of qualities: qualtiies that CORRESPOND to mercenary skills. for example doctor quality. its how well theya re USEFUL for it. lets go back to furniture and see if this is good."; then: "for the magic ones, the ai text shouldnt be fiery, should be enchanted:fire i think. maybe even the names too. yea i think skill is good. so quality is like skill:nature, without the \"skill\" part i think ai can get confused eg nature. minimum star doesnt apply to relic i think. ok try see if it makes sense. especially some of them like intimidation, does an intimidation furniture make sense for example. check one by one with ai if u need."):
- **Skill qualities:** one for each merc skill, measuring how useful the relic is for that skill. They are written **"Skill: Nature"**: the prefix keeps the AI from reading the word alone ("nature").
- **The Element group is written "Enchanted: Fire"**, in the AI text and probably in the display name too.
- **Skill minimum stars (D-0298) don't apply to relics.**
- Decor's qualities are skipped for now (designer: "skip this type, one of the hardest").

**Furniture's skill qualities** (designer, 2026-10-31, on E-0031 round 3: "ok i think we can add seeding later, e.g., furniture seeds can be \"table\", \"bed\", etc. but other than that it looks decent. ok lets use it."):
- **The engine decides which skill qualities each Type can roll**: a model invents a fit for any skill on any Type (E-0031), so the AI can't be the check.
- **Furniture's skill qualities (9):** Construction, Crafting, Cooking, Negotiation, Leadership, Lore, Doctor, Alchemy, Performance.
- Claude's split, accepted as a direction: Smithing, Mining, Nature, Roguery and Survival go to Tool; Intimidation goes to Trophy; the magic skills have no skill quality ("Enchanted: X" covers them); the weapon skills, Athletics and Animal Handling get none until a Type fits them.
- **Seeding comes later:** each Type gets seeds for its items (Furniture: table, bed and the like) to feed the AI's naming.

**Every non-battle skill is a Furniture skill quality** (designer, 2026-10-31, correcting the list of 10 above: "wait wait we want ALL of them not just the ones you welect. all NON battle skills. show again with it."): Furniture can roll any of the 18 non-battle skills (4 common, 14 specific). The battle skills (weapons, magic, Animal Companion) are not skill qualities on Furniture. This replaces the 10-skill list and Claude's split of skills between Types, for Furniture.

**Furniture is done for now** (designer, 2026-10-31, on the 18 skill qualities with example items and relics: "yes its fine for now."). A Furniture relic has a star, a level, Craftsmanship (always there), and up to one each of Element ("Enchanted: Fire"), Style, and skill quality ("Skill: Doctor"), plus Ornate and Enchanted. Mining, Athletics and Animal Handling fit only through specific items, so their seeds matter most. Next: Tool.

**At most one skill quality per relic; Tool is done** (designer, 2026-10-31, on Claude's Tool draft and the question of one or two skills: "not just for tools for in general like furniture", then on Claude's case for at most one: "ok agree. then basically tool has no extra quality right? show several examples", then on the examples: "yea looks good. next"):
- **Skill is an exclusive group for every Type**, like Element and Style: a relic has at most one skill quality, which is its purpose. Furniture has zero or one; **a Tool always has exactly one**, which counts as one of its 1–3 rolled qualities.
- **A Tool relic:** a star, a level, Craftsmanship (always there), one skill quality from the 18 non-battle skills, and up to one each of Element and Style, plus Ornate and Enchanted. **Tool has no qualities of its own:** Sturdy and Precise are dropped, since skill and Craftsmanship cover them.
- **Tools go in work rooms** (Farm, Mine, Smithy, Kitchen, Infirmary, workshop, lab); Farm and Mine take only Tools. A work room always wants its job's skill (a Mine wants Skill: Mining); its theme sets the Style want; the engine adds one random want.
- Examples: Iron Pick ★, level 4: Craftsmanship 1★, Skill: Mining 1★. Dragonforge Tongs ★★★★★, level 20: Craftsmanship 5★, Skill: Smithing 5★, Ancient 4★, Enchanted: Fire 5★; in a Smithy wanting Smithing and Fire it scores 15.
- Seeds, Claude's draft: pruning shears (Nature), climbing hooks (Athletics), plumb line (Construction), pick (Mining), cleaver (Cooking), chisel set (Crafting), sewing kit (Tailoring), snare (Survival), merchant's scales (Negotiation), branding iron (Intimidation), stage mask (Performance), officer's baton (Leadership), astrolabe (Lore), tongs (Smithing), lockpicks (Roguery), shepherd's crook (Animal Handling), bonesaw (Doctor), alembic (Alchemy).
- Open: whether Furniture keeps Sturdy now that skill qualities exist.

**Subtypes; Trophy becomes a Decor subtype** (designer, 2026-10-31, asking "is trophy and decor too much ovlerap?" and "do you think subtype is a good idea? for example, for furniture, subtypes can be: sittables, etc?", then on Claude's proposal: "yea ok add subtype. it just bonus for wants. first for furniture propose the subtypes. its optional"):
- **A relic can have a subtype within its Type** (Furniture: Seat, Bed and the like). **Unlike Type, a subtype is optional** (designer: "i mean subtype isnt mandatory like type is"): some relics have none. A subtype is the seed layer: rolled at the drop, shown on the card ("Furniture · Seat") and handed to the AI as the noun to name from.
- **A slot never requires a subtype; wanting one is an optional bonus**, scored like any want.
- **Trophy is a Decor subtype, not a Type** (Claude's proposal, accepted with subtypes): Trophy and Decor overlapped, and a Trophy-only quality (Foe, what it was taken from) can give Decor something of its own. Decor's qualities stay to be worked out.
- Claude's notes, for the designer's ruling: a subtype can unlock a quality of its own (Trophy → Foe) and weight which skill quality rolls (Workbench → Crafting), never lock it.

**Subtypes are a per-Type group; Furniture's first five** (designer, 2026-10-31: "so probably the \"group name\" is per type, eg furniture-subtype", then on Claude's draft of seven Furniture subtypes with skill weightings: "skill weighting bad, i thik. remove. the subtype ai will pick it hink if appropriate. i think restraint will be aseparate type later. subtypes good: bed, sea, table, storage, workbench are all good. check rimworld for more furniture ideas, if any?"):
- **The subtype is an exclusive group per Type** ("Furniture subtype"): at most one, optional.
- **The AI picks the subtype, or none, when it fits**; subtypes never weight skill rolls.
- **Furniture subtypes:** Bed, Seat, Table, Storage, Workbench.
- **Restraint is a separate Type, later** (stocks, cages, chains for cells).
- **Light joins the Furniture subtypes** (designer, on Claude's sort of RimWorld's furniture: "add: light."): standing lamp, torch stand, brazier, candelabra.
- **Furniture's subtypes are done:** Bed, Seat, Table, Storage, Workbench, Light. Claude also offered Game table, Altar and Coffin (from RimWorld) and Bath (from The Sims); the designer passed on them ("no. ok save it.").
- **Tool has no subtype** (designer, 2026-10-31, on Claude's view: "sounds good. whats next."): a Tool's one skill already says what it is (Skill: Mining is a pick), so the AI names it from the skill and the seed list. Furniture needs subtypes because its skill is optional.
- **Book becomes Readable** (designer, 2026-10-31, on Claude's Book draft (one skill, battle and magic skills allowed, subtypes Scroll, Codex, Map, Journal): "nah we dont want the extra ones. subtype: i think instead change book to \"readable\" then subtypes can be: book, scroll, map. any other?"): the Type is **Readable**, with subtypes **Book, Scroll, Map**. Claude reads "the extra ones" as the battle and magic skills: a Readable rolls the 18 non-battle skills, like Furniture and Tool.
- **Readable is renamed Literature; Tablet joins** (designer, on Claude's extra subtypes Tablet, Letter, Journal and Chart: "ok change readable to \"literature\". tablet good, letter bad."): the Type is **Literature**, with subtypes **Book, Scroll, Map, Tablet**.
- **Literature is done** (designer, on Claude's question whether every piece of Literature has exactly one skill: "yes. ok next"): a Literature relic has a star, a level, Craftsmanship (always there), **exactly one** of the 18 non-battle skills, optional Element, Style, Ornate and Enchanted, and an optional subtype (Book, Scroll, Map, Tablet). Example: Dragon Rune Stone (Tablet) ★★★★: Craftsmanship 3★, Skill: Lore 4★, Ancient 4★, Enchanted: Fire 2★.
- **Baubles subtypes so far: Toy, Charm, Curio, Tableware, Treasure** (designer, on Claude's candidates Toy, Game, Charm, Keepsake, Curio, Figurine, Tableware: "Toy, Charm, Curio, Tableware. what else? can u find resources / games online that have classification for baubles? oh and Treasure ofc"). Curio: fossil, crystal, odd shell. Tableware: goblet, candlestick. Treasure: gold, gems, coin hoards.
- **Accessory joins Baubles; devices are Tools** (designer, 2026-10-31, on Claude's map of Elder Scrolls Online's 29 treasure types onto our Types: "add: Treasure, Charm, (device are tools), Accessory."): **Baubles subtypes: Toy, Charm, Curio, Tableware, Treasure, Accessory** (brooch, buckle, ring). Devices (clockwork, compass, hourglass) are Tools. Vanity was not taken. Every ESO type fits Furniture, Decor, Tool, Literature or Baubles (Dry Goods are materials, not relics), so the Type list looks complete, with Restraint to come. ESO suggests Decor subtypes Painting, Statue and Wall Decor, next to Trophy.
- **Baubles is done** (designer, on whether a Bauble's skill is zero or one: "zero or one."): a Baubles relic has a star, a level, Craftsmanship (always there), zero or one of the 18 non-battle skills, optional Element, Style, Ornate and Enchanted, and an optional subtype (Toy, Charm, Curio, Tableware, Treasure, Accessory).
- **Two new Types: Arms and Restraint** (designer, 2026-10-31: "actually we need a type to cover things like weapons/armors and things for captives like restraints/cages.", then on Claude's two-Type draft: "yup as above. ok lets do decor next first."):
  - **Arms:** weapons, armor, shields; optional subtypes Weapon, Armor, Shield. Kept and displayed, never worn: relics have no effects, and what a merc wields stays Gear. **Zero or one skill, from the battle skills** (v4's 8 weapons, 5 magics): a sword is Skill: Swords, a staff Skill: Fire Magic, armor usually none. **Only Arms roll battle skills.** Goes to Training (it wants its weapon skill), an armory, the Hall, a fighter's bedroom. Example: Duelist's Rapier (Weapon) ★★★★: Craftsmanship 4★, Skill: Swords 4★, Medieval 3★, Ornate 2★.
  - **Restraint:** what holds captives; optional subtypes Cage, Chains, Stocks. Zero or one non-battle skill (Intimidation fits best). Goes to cells, captive quarters, the Arena pit; a cell's rating is its Terror. Example: Iron Gibbet (Cage) ★★★: Craftsmanship 3★, Skill: Intimidation 3★, Gothic 2★.
  - **A taken weapon is Arms; a Decor Trophy is the foe itself** (head, skull, pelt, banner).
- **Decor subtypes: Painting, Statue, Tapestry, Trophy, Tabletop, Greenery** (designer, 2026-10-31, on Claude's candidates: "painting, statue, tapestry, trophy, tabletop, nature?", then "greenery is good."). Tabletop is small standing pieces (vase, candelabra, figurine); Greenery is plants (potted fern, bonsai, flower bed), renamed from Nature so it never reads as Skill: Nature.
- **Decor is done; no Foe** (designer, on Claude's Decor qualities with a Trophy-only Foe: "nah foe is too much. ok looks good. next: restraint"): a Decor relic has a star, a level, Craftsmanship (always there), zero or one of the 18 non-battle skills, optional Element, Style, Ornate and Enchanted, and an optional subtype. Decor has no qualities of its own; a Trophy is named for its foe but carries no Foe quality.
- **Restraint subtypes: Cage, Chains, Punishment, Bindings** (designer, 2026-10-31, on Claude's candidates (Cage, Chains, Stocks, Collar, Rack, Ward, Gallows): "cage, chains, punishment, (something to represent collar, gag, etc), anything else?", then "hmm ok lets go with cage, chains, punishment, bindings then."). Punishment is stocks, pillory, whipping post; Bindings is what a captive wears (collar, gag, blindfold, hood, rope); Chains fix a captive in place.
- **Restraint is done** (designer, on whether a Restraint's skill is zero or one: "up to one probably okay ish. ai will pick anyways."): a Restraint relic has a star, a level, Craftsmanship (always there), zero or one of the 18 non-battle skills, optional Element, Style, Ornate and Enchanted, and an optional subtype (Cage, Chains, Punishment, Bindings). No qualities of its own: a cell's wants decide what scares.
- **Arms is renamed Equipment, labeled "Decorative Equipment" in game; subtypes Weapon, Armor, Clothes** (designer, 2026-10-31, on Claude's Arms subtypes (Weapon, Armor, Shield, Banner, Focus): "weapon, armor, clothes probably. is name arms ok for this?", then on Claude's name options (Regalia recommended): "regalia feels off. Equipment feels best, lets just go with it. in game its labeled decorative equipment."). "Decorative" keeps it apart from the Gear a merc wears: these are displayed, never worn.
- **No relic rolls battle skills; two new skill qualities, Skill: Combat and Skill: Magic** (designer, 2026-10-31, on whether Equipment also rolls non-battle skills: "i am leaning towards: NO actually none should include battle skills. INSTEAD< pls amend skills to include two new skills: skill:magic and skill:combat."). This replaces "only Arms roll battle skills". **The relic skill qualities are the 18 non-battle skills plus Combat and Magic (20).** Claude's notes, for the designer's ruling: Combat and Magic are relic-only umbrellas over the battle skills (a Training room wants Skill: Combat, whatever the weapon), not new merc skills; every Type can roll them, as with the other 18.
- **Every Type can roll Combat and Magic, Literature included** (designer: "so books can have these two"): a sword manual is Skill: Combat, a grimoire Skill: Magic. Equipment rolls zero or one of the 20, like the rest.
- **Combat and Magic are relic-only umbrellas; Equipment is done; every Type is done** (designer, on whether Combat and Magic are relic-only or merc skills too: "umbrella.", then "relic only", then "i meant relic only but its on ALL relic types i meant" and "all relic types that HAVE skills*"): a slot wanting Skill: Combat takes any fighting relic whatever a merc's weapon; mercs keep their specific battle skills. **Any Type that has skill qualities can roll Combat and Magic** (today, all seven). An Equipment relic has a star, a level, Craftsmanship (always there), zero or one of the 20 skill qualities, optional Element, Style, Ornate and Enchanted, and an optional subtype (Weapon, Armor, Clothes). **The relic Types are Furniture, Decor, Tool, Literature, Baubles, Restraint, Equipment.**
- **Sturdy is dropped from Furniture** (designer, 2026-10-31, on Claude's suggestion: "yea drop sturdy"). No Type has qualities of its own now; skill qualities (Construction, Crafting) cover what Sturdy did, and "Sturdy is a work-room want" no longer applies.
- **There is no plain Enchanted quality** (designer, 2026-10-31, on Claude's one-shape proposal listing Ornate and Enchanted: "the enchanted is wrong. it should be the element ones are ai-coed to be enchanted: fire, enchanted: ice, etc."): enchantment is the Element group, written "Enchanted: Fire", "Enchanted: Ice" and so on. The rolled groups are Skill, Element, Style and Ornate.
- **Instrument is removed as a Type** (designer, on Claude's Instrument draft: "nah remove instrument. next"). Claude's notes, for the designer's ruling: an instrument can drop as a Tool with Skill: Performance (a lute) or Leadership (a war drum).
- **Toys and the like are Baubles** (designer: "toys etc fall into baubles right"; Claude agreed): small things held or kept, such as toys, dice, trinkets and keepsakes.

**One relic shape for every Type; Ornate dropped** (designer, 2026-10-31: "also i think since they end up quite similar in shape, maybe we just use one shpae for all? pls rpopose", then on Claude's draft: "maybe just drop orante too then, cleaner?", then "yes save and record, i think it ends up quite clean and nice."). This supersedes the per-Type rules above:

| Part | Rule, the same for every Type |
|---|---|
| **Type** | Required: Furniture, Decor, Tool, Literature, Baubles, Restraint, Equipment. It decides which slots the relic fits. |
| **Subtype** | Optional, from the Type's own list (the only per-Type data; Tool has none) |
| **Star, level** | The star tilts the quality stars; the level caps them |
| **Craftsmanship** | Always there, star-rolled |
| **Rolled qualities, 1–3** | One each at most from three groups, all written **Group: Value**: **Skill** (19: the 17 non-battle skills, Combat, Magic; 20 before Construction was removed), **Element** (6: "Enchanted: Fire", Ice, Thunder, Holy, Dark, Physical), **Style** (11) |

- **Skill is zero or one on every Type**: Tool and Literature lose "exactly one".
- **Ornate is dropped**: Style stars already mean beauty and Craftsmanship how finely it's made. A show room wants its theme's Style.
- The subtype lists: Furniture: Bed, Seat, Table, Storage, Workbench, Light. Decor: Painting, Statue, Tapestry, Trophy, Tabletop, Greenery. Literature: Book, Scroll, Map, Tablet. Baubles: Toy, Charm, Curio, Tableware, Treasure, Accessory. Restraint: Cage, Chains, Punishment, Bindings. Equipment: Weapon, Armor, Clothes.
- One roll, one card layout and one AI prompt for every Type. Example card:

```
Iron Gibbet                          ★★★  Lv 12
Restraint · Cage
  Craftsmanship        ★★★   (always there)
  Skill: Intimidation  ★★★
  Gothic               ★★
```

**Enchanted: Physical joins the Element group** (designer, 2026-10-31: "also enchanted i forgot, add enchanted:physical too"). The Element group is six: Fire, Ice, Thunder, Holy, Dark, Physical.

**A worker slot can require a specific skill** (designer, 2026-10-31, on Claude's one slot shape for relics and workers, where a worker slot requires a kind and wants a skill and traits: "i think for worker slot, you also sometimes want to require the unit possess certain abilities (the special ones). for example for becoming a doctor."): a worker slot's requirement is its kind (merc, captive or either), plus sometimes one of the 14 specific skills, which the unit must have (D-0298). Common skills are never required, since anyone can do them. The Doctor slot requires Doctor.

**The slot shape is settled; details are Claude's** (designer, 2026-10-31, on Claude's revised worker slot: "yup shape sounds about right. you can work out the details later. trait can be requirement later."). Every slot has a requirement and wants:

| Part | Relic slot | Worker slot |
|---|---|---|
| **Requires** | Type(s): "Tool OR Furniture" | Kind (merc, captive or either), sometimes one specific skill the unit must have |
| **Wants** | The room's wanted qualities | One job skill (its level scores), plus 0–2 traits, each a plus or a minus |
| **Scores** | Craftsmanship + stars of wanted qualities | Skill level + trait bonuses |

- Example: Infirmary: [merc · requires Doctor] Surgeon, wants Skill: Doctor; [either] Orderly, wants Skill: Athletics · Kind+.
- **Traits as requirements come later.**
- Next: who decides each slot (its kind, requirement and wants).

**The AI picks slot wants and requirements from the player's theme; the engine seeds the mandatory ones** (designer, 2026-10-31, on Claude's proposal that each building's design fix its slots and the AI only pick trait wants: "first start with this: i think we want AI to be the one picking what are the wants/requirements for the slots, with engine slotting some mandatory ones at start. this is based on the \"theme\" (text instruction) the player writes. for example i can theme my kitchen to be \"bakery\"."):
- **The theme is free text the player writes** ("bakery" for a Kitchen).
- **The engine places the mandatory parts first**: the building's core (a Kitchen always has a Cook slot that wants Skill: Cooking).
- **The AI picks the rest of the wants and requirements from the theme.**

Claude's notes, for the designer's ruling: the AI picks from engine deals, never freely (findings: AI picks from engine deals, E-0011; left free it collapses, E-0013), and the engine adds one random want (E-0030). Without the AI, the engine's deal stands.

**Slot counts are the engine's, per room, and grow through the upgrade tree** (designer, 2026-10-31, on Claude's question whether upgrades or the theme decide how many slots: "i think number of relics/merc/captive should be fixed by engine (theme doesnt affect it), and per room. They are ofc part of the building upgrade tree. start with maybe just one merc/captive slot, then unlock as you upgrade them."):
- **How many relic, merc and captive slots a room has is fixed by the engine, per room.** The theme never changes it.
- **Each building's upgrade tree unlocks more slots.** A building starts with about one worker slot.
- So the engine owns the count and the kind; the AI fills in each slot's other requirements and its wants from the theme.

**Renovation, and the building decides who sets each requirement** (designer, 2026-10-31, on Claude's questions about rewriting the theme and what is mandatory: "yes for a cost, its \"renovation\" basically. Its up to engine to determine the requirement. FOr example, for kitchen probably engine forces the cooking required on all worker slots. For bedroom, engine ASKS ai to pick one as required maybe. what do u think? whether it is asked to ai or picked is game-designed not random"):
- **Renovation:** the player can rewrite a room's theme for a cost, and the AI re-picks its wants.
- **The engine decides each requirement.** It either fixes the requirement itself (a Kitchen requires Cooking on every worker slot) or asks the AI to pick one (a bedroom).
- **Which requirements are fixed and which are asked is game-designed per building, never random.**

**Fixed and Asked fields** (designer, 2026-10-31, on Claude's Kitchen and Bedroom tables: "ok sounds decent. save record first."). Claude's draft, accepted as a direction:
- **Each slot field in a building's design is Fixed or Asked.** A Fixed field is set by the engine. An Asked field is picked by the AI from an engine deal, reading the theme. The engine also adds one random want.
- **A work building fixes its job and asks for the flavor.** A Kitchen fixes "either · requires Cooking" on every worker slot, Tool on its first relic slots, and the Cooking want. The trait, the Style and one quality are Asked.
- **A personal room fixes only its frame and asks for everything else.** A bedroom's bed is Fixed Furniture. Its personal slot's Type is Asked (Literature for a scholar, Equipment for a veteran), and so are its servant's specific skill (or none), its Style and its qualities.
- **Renovation re-asks only the Asked fields,** so it never breaks a building's job.
- Each building's Fixed/Asked table comes with the building design.

**Construction is gone (D-0298)**, so the Skill group is 19 (the 17 non-battle skills, Combat, Magic; Artistry has since left and Tailoring joined, D-0298, so the count holds) and the Tool seed list drops the plumb line. Earlier lists here that name Construction or "the 18 non-battle skills" predate this.

**Terror works like Morale, streamlined** (designer, 2026-10-31: "okay design for terror. ideally it should be the same concept as merc morale." Then: "but streamlined". Then: "for balancing later and mathing, there is a \"morale maintaincne cost\" or somethign right? so \"captive maintenance cost\" should be like 0.75 of that or smth"):
- **Terror is consumption, as Morale is (D-0300):** a per-captive score, weekly upkeep, gating the level-up click.
- **A captive's upkeep is about 0.75 of a merc's Morale upkeep**, for balancing.

Claude's draft, for the designer's ruling:
- **Three dreads in place of six needs:** Restraint, Pain, Dependence. Each is a score; an unfilled dread is just low. Prestige unlocks each. A new good adds to the total, as with needs.
- **About 4 goods per dread (12 in all, against Morale's ~46):**

  | Dread | Goods, cheap → rare | Made by |
  |---|---|---|
  | Restraint | rope, stocks, iron shackles, cages | Workshop, Smithy |
  | Pain | switch, whip, branding iron (burns coal), thumbscrews | Workshop, Smithy |
  | Dependence | gruel, scraps, poppy, laudanum | Kitchen, Garden, Alchemy Lab |

- **Dependence is captive feeding**, so captives have no Food need of their own (answers D-0300's "whether captives have needs").
- **The goods share Morale's production chains** (Kitchen, Smithy, Alchemy Lab), so stock splits between mercs and captives. That split is the trade-off.
- **Cell relics (Restraint Type) feed Terror** as room relics feed Morale; the Overseer's level adds on top.
- Same UI: a tab per dread, scored per captive.

**Two dreads: Discipline and Keep** (designer, 2026-10-31: "hmm, i think should be \"discipline\", a more general \"captive need\", and \"fear\" maybe? fear im unsure. or we split captive food from captive need? unsure". On Claude's two-dread proposal: "yea sounds good. so sicne we want it to be about 0.75 effective compared to merc, since merc has 6 needs and this has 2, that means captive needs to be double the consumpion of merc right? which is probably ok since these two are \"wider\"."). This replaces the three-dread draft above:

| Dread | Goods, cheap → rare |
|---|---|
| **Discipline** | rope, switch, stocks, whip, iron shackles, branding iron, cages |
| **Keep** (the general captive need) | gruel, water, straw bedding, rags, scraps, poppy, laudanum |

- **Fear is not a dread.** Cell relics (Restraint, with qualities like Menacing) and the Overseer cover it. A late Prestige-unlocked Fear dread (skulls, hex totems, black candles) is possible later.
- **Food is goods inside Keep**, not a separate score.
- **Each dread consumes 2× one merc need, so a captive's upkeep is 2/3 of a merc's** (designer, 2026-10-31: "ok 2/3 works too. lets just keep that for now."). This replaces the 0.75 target. It fits, since each dread is "wider" (about 7 goods, like a need).

**Rope, switch and stocks are removed from Discipline** (designer, 2026-11-01, on the production chain page: "remove switch, stocks, rope, i dont think they were designed yet?"). The Discipline list was Claude's first draft. Discipline is now whip, iron shackles, branding iron and cages; Keep is gruel, water, rags, scraps and laudanum (D-0300 has the removals). Both lists stay a first draft.

**Whip and rags are removed; Terror's goods are not designed yet** (designer, 2026-11-01: "remove whip and rags. -- in general the terror needs thing werent designed properly yet."). What is left (Discipline: iron shackles, branding iron, cages; Keep: gruel, water, scraps, laudanum) is a placeholder. The two dreads stand; their goods get a proper design pass later.

**Terror is designed on the Morale template, each dread tier twice as wide** (designer, 2026-11-01: "we need to design the terror part now i think. now that we've designed morale and prestige properly, open the terror one and propose the tiers / design. do look at the morale first. rmb the terror one each tier has to be 2x \"wider\" than it because captives only have two of them so they carry more"). A dread tier counts as two needs: tier 1 has two items and tiers 2–4 about six each, so two dreads (about 40 items) against Morale's 60 keep a captive's upkeep at 2/3. Items are goods consumed, rooms and services, as in Morale; a tier N item uses goods of tier N or lower; the level anchors are Morale's (9, 14, 18, 20). Keep reuses the mercs' goods, so captives and mercs draw from the same stock (D-0299's trade-off).

**Keep's tiers** (designer, 2026-11-01, on Claude's Keep draft: "pen is already exists per captive, no need for it specifically. tier 2: basic clothes, herbs, linen, soap, bandages, captive living room (or somehting basically their common area where they can wash etc). tier 3: bread, juice, boots, games, towels, wooden tableware, wood (for common area upgrade to bathe). tier 4: meal, cloak, dairy products, cloak, tinctures, beer"):

| Tier (Lv) | Keep |
|---|---|
| 1 (→9) | gruel (Kitchen: grain) · water |
| 2 (→14) | basic clothes · herbs · linen · soap · bandages · the captives' common area (a room where they gather and wash) |
| 3 (→18) | bread · juice · boots · games · towels · wooden tableware · wood (the common area upgrades to bathe) |
| 4 (→20) | meal · cloak · dairy products · tinctures · beer |

- **Every captive already has a pen,** so no Pen item.
- Claude's notes, for the designer's ruling: tier 1 stays gruel and water; tier 4 lists cloak twice, so it has five items and wants a sixth; the common area needs a name.

**The Captives' Yard; Keep is settled** (designer, 2026-11-01, on Claude's notes: "Captives Yard sounds good. tier 1 is correct. last one add games."). The common area is the **Captives' Yard**. Tier 1 is gruel and water. Claude's reading: games already sat in tier 3, so it moves to tier 4, which leaves six items in each:

| Tier (Lv) | Keep |
|---|---|
| 1 (→9) | gruel · water |
| 2 (→14) | basic clothes · herbs · linen · soap · bandages · Captives' Yard (a room) |
| 3 (→18) | bread · juice · boots · towels · wooden tableware · wood (the Yard's bath upgrade) |
| 4 (→20) | meal · cloak · dairy products · tinctures · beer · games |

**Discipline's tiers: one room, upgraded each tier** (designer, 2026-11-01, on Claude's Discipline draft: "tier 1: some kind of either torture chamber os oemthing to discipline bad slaves, and a captive master or something (merc slot intimidation) in that room, and ropes. tier 2: upgrade of the above room, iron, a relic slot, meat, hides. tier 3: upgrade of the above, relic slot, tools, blunted arms, cages. tier 4: upgrade, relic slot, obedience scrolls (dark magic in workshop), steel tools."). This replaces Claude's draft:

| Tier (Lv) | Discipline |
|---|---|
| 1 (→9) | a discipline room · its captive master (a merc slot, Intimidation) · rope |
| 2 (→14) | the room's upgrade · a relic slot · iron · meat · hides |
| 3 (→18) | the room's upgrade · a relic slot · tools · blunted arms · cages |
| 4 (→20) | the room's upgrade · a relic slot · obedience scrolls (the Magic Workshop, a Dark magic slot) · steel tools |

- **Discipline follows the building shape (D-0300):** one room, an upgrade each tier, at most one slot per upgrade, plus the goods it consumes.
- Claude's notes, for the designer's ruling: the captive master is the Overseer (above: a merc job that adds XP to captives); the relic slots take the Restraint Type; the room and upgrade names are open; "tools" reads as iron tools from the Smithy (tier 3, before steel tools at tier 4); obedience scrolls are parchment at the Magic Workshop, as healing scrolls are; Discipline holds 17 items against Keep's 20 and the six-per-tier target.

**The Torture Chamber; iron tools and steel tools are goods** (designer, 2026-11-01, on Claude's names (Breaking Room, Strongroom, Deep Cellar, Black Vault; the Overseer), tools, scrolls and width notes: "uhh all bad name, just use Torture Chamber for now then. yes we want iron toolsa nd steel tools as goods. 3 yes. 4. its fine, to balance it youc an play with the room upgrades."):
- **Discipline's room is the Torture Chamber** for now; Claude's upgrade names and the Overseer name are rejected, so the merc slot stays "captive master" as a working name.
- **Iron tools and steel tools are goods,** made at the Smithy. The Infirmary's surgery consumes the same steel tools (D-0300).
- **Obedience scrolls are parchment worked in the Magic Workshop's Dark magic slot,** as healing scrolls are in its Holy slot.
- **Discipline's width stays as it is** (17 items against Keep's 20); the balance pass tunes it through the room's upgrades.
- The placeholder goods (iron shackles, branding iron, scraps, laudanum) are gone; rope comes back as a Discipline tier 1 good. Claude's notes, for the designer's ruling: rope is made at the Workshop from flax.

**Obedience scrolls become obedience collars** (designer, 2026-11-01: "change obedience srolls to obedience collar"). Discipline tier 4 consumes obedience collars, made in the Magic Workshop's Dark magic slot. Claude's notes, for the designer's ruling: a collar is worked from leather, not parchment.

**Keep tier 4 consumes potions in place of tinctures** (designer, 2026-11-01; the merge is in D-0300).

**Gruel is grain + water** (designer, 2026-11-01: "gruel is grain + water"), made at the Kitchen.

**Discipline tier 4 also takes beasts** (designer, 2026-11-01: "discipline t4 should take beasts"). Tier 4 is the upgrade, a relic slot, obedience collars, steel tools and beasts.

**Gruel needs a cook, and that is fine** (designer, 2026-11-01, on Claude's note that Keep tier 1's gruel waits for a Kitchen and a cook (Cooking is specific): "yes because captive is already \"late game\""). Captives arrive late, by when the Kitchen stands.

**Relic slots take any relic; Type and subtype are wants** (designer, 2026-11-01, on Claude's one Type per building group: "i feel we shouldnt restrict by type. the \"type\" or \"subtype\" should be a want"). A relic slot has no required Type: any relic fits, and a matching Type or subtype only raises its bonus, like the other wants. Recorded in D-0300; it changes this record's "a slot requires Types and wants qualities" (Claude's reading: for every relic slot, Prestige buildings included; to be confirmed).

(Recorded in D-0300.) **Goods are the main Morale lever; one relic per room** (designer, 2026-11-01: "so early on, the reason we have the relic system is because we envision it to be the amin way to boost merc morale (by plaicng good relics in their rooms). but now with the new system of goods, i think this is no longer true. the main way to boost merc morale is using the goods mechanic. so i think we can simplify by just having each merc have exactly one relic slots in their room after the merc quarter is upgraded. same for captives."):
- Each merc room and captive cell has exactly one relic slot; Morale comes mainly from goods.

**A building's theme shapes its Job, not each slot** (designer, 2026-11-01: "so themeing a building just affect the jobs, instead of needing ai to design for each \"slot\"."). The AI reads the player's theme once per building and shapes its Job; it no longer fills each slot's Asked fields. Claude's draft, for the designer's ruling: the theme sets the Job's title and flavor (a "candy" Kitchen's Cook becomes a Confectioner), its 0–2 wanted traits, and the Style its one relic slot wants; the skill and slot count stay fixed. Recorded in D-0300; it replaces this record's per-slot Fixed/Asked table.

## Consequences

- Open: item seeds per Type (subtypes now cover much of it); Terror's goods per dread (the lists above are a first draft); each building's Fixed/Asked slot table (with the building design); captive rerolls (eventually); traits for mercs and captives (D-0298).
