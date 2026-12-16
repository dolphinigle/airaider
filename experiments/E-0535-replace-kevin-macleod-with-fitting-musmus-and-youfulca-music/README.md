---
id: E-0535
title: Replace Kevin MacLeod with fitting MusMus and YouFulca music
date: 2026-12-16
status: done
type: research
question: Can all Kevin MacLeod recordings be replaced with fitting new music while retaining playable coverage and exact commercial-game permissions?
verdict: Installed 50 new recordings and removed all 122 MacLeod recordings. The 717-recording catalog passes audio, licensing, browser and exported-playback checks and is live in the play clone.
decisions: [D-1103, D-1274]
---

## Question

The designer, verbatim: "ok go ahead." This accepts the library direction in D-1103 point1590: MusMus first, YouFulca second, PeriTune as the benchmark and Nakarada as support. It continues the request to remove all122 Kevin MacLeod recordings and prioritize fit over preserving counts. E-0531 supplies the library comparison; E-0532 verifies the previous catalog’s paid-game permissions. E-0459 supplies the working pulse and melodic exploration references.

After being told the50 tracks were checked and that installation awaited accepting88 autumn/winter base tracks against the older100 minimum, the designer, verbatim: "go". D-1274 and D-1103 point1602 record that approval. Each seasonal pool must stay nonempty, with each hold recording in one season; there is no fixed numerical floor. Quest coverage and the other source, license and playback rules remain.

## Setup

v5 PROTOTYPE: core soundtrack work only. Curate original publisher materials and exact terms, retain original files and hashes privately, master outside the watched game folder, and install a coherent selection once. The actual assets repository is private, verified through GitHub before copying and again at publication. The earlier public-repository assumption was incorrect; no new repository or public raw upload was needed.

The private author cache is airaider-data/music-replacement/. Publisher descriptions and instrumentation guided curation; the designer’s playtest judges subjective fit. Production downloads use the official publisher controls and source files. No streaming extraction, music-model analysis or runtime AI spending was used.

## Result

Installed and pushed in the media repository and shared code catalog; the clean /1 play clone pulled the result. All122 MacLeod recordings are absent from the catalog, credits and installed audio directory.

| Added source | Base | Exploration | Battle | Total |
| --- | ---: | ---: | ---: | ---: |
| MusMus | 8 | 4 | 2 | 14 |
| YouFulca | 5 | 14 | 8 | 27 |
| Alexander Nakarada | 8 | 1 | 0 | 9 |
| Total | 21 | 19 | 10 | 50 |

The shared catalog has717 distinct recordings and379 hold recordings: spring102, summer101, autumn88 and winter88. Fourteen existing exploration recordings also join suitable hold pools, retaining one master and identical canonical metadata. The catalog grows from176 to195 quest pairs through19 new named-site assignments. Every older pair remains reachable, each terrain keeps at least ten scores, terrain defaults are unchanged and both fanfares remain. The two former MacLeod exploration slots use existing PeriTune Holy Place and Labyrinth masters, retaining their battle tracks.

### Sources and rights

All50 original download hashes are verified. The41 MusMus/YouFulca recordings retain their exact game-only terms and credit labels, with actual license URLs in both the browser Settings and Godot credits. The nine Nakarada recordings retain their exact free CC BY grants. The391 existing PeriTune recordings and their earlier source grants remain unchanged; no newer restricted PeriTune work was added.

The new masters stay in the private assets repository with an updated credit manifest and README. Original downloads, source HTML, exact author loop tags and licensing receipts remain private. MusMus downloads used genuine publisher buttons in ordinary headed Chrome with displayed ads when the headless route received no-fill notices. Saraswati’s original was unavailable and is outside this selection; Embracing Earth remains a downloaded reserve because its authored loop body is22.55 seconds.

All new masters are48kHz stereo Vorbis. Hold pieces retain complete recordings. The28 custom exploration/battle pieces use author loop-body boundaries through existing trim fields. Regular/exploration pieces target−19LUFS and combat−14LUFS. The new masters total128,032,288 bytes. Sources, selection and placement rationale are preserved in selection.json, base-reuse-plan.json, base-reuse-source-assessment.json and quest-pair-plan.json; reusable mastering, assembly and verification scripts accompany them.

### Verification

- Full717-recording audio check: every master SHA-256 verified;661 measurements reused only for bytes identical to E-0489, six changed older masters decoded afresh and all50 new files matched their full mastering receipts. All163 distinct battle entrances, loudness, true peaks, format, duration and generated credits pass. Receipts: raw/audio-verification.json, raw/audio-check.json, raw/masters.json.
- All18 Python catalog/license tests pass against the installed catalog, including88-track pools, no arbitrary replacement floor and rejection of each empty season. Receipt: raw/final-catalog-tests.txt.
- Browser preview: nine representative streams advance with nonzero Music-bus samples; all six tested quest/battle native repeats and the MusMus040→170→040 combat roundtrip pass. All41 custom-license credit rows link to the exact terms; no fabricated CC links, media/page errors or model calls. Script: browser-preview.mjs; receipt and screenshot: raw/browser-preview/.
- Exported Godot playback:379 hold tracks,195 quest pairs and zero errors. The Music bus captures45,056 frames with peak0.7824. Receipt: raw/godot-export-check.txt.
- v5 typecheck and the affected music-resume test pass again with the final catalog after merging main. Receipt: raw/installed-catalog-v5-check.txt. Full engine suite, golden, play-through and benches are skipped because no engine or balance rules change.
- Live installation: /1 catalog SHA-256 matches the tested candidate exactly, all717 expected audio IDs exist, every new master’s SHA-256 matches its mastering receipt, all122 removed IDs are absent and media/code credit manifests match. Receipts: raw/media-installation.json, raw/live-installation.json and raw/play-clone-install.txt.

Catalog SHA-256:9a4213dd35abab0e904ddd182dcf7185a0da3ff46a3e770871b13199f6d63c24. Initial installation commits: assets76efeed14 and code454267bb7. The previous789-recording source snapshot8b88db1102deda66118393f04da666911e4e0f989cbd60e512094e2a4b511c85 remains private for provenance.

### Samples page

Updated [Airaider music libraries and samples](https://chatgpt.com/space/page_5e7d2ce87cf481918d6c4fa51a5d621b), sequence6, with the installed selection, actual seasonal counts, preserved official listening links and the corrected private-repository facts. Saved content is mirrored in libraries-and-samples.md and page.json. Readback confirms the title,25 blocks and six tables with automatic normal widths. A rendered Page preview was not inspected.

## Verdict

Complete and live in the play folder. Exact production files, credits and the catalog match the verified selection. Future changes should follow the designer’s listening feedback; maintain PeriTune as the musical benchmark and curate additions for their scene.
