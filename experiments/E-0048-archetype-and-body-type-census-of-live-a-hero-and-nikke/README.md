---
id: E-0048
title: Archetype and body-type census of Live A Hero and NIKKE
date: 2026-11-03
status: done              # planned | running | done | abandoned
type: research                 # sim | playtest | lab | judge | research
question: What body types and character archetypes, in what ratios, do two popular gacha games use for their men (Live A Hero) and women (NIKKE)?
verdict: Live A Hero men are 70% hunk/bara/musclegut (84% with bear); NIKKE women are curvy 38%, slender 29%, voluptuous 23%, athletic 8%, thick 1% (petite left out); genki tops both games  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

E-0041's unit-art table needs body and persona mixes per race and gender. The designer (2026-11-03): "research popular archetypes first ... go through each character in Live a Hero and Nikke and name their archetypes / body types as "men" and "female" "standard". EVERY ONE OF THEIR CHARACTERS ... do this properly so we DONT HAVE TO KEEP REVISITING THIS".

The designer's targets for women: on average about 11 curvy, 3 voluptuous, 2 thick, 2 soft, 10 slender and 4–5 athletic out of 32. For men: bara and hunk are the majority, humans have about 10 bara, and elves a few. No persona appears more than 4 times per race and gender. Fewer bare chests: some men clothed, some in tight clothes. The census sets the "standard" mix and adds the archetypes we are missing.

## Setup

Workflow `wf_60e2d63f-c70` (Opus agents with web search over fan wikis):
- one roster agent per game;
- classifier agents in batches of 30;
- a completeness checker per game, then a second classification pass for anything missed.

The script is saved in the session's workflows/scripts. Each character gets gender, species, one body category (fixed lists for men and women), archetype, clothing (skimpy, skintight, revealing, non-revealing, armored), focus (what the art draws the eye to: bust, butt, thighs, pecs, abs, bulge and so on) and notable design details. The designer (2026-11-03) replaced the first draft's chest-coverage field: "focus on tight/boobs/ass, bulge for men, skimpy/skintight/non-revealing clothes, and other things they notice in particular". Raw output goes to `raw/census.json`, and the merged file to `raw/census-final.json`.

A second workflow, `wf_d486f3a8-12e`, then:
- re-checked the 35 entries that had been classified without seeing art (34 verified from official sprites on the Live A Hero wiki CDN and the NIKKE fandom wiki's full-body art);
- grouped the free-text archetype labels (294) and clothing labels (309) into families, one Opus agent per game (40 archetype and 47 clothing families for Live A Hero, 33 and 39 for NIKKE).

Men count as `body: athletic` → lean. The data is in `samples/census.csv` (one row per character) and `samples/families.csv` (family definitions). The dashboard is claude.ai/artifact/1r9gU6fbNoUwZYDunaCTaD.

## Result

**Roster:** Live A Hero has 158 entries (133 men, 15 women, 10 others such as machines and mobs). The completeness check found 10 missing. NIKKE has 211 units (210 women), and its check found none missing. Petite (designer: "remove any petite/underage"), robots and non-bodies are left out of the ratios.

**Men (Live A Hero, 123 counted), per 31 rows:** hunk 30 (7.6), bara 29 (7.3), musclegut 27 (6.8), bear 17 (4.3), mature 7 (1.8), lean 7 (1.8), slender 6 (1.5). Petite 5, other 3 and mecha 2 left out. The species split is 55 human, 59 kemono or anthro, 19 other (oni, androids, aliens).

**Women (NIKKE, 179 counted), per 32 rows:** curvy 68 (12.2), slender 52 (9.3), voluptuous 42 (7.5), athletic 15 (2.7), thick 2 (0.4), soft 0. Petite 25 left out.

| Body | NIKKE per 32 | Designer's target |
|---|---|---|
| Curvy | 12.2 | 11 |
| Slender | 9.3 | 10 |
| Voluptuous | 7.5 | 3 |
| Athletic | 2.7 | 4–5 |
| Thick | 0.4 | 2 |
| Soft | 0 | 2 |

**Archetype families (main):**
- **Men:** stoic warrior 13, gentle giant 11, genius scientist 7, showman 6, innocent sweetheart 6, earnest rookie 6, bad boy 6, daddy 5, strict perfectionist 5, wild barbarian 5, loyal retainer 5, nice guy 4, genki 4, jaded cynic 4, smiling schemer 4, then 20 families of 1–3 (hot-blooded hero, cool guy, aloof prince, himbo, sadistic villain…).
  - As a secondary family: genki 5, stoic 5, bad boy 4, lazy slacker 4.
- **Women:** genki 29, kuudere 20, onee-san 13, stoic warrior 10, idol/diva 9, ojou-sama 8, sweetheart 8, airhead 8, delinquent 7, chuunibyou 7, dandere 6, trickster 6, otaku/NEET 6, brat 6, tsundere 5, earnest hard worker 5, schemer 5, femme fatale 4, mysterious 4, strict disciplinarian 4, tough survivor 4, lazy 4, dojikko 4, tomboy 4; yandere, sadist and gyaru 2 each.

**Clothing families:**
- **Men:** skintight 39 (bodysuits, many under an open coat), non-revealing 26, revealing 22 (open chest 12), skimpy 18 (harness 7, loincloth 6, fundoshi 2), armored 14, uniform 7, costume 6. Skimpy or open-chested men are 23% (30 of 133), and 29% wear skintight suits.
- **Women:** uniform 51 (military, service, school, maid, office), skintight 40 (bodysuit 27, plugsuit 5), revealing 39, skimpy 31 (crop top and micro bottoms 9, bunny suit 8, bikini 6, swimsuit 4), non-revealing 26, costume 13, armored 9.

**Focus tags:**
- **Men (133):** pecs 62, arms 58, face 56, thighs 47, bulge 44, abs 43, belly 24.
- **Women (210):** thighs 109, bust 99, legs 98, face 83, hips 48, butt 28, abs 16.

**Caveats:**
- Labels are the agents' judgment from art and wiki text. Body boundaries (hunk/bara, curvy/voluptuous) are soft.
- One Live A Hero entry (Balance) has no art at all.

## Ideal distribution (proposed, 2026-11-03)

The designer's changes to the census, for our unit-art table:

> "bodytype men: halve everything except hunk and bara. spread slender over human and kemono. no mature kemono is good. archetypes: for the MAJOR archetypes we want 4-5 at most. and look at live a hero it has a "twist" on each, e.g., for genius scientist we have deadpan, reckless, etc. its good. Its also noticably missing the "bishop" archetype (bad boy) so do add. also missing the "himbo on the outside but actually really good" like ryekie. men clothing in lah is ofc skewed towards skintight since its a Superhero themed game. So it should be cut to a third (from 1.0 to 0.333). otherwise its pretty good. the subtype is excellent too. the "draws to" keep: pecs, arms, bulge, abs/belly. Face is by deafult must be visible. For women: the distribution is good. we also dont want any full furry, the "wolfkin" etc should just be xxx eared like now. For clothing: the distribution is good. for what draws: thighs is too high on nikke because its main core is shooting from kneeling position. So halve both thighs and legs."

The files are in `samples/`:
- `ideal-mix.csv`: body, clothing family and focus, with the census count, the multiplier and the ideal share;
- `ideal-archetypes.csv`: archetype families with rows per race (out of 32, capped at 5) and across all six races (out of 192). Each family carries its **twists**, the census's own labels (a genius scientist is deadpan, reckless, cocky, lazy or mad);
- `ideal-clothing.csv`: the clothing **subtypes**, variants per family with definitions and example outfits.

| Men's body | Ideal share | Per race (32) |
|---|---|---|
| Hunk | 33% | 10.5 |
| Bara | 32% | 10.2 |
| Musclegut | 15% | 4.7 |
| Bear | 9% | 3.0 |
| Lean | 4% | 1.2 (human and kemono) |
| Mature | 4% | 1.2 (human only) |
| Slender | 3% | 1.1 (spread over human and kemono) |

**Women's bodies:** NIKKE's own mix. Curvy 38% (12.2 per race), slender 29% (9.3), voluptuous 23% (7.5), athletic 8% (2.7), thick 1% (0.4). This replaces the earlier 11/3/2/2/10/4–5 target; that reading is Claude's and waits for the designer's check.

**Clothing:**
- **Men:** revealing 23%, skimpy 18%, non-revealing body-hugging 14%, armored 14%, skintight 13% (cut to a third), non-revealing plain 11%, uniform plain 4%, uniform body-hugging 3%, costume 1% (cut to a fifth).
- **Women:** revealing 26%, skintight 23%, skimpy 17%, uniform plain 11%, uniform body-hugging 8%, non-revealing body-hugging 6%, armored 5%, non-revealing plain 4%, costume 1% (cut to a fifth).
- **Non-revealing split** (designer: "pls separate the non revealing and sexy and non revealing and just average"). Opus agents viewed each non-revealing character's official art (workflows `wf_f4d3ab91-192` and `wf_b34fe2c8-715`; `samples/nonrevealing-split.json`).
  - Men: 14 body-hugging (armor molded to the pecs, tight leggings, shirts straining over the arms or belly, tight trousers) and 11 plain (suits, kimono, greatcoats, robes). Galvo, whose robe is open to the chest, moved to revealing.
  - Women: 12 body-hugging and 7 plain. Five were really revealing (crop tops, bikini tops) and two were skintight bodysuits, so the census had misfiled them; they moved to those families. `samples/census.csv` carries the split.
- **Uniform split, and costume very low** (designer: "uniform too, split it. costume pls make very low"). Workflow `wf_be9280c3-dcc` (`samples/uniform-split.json`) checked all 58 uniforms against the art.
  - Men: 3 body-hugging (fitted officer jacket, tailcoats tight over muscle) and 4 plain.
  - Women: 16 body-hugging and 22 plain. 13 were misfiled: 8 revealing (sheer sailor top, underboob chef jacket, cleavage maid dresses), 3 skintight (plugsuits, bodysuits) and 2 skimpy (a bikini "maid").
  - Costume is cut to a fifth.

**Focus:**
- **Men:** pecs 47%, arms 44%, bulge 33%, abs 32%, belly 18%. The face is always visible and isn't a focus.
- **Women:** bust 47%, thighs 26% and legs 23% (both halved), hips 23%, butt 13%, abs 8%.

**Archetypes:**
- **Men.** No family reaches the cap. The largest are stoic warrior 2.9 per race, gentle giant 2.4 and Bishop cynic 2.0 (added). Golden himbo is added too: the himbo family plus Ryekie. Heartless sellsword is 1.0, from the earlier ruling.
- **Women.** Genki 4.6 per race, kuudere 3.2, onee-san 2.1, then 28 smaller families.
- **The earlier approvals are folded in as twists:** ice king and queen under kuudere, sadistic prince and princess under sadist, and the "no thoughts" bimbo under airhead.
- **Dropped as non-persons:** faceless grunts and machines.
- **Women are never full furry;** beast-race women are eared, as now.
- **Archetypes are a pool, not quotas** (designer, 2026-11-03): "for archetype, dont FORCE them into the table when we re-create. some may not make sense in our game settings (theirs is scifi superhero, we are mercenary/medieval)." When the table is rebuilt, a family or twist that doesn't fit a medieval mercenary world is adapted or dropped, not forced in. Examples are hero otaku, pro gamer, idol, salaryman and otaku/NEET. The per-race numbers guide the mix; they are not row counts to fill. The census is for knowing what is popular and getting archetype ideas (designer: "goal is to know whats popular and to get ideas on archetypes").

## Verdict

The standard men's mix is muscular: hunk, bara and musclegut are about even, and with bear they make three quarters. That backs the designer's "bara/hunk should be majority". Clothes are mostly skintight or covered: 23% skimpy or open-chested. Our table had too many bare chests.

The standard women's mix is curvy, then slender, then voluptuous. Athletic is small (8%), thick and soft barely exist in NIKKE. The designer's target keeps curvy and slender, lowers voluptuous and raises athletic, thick and soft, so it is a deliberate tilt from NIKKE.

Genki is the top archetype in both games, so it should be common in our table. Kuudere and onee-san are big for women, stoic warriors and gentle giants for men. The E-0041 table redo uses these counts.

## Next

Redo the E-0041 unit-art table against these mixes and the designer's targets, keeping the medium sheets.
