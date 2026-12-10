# Combat pose variety

Reviewed all **504 groups and 3,024 slots**. These include 504 E-0354 stock specs, 1,008 inherited non-stock concepts and 1,512 additions. Counts below group current motion wording after removing the exact weapon name. They measure text families and can still count synonyms as separate motions.

| Pose | Five non-stock looks sharing one family | Three additions sharing one family |
|---|---:|---:|
| Serious | 6 | 62 |
| Hurt | 0 | 30 |
| Victory | 3 | 44 |
| Leisure | 0 | 9 |
| Rest | 0 | 7 |
| Work | 0 | 0 |
| Wind-up and attack | 35 | 126 |

Northern men's Dual wield repeats the halt-palm serious pose across five non-stock looks. Dragonkin men's Unarmed repeats a curtsy or bow for victory. Wolfkin men's Polearm repeats a diagonal cut. Shared attacks can read correctly for a fighting style. The repetition is more conspicuous where five personalities receive the same victory or serious gesture. All 2,520 current sheets deliberately share planted idle A/B and step/passing walk instructions. Those instructions describe different endpoints. They cannot establish that a rendered sheet realizes the motion.

**Concrete fit issues.** In 31 looks, the generic throwing motion substitutes a hand throw for a launcher, including `northerner-man/unorthodox-ranged-2` (fireworks tube) and `northerner-man/unorthodox-ranged-6` (blowpipe). In 29, the cast holds gauntlets or finger spools like a free prop, including `northerner-man/lightning-magic-6` and `northerner-man/blood-magic-4`. Another 31 describe a ledger or cauldron as floating in the kit and held during the cast, a risk for how the model depicts its support. The renderer adds no motion override for these cases. Long kit at the hip remains in 104 leisure and 88 rest instructions.

**Work and effects.** All 504 groups give their three additions three distinct work pairs. No current non-stock A/B work texts are identical. Most keep the same tool and workpiece, such as the mirror shield and polishing cloth in `northerner-man/weapon-and-shield-3`. Ten weighing-coins pairs describe only the scale settling at B. The shared instruction calls for hand motion, but the authored endpoint supplies none. The sentry-doze pair asks for a head nod then blinking awake in 268 looks, a readability risk. No wind-up explicitly requests overhead placement. All current sheets prohibit drawn effects. The 360 release-worded attacks can invite a visible projectile, though some describe a release through the pose alone.

**Retained sources.** Among 140 archived non-stock sheet receipts or candidates, 74 differ from the current pose spec. `wolfkin-man/fire-magic-3` differs in wind-up, attack and work. `elf-man/fae-3` matches its saved prompt. The audit does not reinterpret the older pictures as current instructions.

From the repository root, run `v5/node_modules/.bin/tsx experiments/E-0486-*/pose-audit.mts`, then `python3 experiments/E-0486-*/pose-audit.py`. Raw JSON records full group distributions, exact IDs and provenance. No source edits, image generation or vision calls.
