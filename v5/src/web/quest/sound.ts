// The quest player's sound hook (D-1116): every stage cue (E-0405 sounds.json names) goes through stageSound. A real player of the picked
// takes (/home/irvan/airaider-assets/sound/picked) plugs in with setStagePlayer; until then the one-shots map onto the GUI's synthesized
// effects (sound.tsx), so the run keeps its sound. Loops (ambience, weather) and footsteps wait for the real player.
import type { SoundCue, SoundName } from '../stage/sound';
import { sfx, type Sfx, type SfxOpts } from '../sound';

export type StagePlayer = (cue: SoundCue) => void;
let player: StagePlayer | null = null;
/** Plug in the player of the picked takes (null: back to the stand-in). */
export function setStagePlayer(p: StagePlayer | null): void { player = p; }

const HIT: [Sfx, SfxOpts] = ['hit', { k: 0.3 }];
const STAND_IN: Partial<Record<SoundName, [Sfx, SfxOpts?]>> = {
  'hit-flesh': HIT, 'hit-metal': HIT, 'hit-wood': HIT, 'hit-stone': HIT, 'hit-jelly': HIT, 'hit-bone': HIT, 'hit-small': undefined,
  crit: ['crit'], miss: ['miss'], 'swing-light': ['swing'], 'swing-heavy': ['swing'],
  kill: ['death'], 'boss-death': ['death'], 'merc-downed': ['death'],
  heal: ['heal'], ward: ['shield'], buff: ['statusGood'], 'debuff-weaken': ['statusBad'], 'debuff-poison': ['statusBad'], 'debuff-stun': ['statusBad'], 'debuff-mark': ['statusBad'],
  pass: ['success'], fail: ['failure'], 'coins-few': ['coins', { n: 3 }], 'coins-pile': ['coins', { n: 8 }],
  'loot-common': ['coin'], 'loot-rare': ['statusGood'], 'loot-epic': ['levelUp'], 'loot-legendary': ['levelUp'], chest: ['coins', { n: 5 }],
};

/** One stage sound: the plugged player's, else the stand-in's one-shot. */
export function stageSound(cue: SoundCue): void {
  if (player) { player(cue); return; }
  if (cue.kind !== 'once') return;
  const s = STAND_IN[cue.name];
  if (s) sfx(s[0], s[1]);
}
