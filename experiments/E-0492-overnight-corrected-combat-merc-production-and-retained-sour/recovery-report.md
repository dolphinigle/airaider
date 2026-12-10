# E-0488 retained-source recovery

One retained look, `westerner-man/draconic-2`, passed and shipped without another drawing. The derived alpha correction cleared the code gates on three looks. Each received its first combined Luna medium sprite review on the subscription. Two failed the existing attack anchor check. Splash and portrait visual review stays pending.

| Look | Splash pixels raised from alpha 254 to 255 | Exact sprite review |
| --- | ---: | --- |
| `orc-woman/polearm-3` | 452 | Held, primary strike anchor missed the wide attack sprite |
| `southerner-woman/blood-magic-3` | 745 | Held, primary strike anchor missed the wide attack sprite |
| `westerner-man/draconic-2` | 440 | Passed and published |

E-0488 admitted those native PNGs with an opaque alpha threshold of 250. Their cropped splash exports had minimum alpha 0 and maximum alpha 254, so the exact WebP gate rejected them. [The recovery script](recovery-alpha.py) lifts only the published format's missing endpoint in copies of the splash exports. It verifies every decoded pixel, original draw outcome, prepared input and unchanged export. The native PNGs, splash RGB, transparent mask, other exports and original hold receipts remain preserved. The ordinary alpha, motion, scale, FX and visual gates still apply. This recovery made three subscription reviews and zero generation calls.

The shared checkpoint verified the canonical media, pushed assets at `a4bc1c859d07b9b04746a25963ce544e6043ba26`, and pushed the corresponding registry at `bd8f75fff65f426a921418a6ce4da43965559d58`. Exact input/output hashes, prepared boards, review receipts and publication receipt are in `raw/recovery-v1/`.

## Live continuation

The [recovery watcher](recovery-watch.py) applies the same fix to E-0492's frozen 2,279-look combat invocation `6d6fb83876834ac08bc6f0fae298455e`. It requires the exact pre-review splash-alpha failure, a clean native report, and alpha endpoints of 0 and 254 in both the delivered splash and its original PNG. It preserves the frozen plan and per-look preparation, original PNG, attempt and export hashes. It uses the parent run's frozen review runtime and the shared checkpoint. Each approved candidate receives one first combined sprite read. The original E-0488 holds cannot enter this queue.

`airaider-e0492-alpha-recovery-v2.service` runs with `Restart=no`. It stops with the production invocation or when either lane pauses. `raw/combat-alpha-v2/` retains its bound start, preparation, read and publication receipts. The first startup stopped before any review because Pillow 9.0.1 altered RGB beneath fully transparent pixels during encoding. The early stop receipt is preserved in `raw/combat-alpha-v1/`. The new version uses [libwebp's exact encoder](recovery-webp.c) when the Pillow output fails the decoded pixel comparison. It verifies all four channels and admits only the intended alpha change.

The first live candidate, `northerner-woman/throwing-3`, passed after one combined review. Its corrected splash raises 1,512 alpha values by one. The shared checkpoint published its assets at `d3c54331eb045f69f1fd9eb1d446dc67fb1662f2` and registry at `ab1e5e40ac6310cbbaf20e2e3e25f858389d718a`.

## The other E-0488 holds

The original 59 comprise 32 native-layout holds, 3 splash-export alpha holds, 2 provider moderation holds without complete source pairs, 10 completed combined visual holds and 12 read-validation holds. [The audit](recovery-audit.py) records the 59 source and result hashes and measured details in `raw/recovery-audit.json`.

- **Native layout.** Twenty-six have pose-cell edge contact, each including paint at alpha 160 or higher. None meet the previously proven soft-contact criterion. Twenty have one affected pose, including nineteen with no separate native flag. Windup accounts for thirteen of the twenty-six. Four splashes touch the native edge or separator. Three sheets have bottom-edge cyan, including one pose-contact overlap. In all three, the original cutter protected border pixels near artwork. Two standing-scale flags occur alongside pose contact. A one-pose patch can preserve most of a set when its other gates pass. Use the original sheet, preserved briefing and affected role coordinates to scope that work.
- **Combined visual review.** All ten failed at least one visual field. Five have outfit feedback, three kit feedback and two a near-identical rest pair. One of the outfit holds also fails silhouette. The two rest holds identify specific pairs for a targeted edit. Kit feedback about the fox companion and satchel also merits checking which part of the authored kit the review prompt named.
- **Saved read validation.** Nine originally stopped at wide attack mask checks. Two already fail visual booleans for physique and outfit, or for a missing mace. The other terminal misses include coordinates 25–402 pixels from the painted mask, while their body points can already land on the correct figure. A uniform horizontal transform would move valid coordinates too. For a future review calibration, test a tighter labelled view of the exact wide frame with the grid mapped back to its original pixels and keep the current acceptance bounds.
- **Saved syntax.** `dragonkin-woman/unarmed-2` has one missing JSON array closer. `elf-woman/fae-3` has one nested swing pair with an unambiguous value. Diagnostic normalization still leaves the first strike 24.3 px off its mask at a 9.2 px bound and the second head 15.6 px off at a 9.6 px bound. `dragonkin-man/two-handed-graceful-3` omits glow radii, and its reported attack tip is 327 px from paint. The original answers stay intact and none qualify for reuse to publish.
- **Source holds.** `easterner-man/dual-wield-3` lacks a splash. `orc-man/unorthodox-magic-2` has a retained splash and lacks a sheet. The saved provider outcomes explicitly report moderation blocks for both.
