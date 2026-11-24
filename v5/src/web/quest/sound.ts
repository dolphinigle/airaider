// The quest player's sound hook (D-1116): every stage cue (E-0405 sounds.json names, the ambience.json loops) goes through stageSound.
// The audio player of the picked takes (web/audio/player.ts, D-1118) plugs in with setStagePlayer at start (sound.tsx installSound).
import type { SoundCue } from '../stage/sound';

export type StagePlayer = (cue: SoundCue) => void;
let player: StagePlayer | null = null;
/** Plug in the player of the picked takes (null: silent). */
export function setStagePlayer(p: StagePlayer | null): void { player = p; }

/** One stage sound, to the plugged player. */
export function stageSound(cue: SoundCue): void { player?.(cue); }
