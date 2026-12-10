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

Fresh production and its bound checkpoint are active. The first verified new pair, dragonkin-woman/unorthodox-melee-2, published media 10145cc94c8546cae2e8408cc6a778389ca5742b before registry a4b07db2f5fd2142e50234b0071b7ce94a1b803b. Checkpoints publish the first pass promptly, then 16 new rows or 30 minutes, and flush at terminal state.

Source-only alpha recovery is active in airaider-e0492-alpha-recovery-v2.service. The complete 59-hold audit, exact RGBA-preserving libwebp fallback and publication hashes are in recovery-report.md. It published westerner-man/draconic-2 from E-0488 and northerner-woman/throwing-3 from current production without new drawings. Two other archive alpha recoveries remain attack-anchor holds after their first read. V1 stopped before any review; its evidence remains. Original sources and receipts are untouched.

The Rest B edit pilot stays held after one edit and one read. The crossbow Wind-up pilot passed all gates, cleared its divider by eight pixels and preserved all 18 other exports. It published media 5917e07508ea6584fac90e55aacbf4c61509fa7b and registry 956e93d1aa00be03f758d3c90e90148754bb4abd. The pilot reports retain full hashes and review results.

The first 16-look repair queue stopped after two zero-provider offline holds and one retained image edit. Its in-memory tuple coordinates compared unequal to equivalent saved JSON arrays before review. No artifact check was weakened and no provider image was repeated. The corrected continuation tests the actual serialized proof guard, rejects altered numerical values, and recovers that edit with no new draw. dragonkin-woman/fae-3 Hurt passed its first combined read and published media b0538417b52f30e1fc986f9fb24aec0d639317dc and registry cb3366b88bb52c4525090e54ccd45d103caa7c22.

Current repair service: airaider-e0492-contact-queue-v2.service, invocation 14addf2172724330bb6ff3afb44ad595, Restart=no. Its frozen plan cbd2842968274bc2508175c50641973f72995de9c4484f52800075ecad0d7de8 contains one retained edit plus 13 untouched candidates, maximum 13 new images and 14 first combined reviews. The retained edit is already published; remaining candidates proceed independently. Read targeted-queue-continuation.md and its tracked plan for exact evidence. V1 code, plan and dispositions remain intact. No per-look retries or whole-look rerolls.

Original first-attempt result markers remain held after separate recoveries. Actual usable counts must join installed.json against frozen cohort IDs. Every recovered pose retains 18 unaffected WebPs byte for byte; only complete passing deliveries publish through shared installer/watch locks.

## Verdict

Pending production and retained-source recovery. Report actual created, held and installed counts and account-wide usage, with source art retained for later checks.

## Next

At E-0488's measured roughly 1h55m per 100 with three workers, about 2,300 fresh looks would take roughly 45 hours before any recovery work. Overnight work means continuous progress, not a promise to finish the whole queue by morning.
