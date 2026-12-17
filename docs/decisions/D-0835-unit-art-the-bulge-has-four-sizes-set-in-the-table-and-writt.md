---
id: D-0835
title: Unit art: the bulge has four sizes, set in the table and written by the pose writer with fixed phrases
status: superseded          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: [D-0588]
superseded-by: D-0837      # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0354, E-0213, E-0211]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0588 made the bulge the men's equivalent of bust size, hinted through the cloth and never drawn as a shape, with fullness words on loose or heavy cloth ("loose trousers full at the front"). In E-0354's human-race samples the Nordic Dane-axe reaver's trousers drew flat with those words, and the designer: "try for the nordic one (and this is a recurring issue) that the "bulge" thing isnt right yet so far ... we want his pants in the crotch area to appear a little more "full" but it should NOT draw explicit outline." Four rounds of direct splash tests on him ($0.25, E-0354 `tests/bulge.json`): fullness words drew flat or faint (the designer: "those still look pretty bad actually. i think you want to say something like that the crotch area bulges hiding a big genital inside it, without outlining its content"); naming the hidden genital drew a smooth rounded front with no outline, and three strengths read apart. The aim (designer): "we want to figure out if we can tune so that we can also use "lever" for "crotch area size" for men, mirroring boob size for women", "instead of explicitlys aying small/medium/large/very large, we want to figure out what instruction to use for each".

## Decision

The designer, 2026-11-16: "very good: hiding a large genital inside it, smooth and rounded, never outlining its shape. writing genital specifically semes to work. ok try this: for small and medium write nothing. for large write this. then try a VERY LARGE settings", then "VL2 good", "also note not all clothing support bulge to the pose writer (eg japanese loose style clothing sometimes dont support it)", "for the table writer ... for men also in body type should indicate if it should have big or xlarge bulges", "ALSO these bulges are exclusilvey for hunk, bara, musclegut, and bears", "with hunk having less emphasis on it, so mostly bara, muculetgut, bears, and FEW hunks".

1. **Four sizes.** Small and medium: no bulge words at all. Large: "whose crotch area bulges, hiding a large genital inside it, smooth and rounded, never outlining its shape". Very large: "with a huge, heavy bulge at the crotch that strains the cloth, hiding a massive genital inside it, smooth and rounded, never outlining its shape". The pose writer puts the phrase word for word into `clothes` after the lower garment.
2. **The table sets the size**: a men's row field `bulge` = `none` | `large` | `xlarge`. Only hunk, bara, musclegut and bear men get `large` or `xlarge`, mostly bara, musclegut and bear, few hunks. How many per table is a count in the table's quotas, like body type.
3. **Nothing in front of it, and a garment that carries it**: no strap, flap, tabard or weapon over the crotch of a `large` or `xlarge` man; loose, pleated or wrapped lower garments (hakama, kimono, robes, long skirts) often hide it, so those men wear trousers, breeches, a loincloth or a fundoshi.
4. D-0588 stands on the look: smooth and rounded, the cloth hiding the contents, never an outline. Its wordings are replaced.

## Consequences

E-0206 `pose-writer-rules.md` carries the sizes, the phrases and the garment notes. E-0354's table brief and check carry the `bulge` field and its counts. Measured only on wool trousers; tight leather, a loincloth and a fundoshi with these phrases are untested, and each strength is one image. The E-0208 tables of the other five races have no `bulge` field yet; their men get it when their art is redone.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
