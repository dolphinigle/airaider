---
id: E-0492
title: Overnight corrected combat merc production and retained source recovery
date: 2026-12-11
status: running
type: lab
question: Can the remaining corrected combat art be produced and integrated overnight while recovering usable retained sources efficiently?
verdict: Finite 2279-look combat queue running with immutable renderer and retained-source recovery investigation
decisions: []
commit: 62d2ddb4b
---

## Question

After the completed E-0488 report, the designer authorized, verbatim: "ok go ahead and do everything overnight". Continue remaining fresh combat mercs and work through held sets using retained sources, then publish passing art to main. The completed E-0488 100-attempt cap does not cap this newly authorized continuation. Earlier old-style bulk redraws and the work-skill queue remain deferred under their separate scope.

## Setup

Use current main catalog and accepted rendering instructions, including legitimate changes since E-0487 such as E-0491 promotions. Sol handles manual image work on the Codex subscription; sprite sheets remain opaque magenta with accepted ink, while painted splashes/faces remain transparent without sprite ink. Preserve exact prompt/template/reference hashes, native sources, attempts, receipts, exports and prior installed media. One combined Luna medium subscription sprite read per changed generated asset version after code gates; splash/face review stays pending. No paid API calls.

E-0488 establishes the measured baseline: 100 attempts, 41 published, 59 held, three displayed weekly percentage points account-wide, with 88% remaining afterward and at this request. Freeze the exact remaining inventory and first-attempt call budget before launch. Code-only triage identifies recoverable held exports before considering generation. Never silently retry unresolved draws. Earlier approval permits targeted failed-pose edits, not indiscriminate whole-look rerolls.

Inventory must recognize E-0488's separate native/hold/attempt directory before selecting work. Fresh versioned preparation uses current corrected instructions. Capture a finite queue in a detached scoped service with shared stable locks, disk/provider guards, quota receipts and publication checkpoints. A quota refusal stops production without automatic reset continuation or API fallback. Old broad queues remain paused.

## Result

Started 2026-12-10 20:04:10 UTC (December 11 03:04 Jakarta) in `airaider-e0492-production.service`, invocation `6d6fb83876834ac08bc6f0fae298455e`, Restart=no. Frozen `cohort.json` covers **2,279 genuinely undrawn combat looks**, maximum **4,558 initial image calls** and 2,279 combined sprite reads. Raw plan SHA-256: `e45157fa7c9c6ab4f4b530932173824ffd46615851f53f04f8255c26b5fe9415`. Launch account meter:13% used /87% remaining, same weekly reset. The earlier authorization reading was12% used /88% remaining. Immutable renderer/data snapshot and versioned evidence in `raw/combat-v1/`; each look is prepared and hashed before drawing. E-0484 selection now recognizes E-0488/E-0492 sources and preserves E-0491 installed extra slots. All100 previous trial IDs are excluded.

Status: `python3 experiments/E-0492-overnight-corrected-combat-merc-production-and-retained-sour/overnight.py status`. Code-only retained-source investigation is separate from fresh drawing. Preliminary E-0488 hold breakdown:32 native layout/alpha gates,3 delivered splash-alpha gates,2 native source holds,10 combined visual/scale holds,12 response/anchor validation holds. These are held classifications, not proof all pictures need regeneration.

## Recovery and publication status

The frozen production and in-flight checkpoint passed their first real publication: dragonkin-woman/unorthodox-melee-2, media10145cc94c8546cae2e8408cc6a778389ca5742b, registrya4b07db2f5fd2142e50234b0071b7ce94a1b803b. Checkpoints publish first pass promptly, then16new rows or30minutes, and flush when the bound production invocation ends.

Read `recovery-report.md` for the full59-hold source audit. The proven derived alpha-only export fix published old westerner-man/draconic-2 (registrybd8f75ff/mediaa4bc1c85) and new northerner-woman/throwing-3 (registryab1e5e40/mediad3c54331), no new drawings. Two old archive alpha recoveries remain held on first-read attack anchors. `airaider-e0492-alpha-recovery-v2.service` watches only the frozen current cohort and runs one first combined review for eligible source-only alpha repairs. It uses exact libwebp encoding to preserve hidden RGB too; v1 stopped before a read and remains archived. All original sources and receipts remain untouched.

The Rest B repair pilot for easterner-woman/unorthodox-ranged-3 ended held after one image edit and one combined Luna read. Native geometry passed, all18otherWebPs stayed byte-exact and rest silhouette difference increased3.78%to19.48%; Luna still returned Rest=false and an invalid attack anchor. No publication/retry. `targeted-pose.md` records exact hashes and terminal receipts. This demonstrates the assembly/retention path, not a passing visual repair. A different single-contact Wind-up repair for southerner-man/crossbow-3 subsequently passed14nativeframes, cleared the divider by8px, retained18otherWebPs exactly and passed every combined Luna visual/required attack gate. It published media5917e07508ea6584fac90e55aacbf4c61509fa7b and registry956e93d1aa00be03f758d3c90e90148754bb4abd. Its239-word prompt and full provenance are in targeted-contact.md. The prior one-edit-per-affected-merc authorization now covers a separately preparing finite queue of16remaining alpha-pass/single-contact candidates (2of19excluded for exportalpha, pilotcomplete). No newcallsrepeat eitherpilot; no whole-look rerolls. The16-look repair queue is active in `airaider-e0492-contact-queue-v1.service`, invocation3f47f72556114d0ca7fe3c91b505a0fa, Restart=no; exact plan SHA724399751e240e47046434858ffd2980985cd436008abbf09b524879b61e84c8. `targeted-queue-plan.json` preserves all16IDs, code/input/source/prompt hashes and maximum16edits/16combinedreads. Single worker, fullofflineassemblybeforeeachdraw, preserve18unaffectedWebPs, no retries, publishonlyfullpasses throughsharedlocks. FirstcatkinCelebrate failedofflinewithzero providercalls; dragonkin-woman/fae-3 Hurt passedofflineandfirsteditisactive. Fullpromptrenders213–241wordsreuseacceptedone-cellscaffold +previouslyreviewedcanonicalposevalues. Read targeted-queue.md forstatuscommandandboundevidence.

The first-attempt native result remains held after a separate recovery succeeds. Actual usable counts must join the installed registry against the frozen selected IDs rather than counting original result markers alone.

## Verdict

Pending production and retained-source recovery. Report actual created, held and installed counts and account-wide usage, with source art retained for later checks.

## Next

At E-0488's measured roughly 1h55m per 100 with three workers, about 2,300 fresh looks would take roughly 45 hours before any recovery work. Overnight work means continuous progress, not a promise to finish the whole queue by morning.
