# Shared thrall looks proposal

> v5 prototype. Keep this to the shared art library and the existing captive, work and combat views.

**Proposed target: five looks per race, gender and top skill, with one existing look counted wherever its art and disposition fit hold up in the gallery.** Start with two groups and 8–10 fresh looks. The 30 dispositions get a complete mapping in each group.

## Scope and estimates

The live art resolver and D-0861 both cover **378 groups** (nine races × two genders × 17 work skills and four combat classes). Thralls can quest and earn combat XP. **Thrall art is keyed only by top skill, gender and race. Combat styles and weapon styles do not create extra groups.** Melee, Ranged, Magic and Spirit each use their shared skill pool across all fighting styles. Obedience is captive-only. There are **11,340 assignment rows** (378 × 30), including 20 archetype-derived dispositions and ten captivity dispositions. **Violent** is the target name for the current captivity entry **Dangerous**. **Menacing** is a separate, controlled threat.

| Looks per group | Total looks | Fresh looks with one stock fit in every group / all fresh | First-attempt source calls | Draw time | Weekly meter used | Extra art storage |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 3 | 1,134 | 756 / 1,134 | 1,512–2,268 | 14–23 h | 15–34 points | 4.5–9.1 GB |
| 4 | 1,512 | 1,134 / 1,512 | 2,268–3,024 | 20–30 h | 23–45 points | 6.8–12.1 GB |
| 5 | 1,890 | 1,512 / 1,890 | 3,024–3,780 | 27–38 h | 30–57 points | 9.1–15.1 GB |

One look takes two source draws, a splash with four faces and a sprite sheet. It yields 19 exports (one splash, four faces, 14 sprites). The planning range uses 1.8–2.0 hours and 2–3 displayed weekly percentage points per 100 attempt starts with three Sol workers. E-0488 took 1h55m for 100 attempts and moved 91% → 88% remaining. The E-0492 overnight checkpoint took about 6h37m for 357 attempts and moved 87% → 80%, during concurrent account activity. These are account-wide observations. Review, repair, holds and availability can extend delivery. Fresh cuts and native art use an estimated 6–8 MB per look, based on 98 complete E-0488 pairs. The existing stock uses 278 MB for exports and 1.32 GB for original native pairs, plus override archives. Review files and held versions take additional space. [Evidence and exact counts](inventory.json)

## Mapping and variety

Build each group's look rows around real jobs, people and body language. Give every disposition one primary fit per group. Use the live restraint shares from D-0863/0864 and the ten newer dispositions to check eligibility and audit the mapped weights across groups. D-0913 separately targets **about 16% heavy looks** across the authored catalog, weighted toward men. Heavy pieces vary by signature, with shoulder loops replacing yokes. Some groups will have zero heavy looks or multiple heavy looks. Audit the authored share and mapped shares before drawing, and show remaining gaps where fixed shared art cannot fit both targets exactly. Prefer deliberate calm for Menacing and sudden anger for Violent where the group's looks support that distinction. [D-0913](../../docs/decisions/D-0913-thrall-restraints-upgraded-middle-is-manacles-and-a-collar-h.md)

Example draft for **Wolfkin man · Cooking**. Each row uses a different face, silhouette, kitchen tool or task. This group illustrates two heavy looks within the catalog-wide budget.

| Look | Restraint | Dispositions |
| --- | --- | --- |
| Bread-oven cook, unbroken bright grin, catching a slipped loaf with a wooden peel | None | Blind loyalty, Brainwashed, Charmer, Cheerful survivor, Content in slavery, Devoted, Dramatic, Earnest worker, Serene, Willing |
| Quiet camp cook, broad powerful build, tired eyes, thick wooden ladle | Light collar | Broken will, Docile, Enduring, Fearful, Gagged obedient, Longing, Perfectly trained, Resigned, Shy |
| Former estate pastry cook, flat concentration, pressing a pastry stamp into dough | Middle manacles and collar | Captured noble, Cold, Masochistic, Obsessive, Schemer, Unruffled |
| Understated spice cook, level stare, deliberately crushing peppercorns | Heavy shoulder chains | Menacing |
| Former ship's cook, teeth bared, driving a scraper into a stubborn dough lump | Heavy cross-chain and short wrist chain | Defiant, Gagged defiant, Resentful, Violent |

Check faces, builds, stance, past trade, keepsake, rags and job kit against the other looks and the matching mercs. Audit motion families with tool names removed, then check real tool handling, restraint reach, walk, cell rest, work loops and wind-up into attack. Keep the E-0359 loosened color similarity rules for undyed fabrics. Gagged dispositions use muffled voices and share compatible expressions. The art keeps mouths clear. Draw adult, attractive, SFW prisoner workers with the current race silhouettes, loose low collars, and work-safe limb movement. Use rough hide and plain iron, vary the approved heavy pieces, and keep anchors in the sheet's rest pose. Show Masochistic as proud of hard work. Keep the expressive splash and its visible face. [Existing table and pose rules](../E-0359-thrall-art-table-378-rows-one-per-race-gender-and-top-skill-/README.md)

## Pilot and production

File the concept and pose rows, disposition mappings and installed registry under `v6/tools/thrall-looks/` beside the offline merc tables. Keep raw sources and receipts in the experiment's retained-source store. Preserve the 378 stock sets and their native versions. Count a stock set toward a group after matching the latest shipped art to its source and confirming its disposition fit. The 1,800 existing thrall look ideas are available for writing inspiration. The current runtime uses `img/units/<race>-<gender>/thrall-<skill>-<pose>.webp` and bypasses the merc look mapper. A later thrall lookup can record the chosen variant in the existing art key, keeping custom art priority and the same identity through conversion.

Pilot **Wolfkin man · Cooking** and **Dragonkin woman · Magic**, five looks each, with the current warm camp cook and Menacing flame-witch as comparison candidates. Cap the fresh work at 20 source calls, or 16 if both originals fit. Allow roughly 10–15 minutes of draw time at the measured pace and 48–80 MB of fresh art. The meter is too coarse to resolve a pilot's usage reliably. Render the approved rich transparent splash without the sprite ink line and the opaque magenta sprite sheet with the ink line and effect-free physical poses; the game renders effects from the combined read’s anchors. Run the alpha, cut, geometry and motion gates on the shipped views first. Use one combined subscription Luna-medium read per reviewed version with ruler, effect anchors, final presentation and quality. Keep any deferred splash or face visual check marked pending. Preserve the raw art, prompts, specs and receipt. Show the ten looks, the two 30-row mappings and measured usage before opening the full queue.
