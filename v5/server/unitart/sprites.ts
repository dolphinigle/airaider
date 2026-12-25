// D-1103 point 2455 (E-0665): the redraw's sprite lines, written as v6's were (E-0646 table.py), so a unit the designer likes in play can join
// the v6 table. Two calls: the ideas (concept.md with dealt ideas), then the lines the painter draws from (art.md). The briefs and the
// idea pools are read from E-0646 itself, so the game and the table share one text. The sheet's prompt is src/unitart/prompts.ts sheetPrompt.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isBattleSkill } from '../../src/engine/data/content';
import { seedRng, shuffle } from '../../src/engine/rng';
import type { ArtSpec, SpriteArt } from '../../src/unitart/build';
import type { ArtInput } from '../../src/unitart/input';
import { GRIP, noBulge } from '../../src/unitart/prompts';
import { workPlaces, type WriteCall } from '../../src/unitart/write';

const SRC = resolve(dirname(fileURLToPath(import.meta.url)), '../../../experiments/E-0646-v6-sprite-concepts-and-art-lines-for-the-whole-unit-table');
const read = (f: string): string => readFileSync(resolve(SRC, f), 'utf8');
const pool = <T>(k: string): T => JSON.parse(read(`pool/${k}.json`)) as T;

export const CONCEPT = ['idle', 'sad', 'leisure', 'rest', 'talk', 'angry', 'surprised', 'celebrate', 'work', 'walk', 'blow'] as const;
export const ART = ['who', 'idle', 'sad', 'leisure', 'rest', 'talk', 'angry', 'surprised', 'torn', 'celebrate', 'a', 'b', 'other', 'windup', 'attack', 'carry', 'swing', 'grip'] as const satisfies readonly (keyof SpriteArt)[];
const LINES = ['idle', 'sad', 'leisure', 'rest', 'talk', 'angry', 'surprised', 'celebrate', 'a', 'b', 'windup', 'attack'];
const HEAD = 'You pose finished characters of airaider, a turn-based medieval-fantasy mercenary-company management game (a medieval-to-musket world). Each character is fixed: the row says who they are, the splash how they look and what they wear and carry. Each gets a sheet of small game sprites, turned to the right.\n\n';
/** A fighter works in its skill's building (D-1103 point 2183). */
const PLACE: Record<string, [merc: string, thrall: string]> = { Magic: ['mage', 'mage'], Spirit: ['priest', 'priest'], Melee: ['punisher', 'gladiator'], Ranged: ['overseer', 'marksman'] };
const BUILD: Record<string, [name: string, does: string]> = {
  mage: ['Mage at the Mage Tower', 'makes magic goods: charged crystals, potions, enchanted things'], priest: ['Priest at the Shrine', 'carves and blesses wooden charms and tends the shrine'],
  punisher: ['Punisher at the Pillory Hall', 'keeps the thralls locked in the pillories meek, sternly, never bloodily'], overseer: ['Overseer at the Watchtower', 'watches over the thralls at work from the top of a stone tower'],
  gladiator: ['Gladiator at the Colosseum', 'fights for the crowd; the foe, when there is one, is somebody else at the work'], marksman: ['Marksman at the Tournament Grounds', 'shoots and throws for the gentry'],
};
/** The battle skill the art shows, '' for a worker (the main skill's, point 1019). */
const fights = (m: ArtInput): string => { const k = m.thrall ? m.job : m.main ?? m.battle[0] ?? ''; return isBattleSkill(k) ? k : ''; };
const trade = (m: ArtInput): string => { const k = fights(m); return k ? PLACE[k]![m.thrall ? 1 : 0] : m.job.toLowerCase(); };
function blows(m: ArtInput): string[] {
  const k = fights(m), s = m.styles[0] ?? '', odd = 'Claws, fists and odd things';
  return k === 'Magic' ? ['Magic'] : k === 'Spirit' ? ['Magic', odd] : k === 'Ranged' ? ['Shots and throws'] : k !== 'Melee' || /^(Unarmed|Natural weapons|Beast form|Unorthodox)$/.test(s) ? [odd] : s === 'Polearm' ? ['Long weapons'] : ['Blades, axes and hammers'];
}
function ideas(m: ArtInput, seed: number): string {
  const r = seedRng(seed), some = <T>(xs: T[], n: number): T[] => shuffle(r, [...xs]).slice(0, n), t = trade(m), b = BUILD[t], fam = blows(m);
  const B = pool<Record<string, { windup: string; attack: string }[]>>('blows'), W = pool<Record<string, { a: string; b: string }[]>>('work');
  return CONCEPT.slice(0, 8).map(k => `\n\n${k.toUpperCase()}:\n` + some(pool<{ idea: string }[]>(k), 8).map(x => `- ${x.idea}`).join('\n')).join('')
    + `\n\nWORK, start / finish:\n${b ? `${b[0]}: ${b[1]}.` : `${t}:`}` + some(W[t] ?? [], 7).map(x => `\n- ${x.a} / ${x.b}`).join('')
    + '\n\nBLOW:\n' + fam.flatMap(f => some(B[f] ?? [], Math.floor(14 / fam.length))).map(x => `- ${x.windup} / ${x.attack}`).join('\n');
}
function row(m: ArtInput, sp: ArtSpec, extra: object = {}): string {
  const k = fights(m), where = workPlaces(m.job, !!m.thrall)[0], res = sp._restraints ?? '', out = noBulge(sp.clothes);
  return JSON.stringify({ kind: m.thrall ? 'thrall' : 'merc', name: sp.name, twist: (sp._sheet?.look_family ?? '').split(/:(.*)/s)[1]?.trim() || sp.personality, personality: sp.personality.split(';')[0], expression: sp.expression, body: sp.body,
    job: k ? (m.thrall ? `${k} (top skill of a combat thrall: a gladiator)` : `${m.styles[0] ?? k} (${k} fighting style)`) : `${m.job} (${m.thrall ? 'top skill of a thrall' : 'work skill'})`,
    work: BUILD[trade(m)]?.[0] ?? (where ? `${m.job}: works in the ${where}` : m.job),
    splash: { pose: sp.poses.splash, faces: Object.values(sp.faces), look: [sp.face, sp.details].filter(Boolean).join(', '), out: res && out.endsWith(res) ? out.slice(0, -res.length).replace(/[,;\s]+$/, '') : out, restraints: res, kit: sp.gear },
    ...(m.lore ? { playerAsks: m.lore } : {}), ...extra });
}
function call(m: ArtInput, system: string, line: string, keys: readonly string[]): WriteCall {
  const T = { type: 'string' }, of: Record<string, unknown> = { swing: { type: 'string', enum: ['left', 'right', 'both', 'none'] }, grip: { type: 'string', enum: Object.keys(GRIP) } };
  return { system: HEAD + system + (m.lore ? '\n\n"playerAsks" is the player\'s own wish for this character\'s pictures: follow it. Whatever it asks, genitals stay covered and no one is shown in a sex act.' : ''),
    user: `${line}\n\nReply with one JSON object: {${keys.map(k => `"${k}"`).join(', ')}}.`,
    schema: { type: 'object', properties: Object.fromEntries(keys.map(k => [k, of[k] ?? T])), required: [...keys] } };
}
export const conceptCall = (m: ArtInput, sp: ArtSpec, seed: number): WriteCall => call(m, read('concept.md') + ideas(m, seed), row(m, sp), CONCEPT);
export const artCall = (m: ArtInput, sp: ArtSpec, concept: Record<string, string>): WriteCall => call(m, read('art.md'), row(m, sp, { ideas: concept }), ART);

const YOUNG = /\b(child(ren)?|kids?|bab(y|ies)|toddlers?|orphans?|boys?|girls?|schoolboys?|urchins?|infants?)\b(?! ?(goat|lamb))/i, BAD = /crotch|bulge|genital|nipple|naked/i;
/** table.py check: `hard` faults are never drawn, a line too short or long is asked again once. */
export function faults(x: Record<string, string>, keys: readonly string[]): { hard: string[]; soft: string[] } {
  const n = (s = '') => s.split(/\s+/).filter(Boolean).length, art = keys.includes('who'), lines = art ? LINES : keys;
  return { hard: [...keys.filter(k => k !== 'other' && !x[k]?.trim()), ...keys.filter(k => BAD.test(x[k] ?? '')), ...(YOUNG.test((art ? x.other : x.work) ?? '') ? ['adults only'] : []),
    ...(art && !/^(left|right|both|none)$/.test(x.swing ?? '') ? ['swing'] : []), ...(art && !GRIP[x.grip ?? ''] ? ['grip'] : [])],
  soft: lines.filter(k => { const w = n(x[k]); return art ? w < 5 || w > 20 : w < 2 || w > (k === 'walk' ? 14 : 11); }) };
}
/** The written fields as plain text. */
export const fieldsOf = (a: Record<string, unknown>, keys: readonly string[]): Record<string, string> => Object.fromEntries(keys.map(k => [k, typeof a[k] === 'string' ? (a[k] as string).trim() : '']));
/** Whether a look carries every line the sheet reads (an older look, or a shared one, has none). */
export const hasSprites = (sp: Partial<ArtSpec>): boolean => ART.every(k => k === 'other' || !!sp.sprites?.art[k]?.trim());
