# The stage

One canvas that the quest player, the board and the base draw on (D-1115). Plain TypeScript and canvas 2D, React-free at its core. `StageView.tsx` is the thin React wrapper. The looks are stand-ins, to be rebuilt at E-0397's quality later (D-1103 point 236). The timing, the placement and the API stay.

Dev page: `npx vite --port 5199 --strictPort`, then open `http://localhost:5199/stage.html`.
- `?q=low|medium|high` sets the graphics setting.
- `?full` fills the window.
- `?flush` makes the frame-time readout include the canvas's raster.

`window.__stage` is the Stage. The demo is in `demo.ts`.

## Files

| File | What it holds |
|---|---|
| `stage.ts` | `Stage`: the canvas, the loop, the timeline (`play`, `skip`), place, hour, weather, quality, sound and cue hooks |
| `room.ts` | the light by hour, the sky, the room's tinted picture (cached), the weather by cover, the curio on stage |
| `actor.ts` | a unit from its sheet and its `.fx.json` read, with its auras, states, item glow, shadows, HP bar and speech bubble |
| `beat.ts` | the fight beat (E-0399's six-phase beat: delivery by item shape, sweep band, casts by form, area moves, hits, deaths) |
| `fx.ts` | the effect layers: bursts, debris, work impacts, ribbons, projectiles, beams, pillars, streams, floating numbers |
| `particles.js` | **the central particle system, the one source**: its types, read prompt, emitters, item glow and weather list. Tools require it (the `package.json` here keeps it CommonJS); `particle-system.ts` is its typed door |
| `quality.ts` | Low, Medium and High |
| `sound.ts` | the sound event names (E-0405 sounds.json), the ambience and weather loops, footsteps by ground |
| `assets.ts` | art paths: rooms, curios, merc and foe sheets |

## Use

```ts
import { Stage, StageView, mercSheet, foeSheet, type StageBeat } from './stage';
import { questLocation, roomName } from '../engine';

// React: <StageView quality="medium" onReady={(s) => ...} onSound={(cue) => ...} onCue={(name, data) => ...} />
// or plain: const stage = new Stage(canvas, { quality: 'medium', onSound, onCue });

stage.setPlace({ location: questLocation(quest), hour: quest.place.hour, weather: quest.place.weather });
await stage.preload({ rooms: [...slugs], curios: [...slugs], sheets: [mercSheet(artKey), foeSheet(quest.foeType)] });
await stage.play(beats);    // resolves when the last beat has played (or Skip)
```

- **Merc sheets:** `mercSheet('northerner-man/weapon-and-shield')` takes the art key (`img/units/<key>-<pose>.webp` + `<key>.fx.json`). The cm come from `unit-art.json`. A merc on the stage uses `mercSheetOf(m)`: its own regenerated set (`img/gen/<run>/u`, D-1215) or its shared sheet, at its own height (`heightCm`, D-1211). A shared sheet maps its idle's box to the height; a regenerated set carries `drawnCm` and stands at the cut's canvas scale (`CANVAS_PPC`), so a weapon held up over the head does not count as height.
- **Foe sheets:** `foeSheet('Cultists')` takes a type name or slug (`img/units/foes/type/<slug>-<pose>.webp` + `.fx.json`). The cm come from `foe-art.json`, the material from `FOE_MATERIAL`.
- **Missing reads:** a missing or broken read falls back to body points from the frame's alpha, with centre hits and a body aura (point 196).
- **Room and curio art:** read from `loc/<location.dir>/cut/room-<slug>.png` and `curio-<slug>-closed|open.png`, each with its `.particles.json`. `v5/public/loc` must link to `/home/irvan/airaider-assets/locations`.
- **Sound:** the cues are played by `web/audio/player.ts` (D-1118) from `sound/`; `v5/public/sound` must link to `/home/irvan/airaider-assets/sound/picked`.

## Beats (`StageBeat`, all data)

| Beat | Does |
|---|---|
| `{ t: 'room', room }` | cut to a room (a slug of the LOCATION's rooms), no walk |
| `{ t: 'walk', room }` | the squad walks off the right, the room crossfades, the squad walks in from the left; foes and pools are cleared |
| `{ t: 'spawn', actors: ActorSpec[], enter?: 'stand' \| 'walk' }` | units appear in their slots (`walk`: from the side) |
| `{ t: 'remove', ids?, fade? }` | units leave (default: every foe); `fade`: over that many ms (D-1116) |
| `{ t: 'curio', curio: slug \| null, state?, x?, scale?, move? }` | the room's one curio, closed with its gold aura (or opened); naming the curio already on stage moves it to `x`/`scale` over `move` ms and opens it with `state: 'open'` (D-1116: the hoard comes forward) |
| `{ t: 'check', actor, pass, impact?, word? }` | the checker walks up and works the curio (impact `wood` `rock` `anvil` `steam` `paper` `none`); pass: the curio opens; fail: it shakes, and `word` floats |
| `{ t: 'attack', actor, hits: [{ target, dmg?, hp?, kill?, outcome? }], el?, kind?, weight?, outcome?, tier?, applies?, form?, effect?, ability?, key? }` | one fight action (`key`: handed back on its hit and kill cues). `el` takes the engine's damage types (Lightning is Storm, Chaos is Dark). `kind: 'cast'` uses the cast frames. Several hits make an area move. `outcome`: `normal` `crit` `weak` `resist` `immune` `blocked` `ethereal` `miss`. `applies`: `dot` `stun` `weaken` `mark`. `tier` (`small` `medium` `big`) defaults from the outcome, and `big` when anything dies |
| `{ t: 'status', actor, set: Partial<Status>, hp?, dead? }` | set states: `dot` `stun` `weak` `mark` `glow` (item glow by element) `look` `aura` (`elite` `boss` `str`) `ring`; HP; downed (`dead: false` stands it again) |
| `{ t: 'item', actor, look, el? }` | a battle item takes effect on its carrier (D-1119): `heal` green motes rising, `rise` a gold ring at the feet and a column of motes (stands back up), `buff` a gold flash, `ward` a pale blue shell ring, `bomb` sparks in `el`'s colour; instant |
| `{ t: 'say', actor, text, ms?, wait? }` | a speech bubble (only mercs speak, 3-8 words) |
| `{ t: 'hour', hour, ms? }` | the light shifts gently |
| `{ t: 'weather', weather }` | change the weather |
| `{ t: 'wait', ms }` | a pause |

`ActorSpec`: `{ id, side: 'squad' | 'foe', sheet, slot?, hp?, max?, boss?, status? }`. A `boss` gets the boss aura.

## Control and hooks

- `stage.speed` (1 = normal), `stage.paused`, `stage.skip()`: Skip plays none. Every queued beat jumps to its end state.
- `stage.setQuality('low' | 'medium' | 'high')`, `setHour(h, ms?)`, `setWeather(kind)`, `stage.hud = false` (hides the HP bars, the pills and the bubbles).
- `onSound(cue)`: `{ name, kind: 'once' | 'loop-start' | 'loop-stop', volume?, muffled? }`. The names are E-0405's sounds.json events (`hit-flesh`, `step-stone`, `cast-fire` and the rest) and the ambience.json loops (`amb:<LOCATION dir>`, `wx:<kind>`; see `sound.ts`). The stage plays nothing itself; the GUI's player (`web/audio`, D-1118) does, through the quest player's `setStagePlayer`.
- `onCue(name, data)` fires on these:
  - `hit`: `{ target, actor, key, index, outcome, kill, dmg }` (`key`: the attack's own `key`, D-1116)
  - `kill`: `{ target, actor, key }`
  - `check-roll`: `{ actor, pass }`, when the work starts (lay the odds bar and the needle now)
  - `check-result`: `{ actor, pass }`
- `stage.screenPos(id, 'head' | 'chest' | 'ground')` gives CSS px from the canvas's top left, for DOM overlays; `stage.curioPos()` the curio's box centre and size.
- The telegraph never runs under 90 ms of real time, whatever `speed` (D-1103 point 254); a hit's tag is stamped (it lands big and slams down).
- `stage.stats()` gives `{ fps, frameMs, drawMs, parts }`.

## Not here (the quest player's or later)

- The odds bar and needle, cut-ins, the boss's full-screen intro, the hoard opening, loot flying to the bag, speed tabs: built as DOM overlays on the cues by the quest player (`screens/Run.tsx`, `quest/beats.ts`; D-1116).
- The posters, the briefing and the homecoming.
