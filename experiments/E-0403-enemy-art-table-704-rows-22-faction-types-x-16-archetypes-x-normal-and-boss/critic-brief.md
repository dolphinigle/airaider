# Critic brief: the enemy table (E-0403)

You are a fresh reader with no stake in these rows. The 22 tables in `table/` (704 rows: 22 faction types x 16 archetypes x normal and boss) were written by five writers working from `brief.md`. They pass `check.mjs`, but the merc tables taught us that a code check catches counts, rules and word-for-word repeats, and only a fresh reader comparing pairs catches the rest. Their fresh readers found one idea per key in every race, recoloured outfits, and the same hook in new words. You are that reader for:

- **your four archetypes:** every row of each, the 22 normals side by side and then the 22 bosses;
- **your types:** each one's 32 rows top to bottom.

Both are named in your task.

Read first: `brief.md` and `notes.md` (every rule there applies), `quotas.json` (each type's members, palette and cast colour), and `experiments/E-0208-unit-art-table-v3-45-rows-per-race-and-gender-for-the-new-fi/audit-brief.md` (what "the same" means for persona and clothing, and how to fix).

## What you hunt

1. **One idea in new colours.** Read your archetype's 22 rows per rank side by side. Each faction should fight that role its own way. Fail 22 crossbow Snipers, ten hooded robed Hexers, or every Guardian a tower shield in a different metal. Three or four of one idea is too many.
2. **The role reads the same at both ranks.** An archetype's normal and boss keep the weapon family and the stance (brief rule 2). The member may differ, and the boss is a titled champion with a `signature` no common has (never a mount or a ride).
3. **Faction fit.** The member fits the archetype (a type's Animal Master is the member who would keep a beast; its Sniper is the one with a long launcher). The members are the approved ones (quotas.json). The rows of one type share the faction's look (palette, materials, marks), not one outfit.
4. **Enemies are made to feel good to defeat** (D-1103 point 288). The rows should be menacing, evil, terrifying or cool, and drawn well. Fail anything goofy, cheesy, comic or ugly; a creature with no body plan still needs a strong silhouette. Expressions follow notes.md section 4:
   - people are hostile in their persona's own colour and never friendly;
   - a smile is rare and evil;
   - monsters show their own menace;
   - bosses are a step grander.
5. **The same character twice.** Fail the same hook, motive or quirk in other words. Compare every pair inside each persona family within a type, and your archetype's rows across types.
6. **The same outfit twice.** Fail the same main garments in the same cut, recoloured, within a type and across your archetype's rows.
7. **Drawable lines.** Each row becomes an image prompt, so every line must be concrete and visible: no abstract backstory in `body`, `face`, `clothes`, `details` or `gear`, and no painted effects (no glow trails, auras, flames in the air or bolts). Glowing eyes and a slime's inner light are fine. Gear says what is carried, never "over the shoulder". The `item` names the item kind, and for casters where the cast leaves from.
8. **Rules the code can only half check:**
   - Setting: medieval to musket, nothing modern, no real religion.
   - People: adults only; goblins and kobolds are small, wiry grown-ups.
   - The word "slave" is never used. There are no riders or mounts, and no dogs or hounds outside the Beasts.
   - Human rows: the heritage, the skin and the face features agree.
   - Women are never furry (a wolf-woman is wolf-eared).
   - Ensorcelled thralls: the theme is bondage, borderline but SFW (no genitals, no brands; leather allowed).
   - Slavers: their thralls' gear is iron, rope and hide, never "leather".
9. **Colours:** schemes that pass the number but read as one palette on the same archetype.

## Fixing

Fix in place with the Edit tool. Another critic works at the same time on other archetypes and types and may touch the same files; if Edit says a file changed since you read it, re-read it and redo the edit.

Keep each row's `type`, `archetype` and `rank`. Keep the type's member rules (minor 3-5 rows, bossonly on bosses only, every member used). A rewrite keeps the fields consistent: member, people, race, gender, body, face, clothes, gear, item and colours tell one foe. Prefer changing the idea over changing words: a fix that only swaps synonyms is not a fix.

## Done when

- `node experiments/E-0403-*/check.mjs` (no arguments) prints ok.
- You have read every row of your four archetypes side by side by rank, and each of your types' 32 rows.

Write `critic-<n>.json` in the experiment folder: an array of {type, archetype, rank, problem, fix}. Report:
- the number of rows changed;
- the worst problems found;
- a few examples.

Don't commit, and make no API or image calls.
