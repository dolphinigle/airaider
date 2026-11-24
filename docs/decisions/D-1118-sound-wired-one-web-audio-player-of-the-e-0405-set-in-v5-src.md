---
id: D-1118
title: Sound wired: one Web Audio player of the E-0405 set in v5/src/web/audio, plugged into the stage and the shared UI parts
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-25
decided-by: claude        # implementation of the approved sound set (E-0405, D-1103 points 185, 192, 288, 294-305; presentation-plan.md item 5, "Who builds what": "sounds wired into the stage and the UI")
supersedes: []
amends: []
superseded-by:
evidence: [E-0405]
sources: []
---

## Context

E-0405 settled the sound set: 75 sound effects, one take each, with a pitch and volume range per event (`sounds.json`), one steady bed per LOCATION at -30 LUFS and one loop per weather kind at -24 LUFS (`ambience.json`), all in `/home/irvan/airaider-assets/sound/picked/`, outside git. The stage (D-1115) emits named cues and plays nothing itself; the quest player (D-1116) routed them through `quest/sound.ts` to the GUI's synthesized effects (`sound.tsx`) as a stand-in. Point 288: the interface gets sound too.

## Decision

**One player, `v5/src/web/audio/`.**
- `table.ts` is pure and tested (`test/audio.test.ts`). It maps a name to its file: an event to its take, `amb:<dir>` to `amb/<dir>/1.ogg`, `wx:<kind>` to `amb/<kind>/1.ogg`. It gives each name its bus, and draws a one-shot's pitch and volume inside its event's range, times the cue's volume. `sounds.json` there is ported from E-0405 by `scripts/port-sounds.mjs`; the test checks it against the experiment's file and every bed and weather file against `ambience.json`.
- `player.ts` is the Web Audio side.
  - Nothing exists before the first gesture (the autoplay rule). Loops asked for before it start on it.
  - Buffers load lazily and are cached. The one-shots (1.5 MB) are warmed in the background after the first gesture. A stopped loop bed is dropped from the cache once more than 4 are held (one decoded bed is about 14 MB).
  - One-shots: the same event within 30 ms plays once, at most 32 sound at once, and a take that arrives later than 0.25 s is dropped.
  - Loops play gapless (the files loop clean) from a random point, with a 0.8 s fade in and out. The beds and weather loops play at their files' own levels (gain 1), so the bed stays 6 dB under the weather. The fire loop plays at the middle of its volume range.
  - Muffled (indoors: the weather loop and a storm's thunder) is a 650 Hz lowpass and gain ×0.45. A loop's cover change (the stage's stop and start of the same name) ramps that loop's own filter and gain over 0.5 s, with no restart.
  - Buses: effects, ambience, music (no music yet), under a master and a soft compressor.
- The audio is served at `sound/` through a gitignored link, `v5/public/sound` → `/home/irvan/airaider-assets/sound/picked`, beside `v5/public/loc`. Every checkout needs its own link.

**Plugged in.**
- `installSound` (main.tsx) calls `setStagePlayer(play)` and subscribes to the presentation's hook (`onPresentSound(play)`, `present/sound.ts`, D-1117: the briefing and send-off, the homecoming and their stages' cues). Every stage cue now plays its take. The synth is deleted.
- A loop is held by count: when two stages (the briefing's, the quest's, the homecoming's) want the same bed for a moment, the first one's stop does not cut the other's.
- The earlier synth names stay valid through `sfx()`, mapped onto the set as E-0405 lists them (`eventsOf`: a hit is its material plus its tier by `k`, coins by `n`, `turn` plays nothing). So RewardPopup's `sound="success"`, BoxReveal and the voice clips need no change.
- The stage dev page plays the cues after a first click.

**The interface, on the shared parts, not screen by screen:**
- Delegated in `sound.tsx`:
  - a button press clicks;
  - a tab, a pressed toggle, a checkbox or a radio toggles;
  - a primary `.go` button confirms;
  - a press on a disabled button denies (Chromium sends pointer events to disabled controls);
  - the mouse onto a button plays hover, very soft and at most every 80 ms;
  - `data-sfx="<event>"` picks a button's own sound, and `data-sfx=""` makes it silent.
- The kit's overlay core (`useOverlay`: Drawer, Modal, Popover, RewardPopup, the splash zoom) opens and closes.
- The generic press sounds (click, toggle, confirm, open, close) wait 40 ms. A named sound of the same moment stands in for them: a pick-up, a popup's chime, a level-up. Of several generic ones, the most telling plays, so a press that opens a drawer is heard as open.
- Toasts notify (kit/toast.tsx: a `sound` field, default notify, null for none). At most one toast sound plays per 250 ms, and none within 400 ms of a named sound. The step toasts use:
  - a gold gain: coins-few, or coins-pile from 50 gold up;
  - a cost: none, since its press already sounded;
  - a level-up: level-up;
  - a rare find: loot-rare;
  - a refusal: deny;
  - goods made: none.
- The drag system plays pick-up and drop; a refused drop's toast denies.
- End week plays week-end (App.tsx).
- The Skill XP block plays a run of soft xp-ticks, one for each skill that gained, at most 8.

**Settings.** The ⚙ drawer's Sound panel has mute, the voices toggle, and sliders for Volume, Effects, Ambience and Music. Music is greyed: "No music in the game yet". The sliders use a squared curve. All of it is remembered in localStorage (`airaider.v5.sound`), as mute and volume were before.

## Consequences

- The board, send-off and homecoming (D-1117) are heard through their own hook, `present/sound.ts`; their buttons click, confirm and toggle through the delegation. The Skill XP block ticks on the week's report only: on the Reward the homecoming's cards tick.
- The GUI check is `test/gui/sound.mjs`. Every one of the 315 files loads (200) and decodes, the interface events sound, a quest plays its bed, weather, steps, fight and check sounds, the loops stop when the run is left, and there are no console errors.
- Not done: music (no files); a per-event mix pass by ear (the designer's listen in play); the weak ambience fits E-0405 lists.
