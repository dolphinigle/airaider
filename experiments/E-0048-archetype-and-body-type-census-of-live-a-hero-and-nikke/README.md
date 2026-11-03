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

## Verdict

The standard men's mix is muscular: hunk, bara and musclegut are about even, and with bear they make three quarters. That backs the designer's "bara/hunk should be majority". Clothes are mostly skintight or covered: 23% skimpy or open-chested. Our table had too many bare chests.

The standard women's mix is curvy, then slender, then voluptuous. Athletic is small (8%), thick and soft barely exist in NIKKE. The designer's target keeps curvy and slender, lowers voluptuous and raises athletic, thick and soft, so it is a deliberate tilt from NIKKE.

Genki is the top archetype in both games, so it should be common in our table. Kuudere and onee-san are big for women, stoic warriors and gentle giants for men. The E-0041 table redo uses these counts.

## Next

Redo the E-0041 unit-art table against these mixes and the designer's targets, keeping the medium sheets.
