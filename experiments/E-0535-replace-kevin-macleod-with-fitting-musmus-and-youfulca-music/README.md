---
id: E-0535
title: Replace Kevin MacLeod with fitting MusMus and YouFulca music
date: 2026-12-16
status: running
type: research
question: Can all Kevin MacLeod recordings be replaced with a smaller fitting pool and new MusMus/YouFulca music while retaining coverage and exact commercial-game permissions?
verdict: All technical checks pass; the designer approved the smaller seasonal pools and installation is in progress.
decisions: [D-1103, D-1274]
---

## Question

The designer, verbatim: "ok go ahead." This accepts the library direction clarified in D-1103 point 1590: MusMus first, YouFulca second, PeriTune as the benchmark and Nakarada as a supporting source. It continues the request to remove all 122 Kevin MacLeod recordings and expand fitting music, with fit before current counts. E-0531 provides the library comparison and examples; E-0532 verifies the older PeriTune catalog. Builds on E-0459’s working pulse and melodic exploration findings; preserve the rejection list in the music guide.

## Setup

v5 PROTOTYPE: core soundtrack work only. Curate original publisher materials and exact current terms, retain private source files and hashes, add explicit custom-license metadata and credits, master outside the watched game folder, and install a coherent candidate once. MusMus and YouFulca prohibit standalone asset redistribution; verify the media repository’s current visibility before publishing. The actual GitHub visibility check on 2026-12-16 reports dolphinigle/airaider-assets is private. The public-repository assumption in earlier discussion does not describe its current state; no public raw upload or new repository is needed.

Independent catalog curation runs under airaider-data/music-replacement/{musmus,youfulca}; source HTML, exact downloads and license receipts remain private. Metadata-based selection is distinguished from a human listening verdict. D-1274 accepts nonempty seasonal hold pools with fit before a fixed count; keep ten quest pairs per terrain, existing playable routes and two fanfares. Original sources and rejected-track history remain recoverable; no runtime AI spending.

## Result

Private candidate assembled: 50 new originals (14 MusMus, 27 YouFulca, nine Nakarada), 21 new hold recordings, 14 existing exploration recordings reused at the hold, and 19 new quest scores assigned to existing named sites. All122 MacLeod recordings are absent. Candidate totals are717 distinct recordings and379 hold recordings, with spring102/summer101/autumn88/winter88. The designer approved these smaller seasonal pools with "go" (D-1274, D-1103 point1602). Full catalog validation now passes; media publication and the live installation are in progress.

MusMus originals were obtained by genuine publisher download buttons in ordinary headed Chrome with displayed ads, after the headless route received no-fill notices. Original hashes and author tags remain private. Saraswati’s original remains genuinely unavailable and is not installed; Embracing Earth is retained as a downloaded reserve because its authored loop body is22.55s. No mirrors, streaming extraction, ad-state spoofing or music-model analysis were used.

All50 selected originals were hash-verified and mastered to48kHz stereo Vorbis in private staging. Hold pieces retain complete recordings. The28 custom exploration/battle records use sample-accurate author loop bodies through existing trim fields. New regular/exploration target−19LUFS, combat−14LUFS; all50 completed mastering/true-peak/format/duration checks, and all10 newbattle entrances pass. The master receipts are raw/masters.json. The complete717-recording candidate passes audio validation: every master SHA-256 is checked;661 recordings reuse E-0489 full measurements only for identical bytes, six changed older masters are decoded afresh and all50 new files match their full mastering receipts. All163 distinct battle entrances pass; generated credits match exactly. Receipts are raw/audio-verification.json and raw/audio-check.json. All18 custom-license/catalog tests pass, including the approved smaller pools and rejection of an empty season. Browser preview passes via browser-preview.mjs: nine representative hold/exploration/battle streams advance and produce nonzero music-bus samples, all six quest/battle native repeats pass, and the MusMus040→170→040 combat roundtrip returns correctly. All41 custom-license Settings rows link to their actual terms (14MusMus/27YouFulca), with zero fabricated CC links. No decoding/page errors or AI calls; production file hashes stay unchanged. Receipt and screenshot: raw/browser-preview/. Exported Godot playback also passes with379 hold recordings,195 quest pairs and zero errors; the actual Music bus captures45,056 frames at peak0.7824. Receipt: raw/godot-export-check.txt. After rebasing main, v5 typecheck and the one affected music-resume test pass (raw/v5-check.txt). Full engine suite, golden, play-through and benches are skipped because no engine rule or balance changes. The validated candidate catalog SHA-256 is9a4213dd35abab0e904ddd182dcf7185a0da3ff46a3e770871b13199f6d63c24. The original789-recording snapshot8b88db1102deda66118393f04da666911e4e0f989cbd60e512094e2a4b511c85 remains private for provenance.

The exact primary terms are explicit per game-only recording; both v5 Settings and Godot credit renderers now honor license_url. The asset repository’s actual current visibility is private (gh repo view), correcting the earlier public-repository assumption. Verify this again at publication. New media stays within game-only terms; no public asset upload is authorized.


## Verdict

Technical preparation and playback checks are complete. D-1274 accepts the prepared smaller pools; the catalog validates with all other provenance, licensing, quest coverage and reachability gates intact. Installation is in progress.
