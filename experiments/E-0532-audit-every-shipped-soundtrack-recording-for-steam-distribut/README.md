---
id: E-0532
title: Audit every shipped soundtrack recording for Steam distribution permissions
date: 2026-12-15
status: done
type: research
question: Does every shipped recording have evidence of permission for paid Steam distribution, mastering and the public asset repository?
verdict: All 789 recordings support paid Steam-game use; all 391 PeriTune recordings retain older CC BY grants. Corrected four CC0 labels and public asset credits; final release packaging remains to check.
decisions: [D-1103]
commit: da868f7b6
---

## Question

The designer, verbatim: "can you double check (in the background agent) that all the songs we use have correct perms for steam? in particular peritune." E-0489 held newer PeriTune works because open audio distribution conflicts with newer custom terms. E-0531 showed why musical fit cannot stand in for distribution permission. This checks actual recordings, source grants, versions and notices, without changing game or media.

The evidence audit and attribution corrections are complete (D-1103 point 1585). The source snapshot below is retained as audited; the remediation section records subsequent changes.

## Setup

Audited the shared v5/v6 library at `da868f7b6`, not the proposed E-0531 songs. It contains **789 distinct recording IDs, 818 placement slots, 44 artists and 694 original source pages**. The assets repository at `9bf7c7d10dbd6ba8804ecb9712f2f6884872fbb4` has exactly those 789 Ogg masters. Catalog and credit SHA-256 values are frozen in summary.json.

Fetched 710 primary HTML/JSON pages including publisher terms, all 694 source pages, PeriTune's live catalog and Incompetech's dynamic `pieces.json`. Every response succeeded; source bodies were inspected for challenge pages. Source receipts, exact fetched bytes, timestamps and SHA-256 values live in shared `raw/pages/`. Only metadata and source text were analyzed; no audio was sent to AI. Original audio was read locally only for hashes and ZIP member names.

Rerun from this folder:

```sh
python3 audit.py fetch
python3 audit.py report
python3 review.py
```

`fetch` reuses saved receipts; remove a receipt deliberately to refresh that source. The first `report` hashes each cached original; later report runs reuse this audit's matching filename/byte-size/hash evidence. No game simulation, music playback or heavy game suite is needed for this source/rights audit.

Durable evidence:

- `tracks.json`: every distinct recording, claimed license, actual source license links, article date, download-link detection, cached-original hash and ZIP member check.
- `sources.json`: primary source identity, retrieval digest, license links and supplied attribution notices. A missing raw download anchor is not itself a rights failure: PeriTune and Incompetech use publisher data/renderers for many downloads.
- `peritune.json`: every PeriTune selected version, publisher catalog date and source article publication metadata.
- `incompetech.json`: all 122 ISRCs and exact filenames matched to the publisher data used by its track renderer.
- `permissions.json`: track-level game permission conclusion, evidence and remaining distribution conditions.
- `summary.json`: counts, source/credit identities and exceptions.

## Result

**No noncommercial-only, no-derivatives-only or paid-only recording was found in the shipped library.** Paid commercial-game use, mastering and game loops are supported by the original source grants for all 789 recordings. This is a source-evidence audit, not a legal warranty of every uploader's underlying rights or a certification of an unreleased Steam build.

**PeriTune: all 391 recordings qualify under the older CC BY 4.0 grant.** They map to 390 original work pages. Every source's `article:published_time` and the independent publisher-catalog date are before March 2026; the latest is **2026-02-06**. Every exact selected filename or ZIP-member version maps to the publisher catalog. There are 380 direct MP3 sources and 11 ZIP sources; ZIP selections include instrumental MP3s and the two Ogg victory fanfares. No selected recording is a March-2026-or-later custom-term work or paid WAV source. [Current terms](https://peritune.com/about/) and the [dated change notice](https://peritune.com/blog/2026/03/01/terms-update/) expressly preserve CC BY 4.0 for older works. The newer extraction-protection and paid-WAV conditions do not replace that older grant.

All **789 cached originals match their catalog SHA-256**, and every selected archive member exists. The existing production **CREDITS.txt covers all 789 recordings and exactly matches the generator**, including title, artist, publisher, source, license link, the general mastering notice and special notices. The music export test includes text files; this audit inspects that configuration rather than rerunning an export. The production director exposes credits, but no final Steam distribution/EULA/DRM configuration was presented for audit.

Other source groups:

| Publisher/source | Recordings | Evidence |
| --- | ---: | --- |
| Incompetech / Kevin MacLeod | 122 | All ISRCs and filenames match live publisher data. Its dynamic track renderer and license page offer CC BY 4.0. Musical rejection is separate from license clearance. |
| CreatorChords / Alexander Nakarada | 56 | Each exact work page offers free CC BY 4.0 with attribution; paid no-credit tiers are alternatives. |
| Audionautix / Jason Shaw | 53 | Original genre/source pages and publisher terms identify the free CC BY 4.0 library. |
| Scott Buckley | 28 | Each selected library page offers CC BY 4.0. Selected files are MP3s, not separately sold WAVs or orchestral remixes. |
| Silverman Sound / Shane Ivers | 5 | Exact work pages and licensing page offer free commercial CC BY 4.0; paid credit-free tiers are alternatives. |
| OpenGameArt / 36 artists | 125 | Checked all 75 original asset pages' license fields, author credits and notices. The declared CC BY or CC0 option is offered. Where multiple licenses are offered, we select the recorded permissive option. |
| ccMixter / Aussens@iter | 1 | Original Guitar Quartet page explicitly licenses the recording/stems under CC BY 3.0. The unrelated website-text footer is CC BY-NC and does not replace the music's grant. |
| Free Music Archive / John Bartmann | 8 | Current work pages offer CC0. Four Western Skies catalog labels remain CC BY 4.0 and need reconciliation below. |

## Corrections and remaining release conditions

1. **Four stale license labels, corrected below.** These track and album pages now explicitly offer CC0, whereas the catalog says CC BY 4.0: `hold-bartmann-blessed-return`, `hold-bartmann-running-through-the-fields`, `hold-bartmann-back-on-the-wagon`, `hold-bartmann-heart-of-the-old-country`. The more permissive grant supports commercial game use; reconcile metadata and regenerate credits, rather than remove the music or buy a license. [Album](https://freemusicarchive.org/music/John_Bartmann/western-skies/).
2. **Public asset attribution, corrected below.** The assets repository contains the 789 masters but only a generic root README; it has no local music credit/license manifest. Add the matching per-recording notices beside the media and link them clearly from that README. Code-repo credits do not make a detached media checkout self-describing. This affects attribution handling, not whether a paid game license exists.
3. **Publisher wording versus the CC grant.** Audionautix, Scott Buckley and Silverman Sound grant CC BY 4.0 but also use prose discouraging isolated music redistribution. Their 86 selected tracks explicitly support paid-game BGM; do not call public standalone music mirroring separately resolved merely because game use is free. Preserve each exact CC grant and distinguish game media distribution from a standalone listening service. No publisher has been contacted and no exception assumed. [Audionautix](https://audionautix.com/), [Scott Buckley](https://www.scottbuckley.com.au/library/using-this-music/), [Silverman Sound](https://www.silvermansound.com/licenses).
4. **Steam release conditions.** Ship the correct credit/license/change notices and make the credits accessible. Preserve recipients' third-party CC rights in the final EULA and avoid DRM that restricts those audio rights. A paid sale itself is permitted; the actual release package remains to be checked when it exists. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).

Matthew Pablo's current services page discusses commissioned/commercial licensing, while all eight selected older OGA asset pages themselves still explicitly offer CC BY 3.0. We retain those exact asset-specific grants and the requested composer/site credit; a redesigned general services page is not evidence that an older CC grant vanished. The same principle distinguishes PeriTune's newer catalog from its older CC works.

## Remediation (2026-12-16)

Changed the four Bartmann catalog licenses to CC0 1.0 and regenerated the production credits. Updated the four corresponding Ogg license tags by stream copy, with identical decoded float PCM SHA-256 values before/after for each recording. Added the same 789-recording CREDITS.txt beside the music in the assets repository and linked it from that repository’s root README. Original source hashes, audio samples, track choices, seasonal assignments and quest routes are unchanged. remediation.json preserves the verification receipts.

Validation: catalog validation, only the four expected license-field differences, generated credit equality across both repositories, four embedded license tags and four exact decoded PCM matches. The full 789-master loudness scan and game suites were not repeated for license metadata and document changes. The initial local tag probe could not run because ffprobe is absent; the successful check uses ffmpeg’s metadata output and decoder.

## Verdict

**The shipped PeriTune selection has the right free commercial license basis.** All 789 recordings have source evidence supporting paid Steam-game use. Four stale labels and public asset notices are corrected. Retain the publisher-wording caveat and check the eventual release’s credits/EULA/DRM before declaring the complete distribution cleared. No musical content or selection changed; only four embedded license tags changed in the masters.
