---
id: D-1119
title: Battle items show when they act: an item pop on the carrier, a stage look, a sound and a log line; packed items on the squad strip
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-25
decided-by: claude        # the designer asked for it (D-1103 point 313); how it shows is Claude's
supersedes: []
amends: []
superseded-by:
evidence: []
sources: []
---

## Context

D-1103 point 313, the designer: "still no animation / indicator of using battle items. eg bandages." The quest player (D-1116) played the sim's events, but nothing named an item. A draught's or salts' heal looked like any heal. The Bandages' share hid inside the patch-up. A bomb's opening throw had no hits, so no beat at all. The passive items never showed. The text UI hid heal events unless `--fights full` was on.

## Decision

**The moment an item takes effect, it shows on its carrier.** Four things happen together:
- the stage plays a short look, the new `item` beat (`heal`, `rise`, `buff`, `ward` or `bomb`);
- the item pop shows over the carrier, bigger than a damage number: the item's icon, its name and what it did now (`qp-ipop`);
- its E-0405 sound plays;
- a log line names it.

The GUI log and the text UI write that line with the same helper, `itemMoment` in `engine/quest/items.ts`.

| Item | When | Pop's note | Look, sound |
|---|---|---|---|
| Bandages | each patch-up heal they add to | "+N HP", their part only; the plain part keeps its small "+N" | heal, heal |
| Healing draught | its in-fight heal | "+N HP" (replaces the plain heal number) | heal, heal |
| Smelling salts | the merc stands back up | "back up, no injury" | rise, buff |
| Bomb | its opening throw (every skin breaks) | "every skin breaks"; later throws keep the attack beat named by the bomb | bomb (its element), bomb |
| Ward scroll | the first foe hit it cuts in each fight, over the merc hit | "−44% Fire damage" | ward, ward |
| Map | its carrier's check, after the panel opens | "+10% level"; the panel shows "🗺️ Map +10% level", and the level it shows counts the Map | buff, buff |
| Whetstone, Padded jack, a counter, a ward scroll or a T4 item that answers this quest | once, at the quest's first fight, after the fight opens; a 0.45 s wait each | "+10% damage", "+10% max HP", "no Vampiric, +20% damage", "Undying softened, +69% damage" | buff (ward for a scroll), buff |

**Packed items show on the squad strip.** Each merc's card carries its item's icon and name in words. A once-a-quest item is struck through with "used" once it fires.

**Icons.** One glyph per battle item, `itemGlyph` in the icon registry (`engine/data/icons.ts`):
- the T1, T2 and T4 items have their own: 🩹 🪨 🦺 🗺️ 🧪 🧂 ☀️ 🔥 🕯️ 💨;
- a T3 family takes its good's: ☠️ coatings, 🧿 charms, 📜 ward scrolls, 💣 bombs.

The board's item picker still draws an item as its goods' pictures.

**The engine says which item did it, with display-only fields.** No rule reads them and no rng is drawn. The golden file is unchanged.
- a heal event's `cause` (the item id) and `boost` (the Bandages' part of a patch-up: the heal with them less the heal without them, under the same cap);
- a check event's `item` (the Map);
- a merc FightUnit's `passive` (its item that works all fight in this fight).

**Text-UI parity.** The text UI prints an item line under its event, even with the fight's blow-by-blow off:
- a draught, salts or the Bandages' part;
- the Map on a check;
- a bomb's opening throw;
- the items at work at every fight's start.

## Consequences

- Tests:
  - `test/quest-player.test.ts` plays runs with packs set by hand (bandages, draught and salts; whetstone and jack; maps; a bomb on Iron-skinned; a ward scroll on Fire-touched). It checks each item's pop, look, sound and log line against the engine's events, the first-fight-only flash, the Map's panel and the text UI's lines.
  - The GUI check is `test/gui/battle-items.mjs` (save by `battle-items-save.ts`, port 5196, AI off). Both items show on the cards, the draught and Bandages pops show with their heal motes, a glow and a ring on the stage, the log names both, the used draught is struck out, and there are no console errors.
- Left out:
  - A coating's or charm's own moment when its mod would have fired. The sim has no event for a mod that did not happen, so these show as the first-fight flash only.
  - The bomb's later throws get no item pop. Their attack beat is already named by the bomb.
  - The board's item picker still shows the goods' pictures, not the new glyphs.
