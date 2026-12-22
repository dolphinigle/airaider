// D-0761 option A, D-0785, D-0954: the recorded voices (E-0365: one set per archetype and gender, and per thrall temperament and gender,
// public/audio/voice/<set>/<clip>.ogg; one realtime call per clip).
// Each set has two job lines, two quest lines, two thanks and six wordless sounds. The four face sounds follow the face shown
// (D-0565's moods: neutral → base, happy → happy, serious → angry, shocked → surprised); the fight plays attack and hurt. What a
// clip says can differ from the written line (the designer: "its just for ambience/atmosphere"). Looks only: no game state is read
// beyond the unit's voice pick, and nothing is changed.
import { useEffect } from 'react';
import { voiceSetOf } from '../engine/roster';
import { ARCHETYPES, hyphen } from '../engine/roster/archetypes';
import { hashPick } from '../engine/util';
import type { Merc } from '../engine';
import type { Mood } from './look';
import { preloadVoice, voiceClip } from './sound';

export type VoiceKey = 'job' | 'quest' | 'thanks' | 'base' | 'happy' | 'angry' | 'surprised' | 'hurt' | 'attack';
const FACE: Record<Mood, VoiceKey> = { neutral: 'base', happy: 'happy', serious: 'angry', shocked: 'surprised' };
const LINES = new Set<VoiceKey>(['job', 'quest', 'thanks']);
const ALL = ['job-1', 'job-2', 'quest-1', 'quest-2', 'thanks-1', 'thanks-2', 'base', 'happy', 'angry', 'surprised', 'hurt', 'attack'];

type Who = Pick<Merc, 'voice' | 'archetypes' | 'traits' | 'thrall'> | undefined;
const url = (set: string, clip: string): string => `audio/voice/${set}/${clip}.ogg`;

/** the unit says `key` (a line: one of its two takes at random); `cut` stops a voice already playing (a hurt cuts in) */
export function speak(m: Who, key: VoiceKey, cut = false): void {
  const set = m && voiceSetOf(m);
  if (!set) return;
  voiceClip(url(set, LINES.has(key) ? `${key}-${1 + Math.floor(Math.random() * 2)}` : key), cut);
}
/** Anyone else who speaks on the stage (an enemy, a curio's person): one of the recorded voices of their sex, always the same for the same `seed`. */
export function speakAs(seed: string, sex: string, key: VoiceKey, cut = false): void { voiceClip(asUrl(seed, sex, key), cut); }
const asUrl = (seed: string, sex: string, key: VoiceKey): string => url(`${hyphen(hashPick(seed, ARCHETYPES).name)}--${sex}`, key);
export const preloadAs = (seed: string, sex: string, keys: readonly VoiceKey[]): void => preloadVoice(keys.map(k => asUrl(seed, sex, k)));
/** the sound for the face a unit shows (a speech bubble's) */
export const speakFace = (m: Who, mood: Mood = 'neutral'): void => speak(m, FACE[mood]);
/** load the units' clips ahead */
export function preloadVoices(ms: readonly Who[]): void {
  preloadVoice(ms.flatMap(m => { const set = m && voiceSetOf(m); return set ? ALL.map(c => url(set, c)) : []; }));
}

/** the face sound once when a bubble shows (again when `dep` changes); `key` null: silent */
export function useSpeakOnShow(m: Who, key: VoiceKey | null, dep: unknown): void {
  useEffect(() => { if (key) speak(m, key); }, [dep]); // eslint-disable-line react-hooks/exhaustive-deps
}
export const faceKey = (mood: Mood = 'neutral'): VoiceKey => FACE[mood];
