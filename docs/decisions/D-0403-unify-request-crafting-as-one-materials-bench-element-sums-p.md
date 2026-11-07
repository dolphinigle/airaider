---
id: D-0403
title: Unify request crafting as one materials bench: element sums plus star bonus
status: superseded          # proposed | accepted | rejected | superseded
date: 2026-11-06
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: [D-0402]            # e.g. [D-0003]
superseded-by: D-0425            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0096, E-0088]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0392 made crafting a money path; D-0393 to D-0398 designed divisions, Pieces, Edits and a ratio bench. Round 2 of the third family (E-0096, D-0402) proposed three bespoke acts and the designer found them weak ("neither looks strong. did you read what we settled for smtihing and alchemy?"). The designer then simplified to **one bench for every request and recipe**, with Claude drafting the details and the designer correcting them in small loops. Evidence: E-0097 (exact-sum fillability), E-0098 (week-by-week paper playtest and the playable mocks). This record is the **current spec**: it says what to build. The verbatim rulings are logged at the end.

## Decision (current spec, accepted 2026-11-06)

**One idea:** a **recipe** is a target you know; a **request** is a target someone gives you. Both are solved on one bench: pick Materials whose element amounts hit the target while keeping their stars high.

### 1. Three material groups

| Group | Skills | Elements (4 to 5 each, examples, to be finalised) | Makes |
|---|---|---|---|
| **Pieces** | Smithing, Tailoring, Crafting | Metal, Hide, Cloth, Wood, Bone (the Kinds of D-0395) | Pieces (weapon, armor, clothes, furniture, tool) |
| **Goods** | Alchemy, Medicine (Doctor), Cooking | Fire, Water, Earth, Air, Spirit | goods (potions, oil, medicine, bandages, dishes) |
| **Inspirations** | Lore, Roguery, Artistry | Glory, Grief, Dread, Piety, Wit (Roguery uses them as claims) | Pieces (book, map, painting, statue, counterfeit, false papers) |

Each group has its own elements, Materials, shelf and Market stock. The request **type** (weapon, book, potion, dish ...) only decides **which skill is tested** on the crafter. Group elements never mix, so no element-to-type compatibility table is needed beyond the type's group; a finer table (an element not applicable to a type inside a group) can come later.

### 2. Material

- **One element** of its group, **amount 1 to 3**. (Elements are the matching vocabulary only.)
- **Base star** (1 to 5): becomes the result's **Craftsmanship**. Never rerolled.
- **0 to 3 qualities**, each with stars (1 to 3). Qualities are **separate from the group elements**: a Metal 4 sword can carry a Fire quality. They are the typed slots of D-0396 (Skill, combat Element, Style) and what bonus asks check.
- **0 to 1 trait**, rolled with the Material and shown. A trait is a conditional multiplier by use: Toxic counts x0.2 in Cooking, x1 in Alchemy. Claude's reading: the multiplier applies to that Material's star contribution to the average, so there is one formula. A harder request can **ask for** a trait ("must include Toxic"), which turns the penalty into a requirement.
- **Identify is engine-dealt.** There is no per-slot player choice (the A-or-B table was dropped as a chore).
- Stock and Market are listed **grouped by element**, sorted by amount then star.

### 3. Request

- A type (picks the skill), **1 or 2 elements** with exact amounts (never 3 in the early game), optional **bonus** (a quality with a minimum average star) or a required/wanted trait, a client, pay and a due date.
- **3 to 4 orders a week**, mostly dealt at random. A board that is mostly unfillable is fine as long as one order is fillable. (Mock default: 1 of 4 built from the player's stock.)
- Harder requests ask for traits and, later, more elements.

### 4. Bench and result

- Pick up to **3** Materials (skill may raise this later). **The element sums must match exactly** in this stage; near bands (off by 1 or 2 lowers the band) return when requests get more complex (E-0097).
- **Craftsmanship = average effective star** of the picks. **Pay** rises with Craftsmanship; the bonus adds 25% (mock formula: points x 2.5 x (1 + average star)).
- Materials are consumed. Output class follows the type: Pieces for Pieces and Inspirations, goods for Goods (D-0396).
- "Suggest a set" is the Repeat best rule (D-0394): one click fills the best exact set from stock.

### 5. Reroll (designer)

A reroll costs a **currency** and one bench action and **redraws a Material's qualities only**. It never changes the element, amount or base star. It is **a risk, as in Path of Exile**: the new qualities replace the old with no keep-old step, and may be worse. The currency is minted by Alchemy (D-0398). Protection (D-0398's Lock) is not proposed.

### 6. Progression (not in the first slice)

Tier II Materials (two elements) and tier III, three-element requests, Alchemy Combine (two tier I into one tier II), near-miss bands, skill-set pick count (2, 3, 4), the Chronicle as the source of Inspirations (a hard-quest win drops a Glory Material), Roguery's delayed examiner check and Heat (D-0399). The Chronicle idea is the designer's and is alive; the third-family acts of D-0399 and D-0402 are not.

### 7. What to build first

One bench engine and three data tables (elements, qualities, traits, request types). **Build the Pieces group first**; Goods and Inspirations are data on the same engine. Every screen needs a plain-text form (the mock `bench-mock.html` is the reference UI and text flow). Numbers in the mocks are illustrative and unbalanced; the balancer decides (BT-008 and a new BT item for the bench).

## Evidence

- **E-0097:** with random orders against random stock, exact fill is rare (2 to 26% at 3 picks); orders must be built from stock or the board will be mostly unfillable (the designer accepts that), and the star goal competes with exactness in about 35 to 45% of requests.
- **E-0098:** a 52-week greedy playtest was stable (shelf never starved) but thin under strict near caps; the KISS rules (one element per Material, 1 to 2 element requests) raise exact fill to 28% (stock 12) and 42% (stock 16) per random order, with at least one fillable order of four in 97 to 99% of weeks, and exact sets differ by about one star, so the star choice is real. Mass A-or-B identify was a chore (about 30 s for 12 Materials, 50 s for 24), so it was dropped.
- Playable mocks: bench https://claude.ai/artifact/E8SLsUP3nUkTcpiXXmT9ZQ (file `experiments/E-0098-paper-playtest-of-the-unified-materials-bench-over-52-weeks/bench-mock.html`), identify table https://claude.ai/artifact/Use2Nv5Gd5ByvnumBDbRZi (dropped), fuller design page https://claude.ai/artifact/SGC5oHurJ2kd2ZifrYxFGE (earlier multi-element version, partly stale), research page https://claude.ai/artifact/3FNibtgB8aoHgpxjJFqaTZ (round 1 and 2 commission research).

## Consequences

- **Supersedes D-0402** (rejected). **Shelves, not deletes:** D-0398's ratio bench, Fold and Edits on a Piece (the reroll currency idea and Alchemy as mint survive), D-0399's Motif hand, Ledger and Tells sheet (Chronicle, Heat and Provenance may return as layers). D-0395's Kind tag becomes the Pieces element; D-0396's typed Piece slots become the qualities.
- Accepted 2026-11-06; design/crafting.md carries the living spec and design/requests.md points to it.
- **Open for the designer:** formal acceptance; the first slice's data tables (Pieces elements, traits, request types, quality pool); the skill's role (picks, tier, star cap); how Craftsmanship and qualities become a Piece's stats and slots (D-0396); whether the Chronicle feeds Inspirations; how the weekly board mixes the three groups; what an element sum means on worn gear (recommend display only).

## Designer rulings log (verbatim, 2026-11-06)

1. After the rejection of D-0402: "neither looks strong. did you read what we settled for smtihing and alchemy?"
2. "we want it to tie to materials. for smtihing, materials are rdirectly crafted to the end result with reroll currencies etc. For alchemy, each material has qualities (eg Doctor stars etc) and elements, the goal is to construct a recipe via elements WHILE getting good qualities."
3. "ok after thinking, i think we overhtinked it. lets just unify these all systems as one for now. so unify this "request crafting" system to the alchemy/smithing hybrid system. Client request is asking for eg "weapon with 5 FIRE and 3 WATER" for example. you look through your material list and picks (up to three?) so that the elements sum exactly the request. the request can have additional such as "bonus for wolfkin style stars", which are averaged from the materials. you can use currencies to reroll material qualities but not the elements. Initially the materials came simple, usually just one element each, but as you level up the materiasl become more complex maybe. the type of the request (eg weapon, book) simply determines what skill is tested on the crafter. what do you say?"
4. "we can make a element -> compability table later. for example, say we have the WATER element. it is not applicable to weapons for example"
5. "anyways i am pretty conifdnet on this aspect of combining all to just one system. pls design and propose. you may think several alternatives"
6. "order board dealt is mostly unfillable is fine. you get like 3-4 orders per week so as long as one is there its fine. ok i like this system. can you mock it and see if it works in the game. concept here is a pen-and-paper mock. just to see if it works. if you think it works, create another artifact then we'll get into the concepts for this mech"
7. "the most improtant aspect is,of course, is it fun?"
8. "im overwhelmed. lets KISS for now: each material has only one element and can range from 1-3. the materials have star (which will go to craftsmanship), and 0-3 qualities with stars. That way you can make the material list sorted / grouped by their element. dont have three element requests, lets say this is beginning-to-middle game where the requests and materials are still simple-ish."
9. "ok thats good. the reroll thing still neesd to be thought about, but the concept is good. i like this. so i think you still want to divide into three groups, by the material. Smithing/Tailoring/Craft, Alchemy/Medicine/Cooking, and Lore/Roguery/Artistry. The "elements" should be different for each. For example, Alchemy/Cooking element can be Fire/Water/etc. The smithing/tailoring is like Metal/etc. Lore/Artistry materials are inspirations. Materials can have traits too, eg Toxic for the alchemy/cooking (which gives -80% multiplier when used in cooking), etc. what do you think of this system?"
10. "traits: sounds good. also sometimes harder request can ask for these traits / want the traits. yes metal 4 sword can still carry fire quality -- quality are SEPARATE from these elements. 4-5 elements per group is right. later when we identify a material, player should be given a choice between two options for each i think."
11. "what i meant is we have this menu where we can mass identify etc right? for the materials it should show as table to pick A or B for each in mass fashion too. is this chorey or not? if too chorey nvm but mock it fisrt and sho wm"
12. "yea too chorey. ok nvm"
13. "reroll should use a currency to reroll material qualities but not the type/base star. thats it."
14. "no, no "keep either". it should follow path of exile where reroll is a risk"

**Acceptance (2026-11-06), verbatim:** "yes i accept it. we can refine it later but good enough for now."
