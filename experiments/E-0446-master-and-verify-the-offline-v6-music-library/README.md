---
id: E-0446
title: Master and verify the offline v6 music library
date: 2026-12-04
status: done
type: lab
question: Can the full-length licensed music set play offline in Godot with correct routing, levels and credits?
verdict: All 33 complete masters passed the audio audit and the exported Godot player routed 20 base works and ten terrain cues offline.
decisions: [D-1233]
commit: 1f6606e4f
---

## Question

E-0444 tested excerpts. The designer wanted at least twenty distinct base tracks, instructions for adding more, and a dedicated recording for each of the ten terrain types. The technical check needs to exercise the same assets the desktop host will ship.

## Setup

Source recordings, credit and license links and SHA-256 source fingerprints are in the [release catalog](../../v6/apps/game/music/library.json). The [authoring guide](../../v6/tools/music/README.md) gives the commands. Use the four original recorded FLAC stems to master the entire seasonal piece. Audionautix, Silverman Sound and CreatorChords supplied the other works. Render with FFmpeg to stereo 48 kHz Ogg Vorbis. Retain full dynamics and reserve headroom. Re-download Redwood Trail into an empty cache and verify its original byte hash. The shelf contains no paid tracks.

Run the full-file decode and EBU R128 meter on every compressed master. The [measurements](masters.txt) give duration, integrated loudness and true peak. Compare every output with its source duration. Check routing against the canonical terrain roster.

Import the production Godot scene in the disposable test host (removed 2027-01-01 with the old music director), export a PCK, then run the PCK from its own directory. Use Godot 4.5.1 .NET on Ubuntu. Check room continuity, season-specific entrances, repeat prevention, named-site terrain resolution, all ten fight tracks, cancelled fades, the ambience interval, long combat and credits. Capture the Music bus after a hold-to-battle transition has finished fading. Measuring inside the fade initially gave a near-silent buffer, so the steady-state check clears that buffer before sampling a full second.

## Result

Twenty distinct compositions give **51:19** of base music, counting the roughly 1:55 guitar quartet once. The four seasonal mixes bring the base master count to 23. Ten terrain compositions add **30:59** of combat music. All 33 packaged tracks are 48 kHz stereo Vorbis. Each retained its original duration to within 0.15 seconds of codec padding. Across the shipped files the integrated range is −20.9 to −19.0 LUFS, with the highest true peak at −2.1 dBTP. Package audio totals 110,117,395 bytes. The separate 12-track audition and seasonal excerpt remain on the [listening Page](https://chatgpt.com/space/page_316d573b7ff88191a87dd8d9550bdf3c), which also lists the eight added recordings and the AI handoff.

The exported package reported zero playback errors. Its Music bus supplied 45,056 recorded stereo frames at a 0.3101 peak in the steady section after a quick hold-to-battle transition. A separate end-of-file check sought to the final 0.18 seconds of the home and Waterside streams. The home cue gave way to the ambience interval and Waterside restarted its own cue.

## Verdict

The catalog, credits, masters, authoring procedure and offline player are deliverables for the v6 slice. In the complete client, instance the director once, call the hold and fight transitions, expose the Music bus and credits, and listen against actual room, voice and weapon levels. Release mix signoff belongs to that playtest.
