---
id: D-1121
title: Memories and the chronicle built: one list of entries naming their people, a kinds table, gone units keep cards
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-26
decided-by: designer      # the design is the designer's (D-1103 points 336-338, 449, 464-466; design/memories.artifact.html); how the engine does it, and the details listed as Claude's, are Claude's
supersedes: []
amends: []
superseded-by:
evidence: []
sources: []
---

## Context

D-1103 point 498: build v5's designed systems overnight. This is the Memories and Chronicle system, as the design page `docs/design/memories.artifact.html` settles it (D-1103 points 336-338, 449, 464-466). The designer, verbatim: "memories should be one LONG list that references ppl, so A's memory isnt stored in A, but the list of all memories fileterd to those including A. for v5 i think its sufficient just to make them viewable etc." (point 465); "just make sure "kind" is extendable. also should have a free text or osmething for describing random ones or is htis not necessary? yes thralls should keep memories too." (point 466); "for memory: i think use RARITY instead of STARs. so use the rarity table for most thigns." (point 338).

## Decision

Built as the page's model says. Code: `v5/src/engine/chronicle/index.ts` (the system), `v5/src/engine/types/chronicle.ts` (shapes), `P.memories` in `params.ts`, the text screens `v5/src/cli/screens/chronicle.ts`, the web panel `v5/src/web/screens/Chronicle.tsx`, tests `v5/test/chronicle.test.ts`.

**The list.** `s.chronicle`: one array of entries `{ week, kind, people: [{ id, role: 'who' | 'with' }], all?, place?, about?, line?, rarity }`. No text is stored but `line`. `all` is "the whole company": the ids of the mercs and thralls in it that week, stored once on the entry (the page's "the entry stores who that was, once"). `place` is a LOCATION id (`data/locations` dir). `about` holds the facts the template reads: `ref` (a quest id, a skill, an injury kind, a ticket source, a leave cause), `name` (the quest's title, the boss's or the wound's name as it stood: a quest leaves the board, so its name is kept), `star`, `difficulty`. `rarity` is a tier of the loot table's RARITY (0 Common .. 12 Mythic++). Entries are written once and never changed. `step` shares them between states, as it shares `history`.

**The kinds table** (`MEMORY_KINDS`): one row per kind, with its sentence templates, its rarity rule (`star`, `difficulty`, `boss` or `given`, plus the rule in words), the words for its `{how}` field, and an optional fold line. Adding a kind is adding a row. The rows are the page's 17 kinds: joined, enthralled, captured, quest_won, quest_lost, boss_beaten, injured, healed, skill_star, tie, found, event, died, left, sold, freed, first and moment. A template's `[ ]` part shows only when its fields are filled. When a row has several templates, the first one whose fields are all filled is used ("{with} captured {who} at {place}." / "{who} was taken into the pens.").

**Star to rarity:** the engine already has a mapping, `inventory` `starTier` = round((star − 1) × 2). 1★ is Common, 2★ Uncommon, 3★ Rare, 4★ Epic and 5★ Legendary (the page's "a 5★ recruit is a Legendary memory"), and a half star is the "+" tier. It is the inverse of `revealStars`.

**Writers.** `chronicleStep(input, s, ev)` runs after every `step` (index.ts). It writes entries from two things. The first is what changed on each merc and thrall that was there before the step: a skill star risen (by a Star-up, a raise item or a new skill from an item) and a wound taken or healed (by a fight, a hazard, a Patient bed or a potion). The second is the step's events:
- `hire` gives joined (who; its origin's words: "a 3★ recruit from the Inn"), and a captive won over gives joined ("captive", with the Warden).
- `enthrall` gives enthralled (with the Warden).
- `keep` gives captured. When the captive's Unknown came from a quest, the entry names that week's quest squad as `with` and its place.
- `questEnd` gives quest_won or quest_lost (the squad as who, the LOCATION, the quest's title and difficulty), boss_beaten, and the company's firsts.
- A rare find from a quest's loot, an event or a Prestige prize gives found. A find from a quest names the squad; the others name the whole company.
- `dismiss` or `leave` gives left. Selling a thrall, or a captive from the pens (at the Market or a Broker's Hall request), gives sold.

`newGame` writes the founders' joined entries. Other systems write through `remember(s, { kind, people, all, place, about, line, rarity })`. This is the API for the Relationships system's `tie` entries, using `P.memories.tieTier`.

**Gone units keep a card.** `roster.fallen` is now a `GoneCard` for every unit that goes: mercs dismissed or leaving over Food or Drink as before, and now thralls sold and captives sold from the pens. A card holds the id, name, race, portrait (`artKey`), star, what it was (merc, thrall or captive), how it went (`dismissed`, `hunger`, `thirst` or `sold`), the week it went and the week it joined. A met captive that is sold never joined, so it gets no card and no entry. A captive in the pens has no page, but its captured entry names it. Thralls keep memories: the same writers and the same filter cover them.

**Reads (both UIs).**
- `memoriesOf(s, id)` gives the list filtered to a unit, and `sharedMemories(s, a, b)` the entries naming both. `memoryText` gives an entry's sentence.
- `memoryRows(s, id)` is the Memories tab: oldest first. Common-word entries of a kind that has a fold line are folded by season into one row ("Won 6 quests, with Tomas, Ilse and Garr."), placed at the season's first such entry. A lone one stays a sentence.
- `chronicleView(s)` is the Chronicle: the entries of Rare and up, grouped by season, then the memorial of every card, newest first.
- Weeks show as year and season: `calendar.ts` `seasonLabel` ("Y1 Spr") and `seasonKey`, both added from the existing `yearOf` and `seasonAt`.

**Screens.**
- In the text game, the merc and thrall card ends with its Memories block.
- The Chronicle is a new engine screen, `chronicle`. The choice id `chronicle` opens it from the base, the board and the Roster (`show chronicle`).
- On the web, the merc card has a Memories section. The Chronicle is a plain screen, opened from the base's list and by a 📜 button on the Roster.

In v5 nothing reads the list for game logic, Morale or odds (point 336).

### Claude's details (implementation and readings)
1. **One central writer after every step**, reading events and unit diffs. Each place where things happen does not call the chronicle itself, so a new path (a new item that raises a star) is caught with no extra code. The foresee copy and the prepared week run outside `step`, so they write nothing.
2. **The quest's boss:** every won quest beat its boss, so writing boss_beaten on every win would double every week's entry. A boss_beaten entry is written on a win only when its rarity reaches the chronicle's floor (Rare; that is hard and nightmare quests). An easy or medium quest stays one entry. On a loss, no boss entry.
3. **Firsts (kept small):** the company's first quest won, and its first win on medium, hard and nightmare. One entry per quest: when the first win of all is also the first of its difficulty, only "first quest won" is written. Each first names the squad as who and the whole company as there.
4. **Found** is written for rare finds from a quest's loot (P.finds), from an event and from a Prestige prize. A rare reveal of a recruit or captive is its joined or captured entry instead, and identifying a Material is not a find.
5. **Injured** carries the quest's LOCATION when the wound came on a quest. Healed carries the wound's name and star.
6. **Skill stars:** each ½★ rise above 1★ is an entry, with rarity from the new star. A 1½★ rise is Common+ and folds.
7. **The merc page** shows full sentences ("Ines Ashford won …"), not subject-less ones, so both lists read the same.
8. **Sentence touches:** a quest's title is quoted ("won the quest "Hunt in the spill town""), since titles are imperatives. A LOCATION's leading "The" is lowercased mid-sentence.
9. **Kinds with no writer in v5:** died (no deaths, D-1112), freed (no way to free a unit), event and moment (the events rework writes them), and tie (the Relationships system writes it). Their rows and templates are in the table.
10. **Fallen's 'sold' cause:** the report's "saw X leave the company" note now reads only Food and Drink leaves (`week/notes.ts`), so a sale is not a leave. The web Roster's Fallen drawer lists sold units with 🪙.

### Numbers (P.memories): every one from the page, or Claude's reading of it
- `questTier` { easy 0, medium 2, hard 4, nightmare 6 }: the page says "easy Common to nightmare Epic". Claude's reading is one word a step.
- `bossUp` 1: "the quest's, one tier up" (one tier of the 13).
- `firstTier` { won 10, medium 10, hard 11, nightmare 12 }: the page says "Mythic tiers". **Claude's placeholder spread, no formula** (display only).
- `tieTier` { friends 2, married 8 }: "friends Uncommon to married Legendary" (the end points; the Relationships system sets the steps between).
- `chronicleFrom` 4: "the chronicle shows Rare and up".
- `foldWord` 0: "Common entries folded by season" (the Common word: Common and Common+).

None of these numbers touch balance. Rarity here is display only.

## Consequences

- The save gains `s.chronicle`, which grows by a few entries a week. A fallen card is larger. No migration is needed (D-0449).
- The page's "later" items are not built: mercs recalling memories in bubbles and events, the world map marking places, and AI-written lines.
- `remember()` and `MEMORY_KINDS` are the seams for Relationships (ties) and the events rework (event and moment lines).
- ARCHITECTURE.md lists the `chronicle/` module and the `chronicle` choice id.

## Sample for the designer

Text game, seed 7: `new --seed 7`, `auto --weeks 20`, then `do m2 dm` (dismiss Xiu Li), `show chronicle`, and Sela Thorne's card (`do back m2`). The rows are written by the engine; the web panel shows the same ones.

```
Chronicle: the company's story, Rare and up (4 of 18 entries; a unit's card holds all of its own)
  Y1 Spr
    Ines Ashford joined the company: a 4½★ founder. (Epic+)
    The company's first quest won: Ines Ashford at the strangling jungle. (Mythic)
  Y1 Win
    The company got a 4★ recruit Unknown. (Epic)
    Wren Greaves joined the company: a 4½★ recruit from a Prestige prize. (Epic+)

Memorial (1):
  Xiu Li ★★, easterner merc: dismissed, Y2 Win (week 21; 20 weeks with the company)

(Sela Thorne's card, its last block)
  Memories (12; the Common ones folded by season):
    Y1 Spr  Sela Thorne joined the company: a 2½★ founder. (Uncommon+)
    Y1 Spr  The company's first quest won: Ines Ashford at the strangling jungle. (Mythic)
    Y1 Aut  Sela Thorne and Ines Ashford won the quest "Scout the carved underhall" at the carved underhall, on easy. (Common)
    Y1 Win  Sela Thorne was hurt: Twisted Ankle (1★) at the impossible peak. (Common)
    Y1 Win  Won 3 quests, with Ines Ashford. (Common)
    Y1 Win  The company got a 4★ recruit Unknown. (Epic)
    Y2 Sum  Sela Thorne and Ines Ashford won the quest "Raid the dug-in ruins" at the dug-in ruins, on easy. (Common)
    Y2 Aut  Won 2 quests, with Ines Ashford. (Common)
    Y2 Aut  Sela Thorne was hurt: Black Eye (1★) at the ice palace. (Common)
```

A golden test (`chronicle.test.ts`, a hand-made hard win) shows the big moments: `Ines Ashford won the quest "Hunt in the spill town" at the spill town, on hard.` (Rare), `Ines Ashford beat the Lich Queen at the spill town, on hard.` (Rare+), `The company's first hard quest won: Ines Ashford at the spill town.` (Mythic+).
