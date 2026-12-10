# Combat pose corrections

The current renderer prepares blowpipes and shoulder tubes as launchers, casts with worn kit using wrist and arm motion, and places floating focus props beside the caster. Slingstaff swings keep both hands on the shaft. Bolas poses use the joined cords. Long equipment goes upright on the back during leisure, rest and work. Work poses preserve the tool and workpiece while showing the action with hands and equipment. The coin hand moves in the second weighing frame. Sentries slump then straighten and open one arm. The last mapped non-stock look takes a compatible alternative if its group's five default stances or attacks would all match.

| Check across 2,520 non-stock looks | Before | After |
|---|---:|---:|
| Hand-throw launcher directions | 48 | 0 |
| Ranged wind-ups asking for a piece of a kit | 107 | 0 |
| Slingstaff attacks missing a maintained shaft grip | 17 | 0 |
| Bolas wind-ups missing the joined-cord grip | 15 | 0 |
| Worn or floating kit handled as a held prop | 60 | 0 |
| Released-projectile attack wording | 360 | 0 |
| Targeted effect wording in sprite gear | 75 | 0 |
| Airborne-liquid or particle wording in work | 521 | 0 |
| Long-kit hip carriage, leisure / rest / work | 104 / 88 / 104 | 0 / 0 / 0 |
| Long-launcher hip carriage, leisure / rest / work | 98 / 74 / 74 | 0 / 0 / 0 |
| Head-only sentry rest pairs | 268 | 0 |
| Static scale work endings | 10 | 0 |
| Groups with one normalized family across five non-stock serious / victory / strikes | 6 / 3 / 35 | 0 / 0 / 0 |

All 504 groups still give their three additions three different work pairs. Common idle and walk endpoints and style-specific motion remain. All 450 current non-stock Ranged directions were checked after overrides and inherited-practice fallback. No explicit overhead wind-up was detected. Pose families measure normalized instructions, with silhouette variety pending actual drawing. The compact work prop advisory remains unchanged.

Northerner-man/unorthodox-ranged-2 braces its tube on the shoulder and aims right. Northerner-man/unorthodox-ranged-6 aims its blowpipe from the mouthpiece. Northerner-man/bow-4 tips and lifts the watering can, and northerner-man/throwing-3 sweeps the feeding hand low. Northerner-man/lightning-magic-6 casts through its worn gauntlets. These changes apply to the current prepared instructions.

The offline sheet uses a common ground anchor and allows natural rise, lean and foot travel. Only actual supporting feet, knees, seats and objects meet the baseline. A work frame moves the active limb or tool, with supported gear held steady. The template burst guides aim and placement. Required worn, held, stowed, leaning and grounded gear or materials are included, with a cap of one optional prop. The staff holds its separate stone at the head, and the rod operator's brass dial box clips to the belt. The gauntlet splash names the kit as worn.

The full production render keeps the accepted style lines byte-identical across all 2,520 prompt pairs. Transparent splashes have no Ink and paint line. Opaque magenta sprite prompts keep that line and the effects exclusion. Full splash word-count ranges were 621–758 before and after. Sheet ranges were 1,402–1,580 before and 1,291–1,475 after.

The shared sheet scaffold changed all 2,520 rendered sheet texts. Excluding that common wording, the catalog and pose changes modify 1,080 sheet designs alone and 360 splash-and-sheet pairs. The remaining 1,080 have shared scaffold changes alone. The [manifest](raw/pose-change-manifest.json) records both hashes and word counts for every prompt, changed pose roles, and how to scope fresh preparation against existing source receipts. Use a new work directory for a replacement. Saved art, specs and receipts remain untouched.

From the repository root, run the experiment's pose-render.mts with tsx and argument after. Run pose-audit.py for both before and after, then pose-diff.py. The archived pre-edit and final current renders are in raw/pose-before.jsonl and raw/pose-after.jsonl. The six complete pairs selected for independent cold reading are in raw/pose-reader-final.txt. No image, paid API or vision calls ran.
