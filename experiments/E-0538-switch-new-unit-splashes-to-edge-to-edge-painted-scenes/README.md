---
id: E-0538
title: Switch new unit splashes to edge to edge painted scenes
date: 2026-12-16
status: done
type: lab
question: Can full painted splashes ship alongside transparent portraits without changing existing art or sprite generation?
verdict: Six of eight saved sources delivered full-color opaque scenes and transparent portraits. The first complete set passed the game installer checks.
decisions: [D-1273]
commit:
---

## Question

Can the shared live and offline pipeline produce opaque full-panel splashes while retaining transparent face cutouts, unchanged sprites and historical deliveries?

## Setup

D-1273. Prepare new merc and thrall prompts and compare the sprite prompts to the earlier renderer. Test full-scene intake, cutting and delivery independently of historical cutouts. Use the existing subscription allowance only for previously unrequested production art. Do not add a style redraw or a second review.

## Result

The first controller stopped cleanly on Dec 16 at 01:26:53 WIB. Its 1,439 keys had 494 splash requests including three sets still in progress, leaving 945 fresh splashes. The 491 terminal sets included 338 archived sets, of which 336 were installed. Preserve the two pending installs and the full first-pass evidence.

The handover carried all 494 started sets under their original hashes. The new runtime kept the catalog and unchanged helper files pinned. Source revision `23561d5b8` supplies the shared prompts and preparation, admission worker, cutter, export and delivery checks. The subscription ceiling remaining at handoff was 945 new splash requests, 948 sheets and at most one combined Luna-medium request per new sheet. Paid API ceiling $0. Existing art and old prepared inputs carry no style redraw.

## Checks

- Typecheck and 35 focused v5 tests passed. Catalog audits rendered 3,794 merc and 1,513 thrall designs. All eight before/after sprite prompts matched byte for byte. Reopening two historical preparations retained all 11 file hashes. Fresh merc and thrall preparations recorded `opaque-panel-v1`.
- One zero-context subscription Luna text review identified the two regions, divider, figure, roles of the portraits and writer fields. The final instructions clarify the reference edge for the divider and the space for a tail. The exact texts, review and catalog reports live under raw.
- Splash word counts in the eight comparisons changed from 683 to 627 and 664 to 615 for live, 681 to 621 and 663 to 627 for mercs, and 745 to 689, 727 to 695, 716 to 684 and 758 to 732 for thralls. The writer user prompts changed from 2,864 to 2,851 for mercs and 2,795 to 2,782 for thralls. Both system prompts stayed at 21 words.
- Thirteen source and cut tests passed, including exact native pixels, a transparent-pixel defect, solid fill, distinct portrait cutouts and a saved sprite sheet. Existing merc and thrall deliveries still verified, 21 files each. Seven handover tests passed. The 29 offline E-0536 tests passed, including new-splash recovery and preserved references for sheet replacements.

## First handover

The successor started on Dec 16 at 01:36:19 WIB with four workers. The capture SHA-256 is `51562b27e7c6f244b5cd5276f730dc2091026b051927d1f4479dfe9c5101b5db`. Keep v1 stopped and disabled. The run directory is `experiments/E-0508-*/raw/fresh-thrall-production-v2`. The original inputs, installation proof and monitor binding remain available for comparison. The three carried sprite jobs reached one verified result and two holds. The E-0530 pilot remains separate. This service stopped cleanly on Dec 16 at 01:41:10 WIB.

## Coverage correction

The first two new scenes covered the entire left panel but the generator returned slightly translucent colors. The Easterner man Lore-3 panel measured 823 × 1,290 with alpha 236–253. The Northerner man Lore-3 panel measured 829 × 1,312 with alpha 247–254. Both had median alpha 252 and neither had a single fully transparent pixel. The original strict test rejected both before requesting a sheet. The request and response evidence remains in the v2 tree.

The initial v3 rule required at least 235 alpha everywhere, and at least 98% of each row and column at 248 or higher. These are engineering tolerances selected from the two retained sources. Reject a genuine fade or gap. Preserve every RGB value and set only the delivered panel's opacity to 255. Record the original range, count of changed pixels, native hash and exported hash. The face split tolerates background noise up to 20 alpha between heads. Keep the four portraits transparent. The tests exercise both a hole and a continuous fade.

We reran both saved sources through the shared cutter without a provider. Both exported with alpha 255 everywhere, exact native RGB and all four portraits spanning alpha 0 to 255. All 32 pipeline and parity tests passed after merging D-1103 point 1599. The in-game redraw uses a separate opaque request and a keyed portrait column. The bulk tools keep the combined image transparent around the faces. Both deliver opaque splash illustrations.

## Production check

The v3 service started Dec 16 at 01:45:35 WIB, revision `6c4c80c4f`, capture `5d257ea3f2ea267d766d5093737ad0cd658d91ce35dc495eba09e9f472aaa93e`. Its run is `experiments/E-0508-*/raw/fresh-thrall-production-v3`. Keep both predecessors disabled. All four slots issued new work. The first full set, Easterner man Lore-3, passed the single combined read and reached media archive commit `78814d2486a43971f5829bd3304758960adaf186`. The real installer’s read-only delivery check verified all 21 files. The corresponding registry installation waits for a batch.

The v3 handover preserved 496 original completed attempts including two source holds. It admitted both Lore panels offline from their exact candidate bytes. The original two failures, request hashes and candidates remain intact in v2 and under `predecessor/splash-admissions`. The separate v3 admission uses the same native hash. Four regression tests cover this handover. The working totals were 494 terminal sets, 339 archived passes, 336 game installations, two sets awaiting their sheets and 943 untouched sets. The pilot's four installations are separate.

V3 stopped at 01:48:35 WIB. All six subsequent combined sources were held. In several the narrow right fringe of the cyan guide connected otherwise separate portraits. For example, the Westerner woman Lore-3 column had gap minima of 45, 36 and 37 alpha when counting the fringe. Two pixels beyond the guide the minima were 4, 3 and 4. Other sources had broadly opaque portrait backgrounds. These require a genuine hold. None of the six held sources reached a sheet or vision request.

## Final production checks

V4 requires at least 235 alpha everywhere and 95% of each row and column at 240 or higher. If the gap check fails, only weak cyan guide pixels in the first two portrait columns can be removed from the face mask. The native PNG stays intact. Six of the eight real sources preserved every painted RGB value, exported alpha 255 everywhere and delivered all four face cutouts with alpha 0 to 255. The Easterner man Magic-3 serious face and Northerner man Magic-3 neutral face retained edge advisories. The Catkin woman and Northerner woman Magic-3 sources still failed coverage and lacked usable transparent gaps. No second source request or second vision read was needed for the six recovered panels.

All 18 source and cutter tests, 14 handover tests and 32 merged live pipeline and parity tests passed. The first full-scene delivery still passed the installer’s 21 file checks with the v4 runtime. These are code and saved-receipt checks. No new visual review of the splashes or portraits was requested.

## Running service

V4 started Dec 16 at 01:52:55 WIB at revision `1e52c553e`. Capture `4273f672ec757d903f642be05eb7f2401d5838354be36e1eae62d8ae594c819c` runs under `experiments/E-0508-*/raw/fresh-thrall-production-v4`. V1 through v3 stay disabled. The two v3 admissions carry their prior evidence, and the four new offline admissions have a separate manifest and copies of their original source holds. The service started with 497 completed attempts, 340 archived, 336 installed, five missing sheets and 937 untouched sets. The first four requests were for sheets only. The timers and publisher follow v4. E-0536 awaits this same first pass and final eligible installation.

From the repository root, check the receipts and the live service.

```sh
head -40 ~/.local/state/airaider/e0530-thrall-fast.json
systemctl --user show airaider-e0508-thrall-production-v4.service -p ActiveState -p NRestarts
journalctl --user -u airaider-e0508-thrall-production-v4.service -u airaider-e0530-thrall-publisher.service -n 12 --no-pager
python3 -B experiments/E-0536-*/controller.py status
```

The initial handover to v2 used `cutover.py seal`, then `capture` at the approved revision with the required overlays and v5/src/unitart/write.ts. The exact path list is in capture.json under overlay. The `verify` command prepared the first untouched Lore look in scratch. After disabling v1, `start` and `rebind` used the same capture digest. For v3 and v4, `cutover-v3.py` and `cutover-v4.py` used the same sequence with only v5/server/unitart/cut.py and v5/server/unitart/splash_panel.py overlaid. All predecessor services must stay drained. For a restart keep the enabled successor and its existing receipts.
