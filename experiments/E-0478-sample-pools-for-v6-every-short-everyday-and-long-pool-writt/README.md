---
id: E-0478
title: Sample pools for v6: every short, everyday and long pool written by tools/pools.mts, a pilot key each, then the bulk
date: 2026-12-08
status: done
type: lab
question: Can one Sonnet call per key, with no AI review, write every short, everyday and long sample pool of the samples SOP to v6 quality, and at what cost?
verdict: Yes for 15 of 17 pools; one Sonnet call a key with code filters and thinking off wrote 218,816 items for $71 (API prices). Epithets and move names decay past a few hundred a key, so they keep the first 300
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The samples SOP (docs/design/samples.md) makes every AI-written field a keyed pool that is both the AI's dealt examples and the offline game's text, and these pools ship in v6 (the designer, 2026-12-09: "remember we want this to be v6 quality" / "it will be used in v6"). The designer cut the review pass for speed and tokens ("just dont have reviews etc. pls propose how to make it faster and more token efficient"), set the order ("try with the short items, everyday, and long eexamples first"), asked for a pilot of every pool ("the pilot should do one for each"; "for the pilot, do check quality, cringe-ness, etc.") and then the bulk overnight once the pilot reads well and the cost is good. It would change our minds if a pool's pilot keeps reading as filler or cringe after its prompt is fixed for the class of fault (then that pool needs a different shape, a smaller size or a review), or if the cost runs well past the earlier estimate (about $90 at API prices for the three stages).

## Setup

`tools/pools.mts` with the specs in `tools/pools/specs.mts` (the writer prompts verbatim there), run from `v5`; Sonnet through the local claude CLI on the subscription, plain text out, `--effort low`, four calls at once; raw answers in `raw/<pool>/<tag>/<key>.json`. Pilot rounds: `p1` (the first key of all 17 pools, thinking at low effort), `p2` (the pools whose prompts changed, and a woman's thrall row, a Charmer face, a Cooking pose, a bad moment at a building), `p2n` (thinking off, `MAX_THINKING_TOKENS=0`, against `p1` on the same key), `p3` (epithets keyed by deed with a reason after each name; move names with a description). Bulk: `write <pool> --nothink` for every pool, tag `main`; `merge all`.

## Result

**Bulk** (07:56, 2026-12-09; about 4 hours, four calls at once): 17 pools, 513 keys, 218,816 items in `v5/src/engine/data/pools/` (6.9 MB). Cost of the kept answers at API prices: **$71.35** (842k tokens in, 6.97M out); the pilots and retries about $7 more.

| pool | keys | items | $ | out tokens an item |
|---|---|---|---|---|
| foe-names | 36 | 35,572 | 6.32 | 17.5 |
| weapons | 29 | 27,525 | 4.24 | 15.2 |
| move-names | 29 (87 key/manner) | 8,492 (first 100 a manner) | 6.29 | 71.5 |
| epithets | 22 | 6,600 (first 300 a deed) | 6.47 | 40.1 |
| trades | 28 | 27,941 | 9.74 | 34.7 |
| quarters-uses | 56 | 52,688 | 12.71 | 23.5 |
| relic-names | 34 | 32,461 | 9.98 | 30.6 |
| boss-names | 36 (757 type/word) | 3,938 | 1.69 | 40.5 |
| check-lines | 68 | 6,800 | 1.42 | 18.8 |
| place-lines | 30 | 3,000 | 0.68 | 20.4 |
| paper-comments | 16 | 1,568 | 0.59 | 35.2 |
| moments | 6 | 600 | 0.54 | 87.3 |
| relic-lines | 34 | 3,338 | 2.13 | 61.9 |
| bios | 28 | 2,793 | 1.86 | 64.5 |
| thrall-looks | 18 | 1,800 | 2.98 | 162.7 |
| expressions | 20 | 2,000 | 0.85 | 39.8 |
| work-poses | 17 | 1,700 | 2.94 | 169.4 |

**Thinking:** `MAX_THINKING_TOKENS=0` halves the output of a thousand-item list (foe names 13,508 against 24,300 tokens for the same key) with the same quality, but the model still bills two to six times the visible text. With thinking off a writer sometimes stops early and says so ("I realize I'm drifting…"; Cooking epithets 25 of 1,100): `write` asks again, up to three times, and keeps the fullest answer. Two keys hit the model's safeguards once (quarters uses of flowers; Survival epithets) and passed on a retry.

**Faults the pilot found, fixed by class:** nonsense nicknames ("Wrong Flag", "Stripe Lost"): a short reason after each name, kept out of the pool, and epithets keyed by the deed that earns them; random-noun move names ("Barley Cut", "Rainy Day Swing"): a description after each; the paper's "{building} will make less" read as money: the brief says goods; "eyes ablaze": literal words only for an image model; a skirt slit to the thigh and a dog collar as a thrall's keepsake: the art rules; the good's name before its use ("rugs (for a weaving hobby)"): unwrapped in code; "my", "her" in a quarters use: no pronouns; a crude double meaning ("Frank Prick", "Savage Butt"): a code filter.

**Where 1000 a key breaks:** a list keeps its strongest items first. Epithets pad out past a few hundred with synonym runs (Roguery's last: "Sly, Cunning, Crafty, Wily, Shifty, Shady"), and move names for one plain move turn odd; both keep the first 300 (`size` in the spec; keeping more is a re-merge, the raw answers hold about 1,100). Foe names, weapons, trades, relic names and quarters uses stay usable to the end, formulaic in the tail ("Ruin Beetle, Ruin Ant, Ruin Swarm").

**Samples** (bulk): check lines (Roguery, sure) "Simple lock. This won't take long." / (fail) "Too dark to feel the pins."; place lines (Otherworld, win) "Anyone else's hands still tingling?"; moments "{b} cut {a}'s hair by firelight {at}, and the result had to be hidden under a hood."; paper (winter) "Cold ale doesn't need cooling, at least."; boss names (Vampires) "Hook-Handed Butcher", "Lamp-Eyed Jailer"; bios (Courtier) "A former cupbearer who spent ten years tasting a duke's wine and learning which guests wanted the duke dead."; epithets (Cooking) "Stone Soup", "Third Helping", "Scrape Pot"; weapons (Bow) "flood-warped elm bow"; companions "elf-reared grey stag"; relic names "Overpainted Saint Panel"; expressions (Shy) "a faint blush, the eyes dropped to the floor"; work poses (Athletics) "splitting a round with a maul".

## Verdict

One call a key with no AI review writes finished-quality pools when the pilot reads one key of every pool and fixes the prompt for each class of fault; the code filters catch what the review used to. A short reason after each item (kept out of the pool) is the strongest lever on names that need a story. A thousand a key is right for names that vary by parts (foes, weapons, trades, relics, uses), not for epithets and move names, which keep 300. Only epithets are wired (D-1103 point 1284); each other pool waits for the designer's read, then its prompt and AI-off wiring (samples SOP section 7 step 3).

## Next

Wire the pools (one dealt example a field, the AI-off text from the same pool); the larger files (quarters uses 1.7 MB, relic names 0.9 MB) may want loading on demand rather than in the web bundle. Then, if these read well in play, the unit speech per archetype × situation (section 7 step 4).
