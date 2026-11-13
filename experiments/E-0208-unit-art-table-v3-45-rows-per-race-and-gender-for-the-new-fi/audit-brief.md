# Audit brief: no two characters alike within a gender (E-0208)

The designer (2026-11-13): "pls check that across ALL RACES but on the same gender, there are no two characters with the same persona right? even among say bad boy there are differences?", then "same as clothing".

You audit ONE gender's six tables (`table/<race>-<gender>.json`, 270 rows) and fix them in place. The tables are now the source of truth: edit the JSON directly. The writer generator files (`writer-*/`) are history; don't touch them.

## What "the same" means

- **Persona:** two rows are the same character when a player who met both would say "that's the same guy/girl again". That covers the same hook, motive, quirk or joke even in different words. Examples: "bitter survivor who trusts only his tiger" vs "bitter survivor who trusts no one"; two bards who sell one love ballad in every town; two drill-mistresses who correct every stance; two "goes red when thanked" toughs. Different words with the same idea count as the same. **Within one archetype family** (all the bad boys, all the kuuderes, all the genkis), every member must be a clearly different take: a different motive, flaw, way of showing the trait, or relationship to the company. Compare every pair inside each family across all six races, not just rows on the same key.
- **Clothing:** two outfits are the same when they would draw as the same outfit: the same main garments in the same cut, recolored. Examples: three white double-breasted chef's coats buttoned tight; two smith's aprons over a bare chest; two black or crimson leather harnesses over a bare furry chest; two open sleeveless work vests over pecs and abs. Shared garment types are fine across different looks (many men will be bare-chested, and that's the brief). The silhouette, the main garment and its cut, and the accents must differ. Check every pair on the same key first, then within each clothing family and subtype across keys.

`dup-scan.json` lists word-overlap candidates (`<gender>-twist`, `<gender>-clothing`). They're only hints: many are fine, and real duplicates can share few words. Read the rows themselves.

## Fixing

- Change the lesser row of a pair: give it a new twist, or a new outfit, or both. Keep its `key`, `skill`, `class`, `body`, `clothing_family`, `furry` and quota counts unchanged, and keep its archetype family where you can. If you change the family, keep rule 7 below.
- Keep every rule in `brief.md` (read it): the setting is medieval to musket; characters are hot but SFW; adults only; fur rules; the persona cap is 6; one key's family appears in at most 2 races; colors are distinct within a table.
- Set `action` to `edit` on a changed row (a `new` row stays `new`). Append to `change`: "; audit: <what changed and why>".
- When you change an outfit, update `clothing_subtype` and `colors` if they no longer fit.

## Done when

`node experiments/E-0208-.../table-check.mjs` (no arguments) prints ok for every table and no spread lines, and you have compared every same-family pair and every same-key outfit pair in your gender. Then run `python3 experiments/E-0208-.../dup-scan.py` and look over what's left.

Write `audit-<gender>.json`: an array of {table, key, field ("twist"|"clothing"|both), was, now, duplicate_of}. Report the number of rows changed, and a few examples. Don't commit, and make no API or image calls.

## Clothing variety within a family (designer, mid-audit)

"for example, armor can vary, like full armor white, full armor black, chain armor, sleeveless armor, etc?" Spread the subtypes on purpose:
- **Armored:** full plate (white-and-gold paladin and black knight count as different looks), chainmail, scale, brigandine, lamellar, half-plate, sleeveless or one-shouldered armor, a breastplate over bare skin, leather armor.
- **Skimpy, revealing and military:** the same idea; for military, for example, fitted vs open, and cavalry vs infantry vs naval.

A strongly different color identity with different trim counts as a different look; a plain recolor of the same garment and cut doesn't. `clothing_subtype` names the variant.

## Blends (designer, mid-audit)

"you can 'combine' personas / clothings to achieve this effect. for example, bad boy tsundere."
- **Personas:** a row may mix two archetypes. `archetype_family` is the main one and counts for the caps and the spread; the twist names the blend.
- **Outfits:** an outfit may mix two clothing ideas (military + harness, plate + loincloth). `clothing_subtype` names the mix, and `clothing_family` stays the counted family.
