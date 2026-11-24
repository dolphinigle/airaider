// The presentation's one sound hook (D-1117): the board's posters, briefing and send-off and the homecoming emit E-0405's sounds.json
// event names here (the stage's own cues pass through too); nothing plays them yet. The sound-wiring agent subscribes with onPresentSound
// and maps each name to its takes (/home/irvan/airaider-assets/sound/picked/). Cosmetic only: no game state is read or changed.
import type { SoundCue, SoundName } from '../stage/sound';

/** The interface and moment sounds of sounds.json beside the stage's (send-off, stamp, homecoming, level-up, xp-tick, the UI clicks). */
export type UiSoundName = SoundName | 'send-off' | 'stamp' | 'homecoming' | 'level-up' | 'xp-tick' | 'click' | 'hover' | 'toggle' | 'open' | 'close' | 'deny' | 'confirm' | 'notify';
export interface UiSoundCue extends Omit<SoundCue, 'name'> { name: UiSoundName }
export type UiSoundHook = (cue: UiSoundCue) => void;

const subs = new Set<UiSoundHook>();
/** Listen to every presentation sound; returns the unsubscribe. */
export function onPresentSound(fn: UiSoundHook): () => void { subs.add(fn); return () => { subs.delete(fn); }; }
/** Emit one cue (a stage's onSound can be this function as it is). */
export function presentSound(cue: UiSoundCue): void { for (const f of subs) { try { f(cue); } catch { /* a listener's fault stays its own */ } } }
/** A one-shot by name. */
export const playOnce = (name: UiSoundName, volume?: number): void => presentSound({ name, kind: 'once', ...(volume !== undefined ? { volume } : {}) });
