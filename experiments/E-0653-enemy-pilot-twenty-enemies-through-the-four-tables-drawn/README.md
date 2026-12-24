---
id: E-0653
title: Enemy pilot: twenty enemies through the four tables, drawn
date: 2026-12-24
status: done
type: lab
question: Do the four agreed enemy tables give good enemies, and does a sheet drawn without a splash hold up?
verdict: Yes, the four tables give good enemies; every enemy gets a splash all the same.
decisions: [D-1103]
commit:
---

## Question

Whether the four tables of D-1103 point 2268 work as written, before the whole enemy table (3,360) is started; and, from point 2272, whether normal and elite enemies, which show no splash in play, can have their sheet drawn from words alone.

## Setup

- Twenty enemies, twenty factions, one for each of the 20 archetypes, 9 normal, 7 elite, 4 bosses. The writer picked the places; code rolled nothing.
- `enemy.py`: `concept` (Opus medium, one call), `splash`, `sprite`, `art` (Opus low, one call each) -> `table/*.json`. The briefs: `concept.md`, `splash.md`, `sprite.md`, `art.md`. Inspiration dealt: three ideas a faction from E-0652, the pose chart of E-0213, the pose pools of E-0639/E-0646.
- `enemy.py splashes`, `sheets` put the prompts together (`prompts/`): `splash-*` about 270 words (whole square, Clean Cel B, no faces), `sheet-*` from the splash, `words-*` from the concept row alone (16 normal and elite), about 430 words, Shaded Mini G on a new layout of seven cells (4 over 3, thin cyan lines).
- Drawn on the Codex subscription, six at once: 20 splashes in 5 minutes, 36 sheets in 7. No refusals.
- `see.py`: Haiku reads (Claude never looked at the pictures). Page: `page/build.py`, artifact https://claude.ai/artifact/WMjX3VJcUUASykoSrh7cBu (slug edbe1963-a0d0-4107-ad2c-965085b34fb4).

## Result

- All 36 sheets hold seven pictures, four over three. One weapon runs off an edge (the dragon priest's wind-up).
- With and without a splash: Haiku compared the 16 pairs in both orders. It chose the words-only sheet 20 times and the splash sheet 12 (mean marks 6.9 and 6.6), but it chose whichever it saw first 24 times of 32. So: no sign that the words-only sheets are worse. The designer decides.
- Changed by hand after reading: two standing rules in the concepts ("pointed ears", dragon horns); in table 4 smiles, "the viewer", smoke and sparks. The briefs now say all of these.
- Two splashes drawn again: the golem's had three heroes in it (the prompt now says the enemy is alone); the dryad did not look like a foe (the brief now says helpers are foes too).
- Left: a weapon that changes hands on the wolfkin's sheet and on the enchantress's words-only sheet; the crab's attack reads as going left.

## Next

The designer: "they look fine", and a splash for every enemy (D-1103 point 2273). After the drawing, `art.md` and `enemy.py` got the stricter wind-up wording and the monsters' agreed proportions line; nothing is drawn with them yet.

**The next job (point 2276): the concept table for all 35 factions, 96 rows each. Text only, table 1 only.** "ensuring that they MAKE SENSE. variety is less important here but still good to have. like mercs do them with one writer so they can vary among the rows". In a new experiment:

1. Read `docs/design/unit-art.md` "Who follows what" and section 13, then `concept.md` here (its brief; add: sense before variety, two versions, all 16 archetypes at three ranks).
2. **One writer a faction, Opus medium, as the merc tables were made:** a draft call that sees the whole faction (its members, feel, clothes, colours and its E-0652 ideas), picks the four archetypes to leave out with a reason, and gives one line for each of the 96; then it reads the 96 lines for sense and repeats and changes what fails; then the rows are filled in from the draft, every call seeing the whole draft. Code rolls nothing and only counts.
3. **Bandits first.** Claude reads all 96 and mends the brief before the others run, a few at a time.
4. Checks: code (fields, words, standing rules); an Opus low reader a faction for what makes no sense and for repeats, rewrites, a second read; then a light read across factions, archetype by archetype.
5. Show the designer counts and samples on an artifact, never the whole table to read (point 293).

Not asked for yet: tables 2 to 4, any drawing, the Godot test of the pilot's sheets. Unanswered: whether two versions of each enemy stay (assumed yes, point 1693).
