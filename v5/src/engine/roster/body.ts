// D-1211, D-1212, D-1216 (docs/design/unit-redraw.md section 2): the art deal at recruit (body, height, bulge, fur), the Tall and Short
// that follow the height, and the player's edits (name, height, archetype, lore: stored as typed, never an AI call). The tables are
// E-0354's art tables, as data (data/art-deal.json, built by tools/unit-art-data.mjs).

import ART from '../data/art-deal.json';
import { BACKGROUNDS, SIZE_TRAITS, type Race } from '../data/content';
import { chance, pick, seedRng, weighted } from '../rng';
import type { ArtSet, BarkOn, EditField, FlavorField, GameEvent, LookEdits, LookField, LookKey, Merc, PoseKey, Trait, UnitLook } from '../types';
import { err, hash, info } from '../util';
import { ARCHETYPES, TEMPERAMENTS, archetypeName } from './archetypes';

interface ArtTable { body: Record<string, number>; heights: [number, string][]; shortCm: number; tallCm: number; minCm: number; maxCm: number; furry: number; hunks: number }
const TABLES = ART as unknown as Record<string, ArtTable>;

/** D-0327: the art tables' race words (catfolk is "catkin" there). */
export const ART_RACE: Record<Race, string> = { northerner: 'northerner', westerner: 'westerner', easterner: 'easterner', southerner: 'southerner', elf: 'elf', wolfkin: 'wolfkin', catfolk: 'catkin', dragonkin: 'dragonkin', orc: 'orc' };
/** The race and gender's art table (undefined for a race or gender with none). */
export const artTable = (race: string, gender: string): ArtTable | undefined => TABLES[`${ART_RACE[race as Race]}-${gender}`];

/** D-1211's body types by gender (the art tables' words). D-1103 point 1343 (the designer: "also add a chubby body type for men (women already
 *  have thick)"): chubby, the men's soft heavy build; no art table row has it, so it deals at BODY_FLOOR. */
export const BODY_TYPES: Record<string, readonly string[]> = { man: ['hunk', 'bara', 'musclegut', 'bear', 'chubby', 'lean', 'mature', 'slender'], woman: ['curvy', 'slender', 'voluptuous', 'athletic', 'thick'] };
/** D-1103 point 1342 (the designer, on the bodies a table's quota left at 0, e.g. slender orc men: "remove that restriction, allows them to be
 *  dealt just rarer"): every body type of the gender is dealt, one at the table's quota or BODY_FLOOR when the quota has none (1 of about 46). */
export const BODY_FLOOR = 1;
export const bodyWeights = (t: Pick<ArtTable, 'body'>, gender: string): Record<string, number> =>
  Object.fromEntries([...new Set([...(BODY_TYPES[gender] ?? []), ...Object.keys(t.body)])].map(b => [b, t.body[b] || BODY_FLOOR]));
/** D-1216 (D-0838): the bodies that may carry a bulge, besides two hunks a table. */
const BULGE_BODIES = ['bara', 'musclegut', 'bear', 'chubby']; // point 1343: chubby is a heavy man too (character-art rule: a third of the heavy men)
export interface BodyDeal { body: string; heightCm: number; bulge?: boolean; fur?: Merc['fur'] }

/**
 * D-1211, D-1216: a unit's body, height, bulge and fur, on its own hashed stream (no s.rng draw). Body: weighted by the table's quota (a body it
 * has none of at BODY_FLOOR, point 1342);
 * height: one of the rows with that body (any row if none has it); bulge (men): a third of the bara, musclegut, bear and chubby men, and
 * 2 / the hunk count of the hunks; fur: wolfkin and catfolk men furry by the table's share, else ears; dragonkin men scales.
 */
export function dealBody(seed: number, id: string, race: string, gender: string): BodyDeal | null {
  const t = artTable(race, gender);
  if (!t) return null;
  const r = seedRng(hash(`${seed}:${id}:body`));
  const w = bodyWeights(t, gender), body = weighted(r, Object.keys(w), b => w[b]!); // point 1342: a body the quota left out at BODY_FLOOR
  const rows = t.heights.filter(h => h[1] === body);
  const heightCm = pick(r, rows.length ? rows : t.heights)[0];
  const out: BodyDeal = { body, heightCm };
  if (gender !== 'man') return out;
  const p = BULGE_BODIES.includes(body) ? 1 / 3 : body === 'hunk' && t.hunks ? Math.min(1, 2 / t.hunks) : 0;
  if (chance(r, p)) out.bulge = true;
  if (race === 'dragonkin') out.fur = 'scales';
  else if (race === 'wolfkin' || race === 'catfolk') out.fur = chance(r, t.furry) ? 'furry' : 'ears';
  return out;
}

/** D-1212: Tall in the top fifth of the race and gender's table heights, Short in the bottom fifth; null between (or with no table). */
export function sizeTrait(race: string, gender: string, cm: number): 'Tall' | 'Short' | null {
  const t = artTable(race, gender);
  return !t ? null : cm >= t.tallCm ? 'Tall' : cm <= t.shortCm ? 'Short' : null;
}

/** The Body type trait's name: the body word, capitalised ("Hunk"). */
export const bodyTypeName = (body: string): string => body.charAt(0).toUpperCase() + body.slice(1);
const traitOf = (m: Pick<Merc, 'traits'>, kind: string): string => m.traits.find(t => t.kind === kind)?.name ?? '';

/** D-1211, D-1212: deal the unit's body (when its table exists) and set its Body type and Tall or Short traits. */
export function applyBodyDeal(seed: number, m: Merc): void {
  const d = dealBody(seed, m.id, traitOf(m, 'race'), traitOf(m, 'gender'));
  if (!d) return;
  m.body = d.body; m.heightCm = d.heightCm;
  if (d.bulge) m.bulge = true;
  if (d.fur) m.fur = d.fur;
  m.traits.push({ kind: 'build', name: bodyTypeName(d.body) });
  setSize(m);
}
/** Tall or Short from the stored height: the old one off, the new one (if any) on. */
function setSize(m: Merc): void {
  m.traits = m.traits.filter(t => !(t.kind === 'body' && (SIZE_TRAITS as readonly string[]).includes(t.name)));
  const sz = m.heightCm != null ? sizeTrait(traitOf(m, 'race'), traitOf(m, 'gender'), m.heightCm) : null;
  if (sz) m.traits.push({ kind: 'body', name: sz } satisfies Trait);
}

export const NAME_MAX = 24;
export const ABILITY_NAME_MAX = 32;
export const LORE_MAX = 1200; // D-1103 point 1396 (the designer: "double the size of the free text for image generation agin (the image generation instructions)"): was 600 (point 1241: was 300)
/** D-1103 point 1396: the bio's limit, kept at the old 600 when the image generation instructions doubled. */
export const BIO_MAX = 1200; // D-1103 point 1477 (the designer: "is the bio extension done? for example i tried editing just now and still hit by limit?"): a typed bio, doubled; was 600
/** D-1103 point 1083: a written-look line's length (an outfit line with its fixed bulge phrase runs long). */
export const LOOK_MAX = 600;
/** D-1103 point 1397 (the designer: "art splash pose should be doubled too"): the splash pose line's length, twice a look line's. */
export const SPLASH_POSE_MAX = 1200;
/** A written-look (or sprite pose) line's length by its key: the splash pose SPLASH_POSE_MAX, every other LOOK_MAX. */
export const lookMax = (key: string): number => (key === 'pose' || key === 'lookPose' ? SPLASH_POSE_MAX : LOOK_MAX);
/** D-1216: a player edit, stored as typed (no AI call; the persona and the bio are never rewritten). */
/** D-1103 point 1002: the Body types a unit may take, its race and gender's art table's (the dealt ones), as trait names. */
export const bodyTypesFor = (m: Pick<Merc, 'traits'>): string[] => { const g = traitOf(m, 'gender'), t = artTable(traitOf(m, 'race'), g); return t ? Object.keys(bodyWeights(t, g)).map(bodyTypeName) : []; }; // point 1342: every body type of the gender
export const SHOWN_MAX = 40;
/** D-1103 point 1259: a flavor line's length (a speech sample, a greeting, a bark, the persona, the speech tone), and how many lines a
 *  list takes (the speech samples, each bark's): Claude's numbers, room above what the recruit call writes (D-0361's two short remarks). */
export const SAY_MAX = 200;
export const SAY_LINES = 4;
/** D-1103 point 1259: a list field's lines as typed: one a line, or split on " | " (the text UI's one-line form). */
export const sayLines = (v: string): string[] => v.split(/\n|\s*\|\s*/).map(x => x.trim()).filter(Boolean);
const BARK_OF: Partial<Record<FlavorField, BarkOn>> = { barkJob: 'job', barkQuest: 'quest', barkGift: 'gift' };
const BARK_WORD: Record<BarkOn, string> = { job: 'lines when given a job', quest: 'lines when sent on a quest', gift: 'lines when given a relic' };
/** D-1103 point 1388: whether the player wrote this greeting or bark kind (an edit), so no AI reply or disposition change replaces it. */
export const playerLine = (m: Pick<Merc, 'playerLines'>, k: 'greeting' | BarkOn): boolean => !!m.playerLines?.includes(k);
const markPlayerLine = (m: Merc, k: 'greeting' | BarkOn, on: boolean): void => {
  const xs = (m.playerLines ?? []).filter(x => x !== k);
  if (on) xs.push(k);
  if (xs.length) m.playerLines = xs; else delete m.playerLines;
};
/** Point 1388: drop the greeting and lines the AI or nobody wrote (a thrall's disposition changed, a thrall won over), keeping the player's. */
export function dropAiLines(m: Merc): void {
  if (!playerLine(m, 'greeting')) delete m.greeting;
  const b = Object.fromEntries(Object.entries(m.barks ?? {}).filter(([on]) => playerLine(m, on as BarkOn)));
  if (Object.keys(b).length) m.barks = b; else delete m.barks;
}
export function applyEdit(m: Merc, field: EditField, value: string, ev: GameEvent[]): void {
  const v = value.trim();
  switch (field) {
    case 'title': // D-1103 point 914: the avatar's alone
      if (!m.traits.some(t => t.kind === 'avatar')) return err(ev, 'Only your avatar has a title.');
      if (!v || v.length > NAME_MAX) return err(ev, `A title is 1 to ${NAME_MAX} letters.`);
      m.title = v;
      return info(ev, `${m.name} is now called ${v}.`);
    case 'name':
      if (!v || v.length > NAME_MAX) return err(ev, `A name is 1 to ${NAME_MAX} letters.`);
      m.name = v;
      return info(ev, `Renamed to ${v}.`);
    case 'ability': { // D-1103 point 1148 (the designer: "allow renaming abilities"): the fighting ability's shown name, the improvised one's for a non-fighter
      const b = m.battle[0] ?? m.improvised;
      if (!b) return err(ev, `${m.name} has no ability to rename.`);
      if (!v || v.length > ABILITY_NAME_MAX) return err(ev, `An ability name is 1 to ${ABILITY_NAME_MAX} letters.`);
      b.name = v; b.named = true;
      return info(ev, `${m.name}'s ability is now called ${v}.`);
    }
    case 'height': {
      const t = artTable(traitOf(m, 'race'), traitOf(m, 'gender')), n = parseInt(v, 10);
      if (!t || !Number.isFinite(n)) return err(ev, 'Height is a number of cm.');
      m.heightCm = Math.min(t.maxCm, Math.max(t.minCm, n));
      setSize(m);
      return info(ev, `${m.name} is ${m.heightCm} cm tall.`);
    }
    case 'archetype': {
      const words = v.split(',').map(x => x.trim()).filter(Boolean), g = traitOf(m, 'gender');
      const names = words.map(archetypeName);
      if (!words.length || words.length > 2) return err(ev, 'Give one or two archetypes, comma-separated.');
      const bad = words.filter((_, i) => !names[i]);
      if (bad.length) return err(ev, `No such archetype: ${bad.join(', ')}.`);
      // the name this unit goes by (the gendered word where the archetype has one), as the recruit deal names it; the picture keeps the
      // archetype it was picked by (D-1103 point 1202, the designer: "changing their archetype should not change their images. image should be set at start only")
      if (m.archetypes?.[0]) m.artArch ??= m.archetypes[0];
      m.archetypes = [...new Set(names.map(n => { const a = ARCHETYPES.find(x => x.name === n)!; return ((g === 'man' || g === 'woman') && a.words?.[g]) || a.name; }))];
      return info(ev, `${m.name}'s archetype: ${m.archetypes.join(', ')}.`);
    }
    case 'lore':
      if (v) m.lore = v.slice(0, LORE_MAX); else delete m.lore;
      return info(ev, v ? `${m.name}'s image generation instructions saved.` : `${m.name}'s image generation instructions cleared.`); // D-1103 point 1039
    case 'bio': // D-1103 point 1047 (the designer: "allow players to change the background too", the bio line): stored as typed, no AI call; the next redraw's writer reads it
      if (!v) return err(ev, 'A bio needs some words.');
      m.backstory = v.slice(0, BIO_MAX);
      return info(ev, `${m.name}'s bio saved.`);
    case 'disposition': { // D-1103 point 1141 (the designer: "(and editable as usual)"): one of the thrall table's temperaments; the AI's lines and the next redraw read it
      if (!m.thrall && !m.captive) return err(ev, 'Only a thrall or a captive has a disposition.');
      const name = TEMPERAMENTS.find(x => x.toLowerCase() === v.toLowerCase());
      if (!name) return err(ev, `Disposition is one of ${TEMPERAMENTS.join(', ')}.`);
      m.disposition = name;
      return info(ev, `${m.name}'s disposition: ${name}.`);
    }
    case 'lookName': case 'lookBody': case 'lookAnimal': case 'lookTail': case 'lookFace': case 'lookExpression': case 'lookPersonality': case 'lookDetails': case 'lookClothes': case 'lookGear':
    case 'lookColours': case 'lookPose': case 'lookVignette': case 'lookNeutral': case 'lookHappy': case 'lookSerious': case 'lookShocked': { // D-1103 points 1044, 1083: the written look, rewritten; empty: back to the drawn one
      const k = LOOK_KEY[field], e = { ...(m.lookEdits ?? {}) };
      if (v) e[k] = v.slice(0, lookMax(k)); else delete e[k];
      if (Object.keys(e).length) m.lookEdits = e; else delete m.lookEdits;
      return info(ev, v ? `${m.name}'s ${LOOK_WORD[k]} for the art saved: the next splash or sprites redraw draws it.` : `${m.name}'s ${LOOK_WORD[k]} for the art is back to the drawn one.`);
    }
    case 'poseIdle': case 'poseSad': case 'poseLeisure': case 'poseRest': case 'poseSurprised': case 'poseTorn': case 'poseAngry': case 'poseTalk':
    case 'poseCelebrate': case 'poseWorkA': case 'poseWorkB': case 'poseOther': case 'poseWalk': case 'poseWindup': case 'poseAttack': { // D-1103 point 1258: a sprite pose line, rewritten; empty: back to the drawn one
      const e = { ...(m.lookEdits ?? {}) };
      if (v) e[field] = v.slice(0, LOOK_MAX); else delete e[field];
      if (Object.keys(e).length) m.lookEdits = e; else delete m.lookEdits;
      return info(ev, v ? `${m.name}'s ${POSE_WORD[field]} pose saved: the next sprites redraw draws it.` : `${m.name}'s ${POSE_WORD[field]} pose is back to the drawn one.`);
    }
    // D-1103 point 1259 (the designer: "also make everything flavor about merc and thralls editalbe. in particular speech samples"): stored as typed, no AI call
    case 'speechExamples': { // one sample a line; empty: the stock card line
      const xs = sayLines(v);
      if (xs.length > SAY_LINES || xs.some(x => x.length > SAY_MAX)) return err(ev, `Speech samples: at most ${SAY_LINES}, each at most ${SAY_MAX} letters.`);
      if (xs.length) m.speechExamples = xs; else delete m.speechExamples;
      return info(ev, xs.length ? `${m.name}'s speech samples saved.` : `${m.name}'s speech samples cleared.`);
    }
    case 'speech': case 'persona': case 'greeting': {
      if (v.length > SAY_MAX) return err(ev, `At most ${SAY_MAX} letters.`);
      if (field === 'greeting' && m.captive) return err(ev, 'A captive greets no one.'); // D-0613; a thrall's is editable as a merc's (D-1103 point 1388)
      if (v) m[field] = v; else delete m[field];
      if (field === 'greeting') markPlayerLine(m, 'greeting', !!v); // point 1388: the player's line; cleared, back to the stock (a thrall: its pool)
      const word = field === 'speech' ? 'way of speaking' : field;
      return info(ev, v ? `${m.name}'s ${word} saved.` : `${m.name}'s ${word} cleared${field === 'greeting' ? ': the stock greeting' : ''}.`);
    }
    case 'voice': { // the archetype whose voice set it speaks with (D-0785); empty: its first archetype's
      if (m.captive) return err(ev, 'A captive has no voice clips.');
      if (m.thrall) { // D-1103 point 1402 (the designer: "you cant change a thralls voice like you can change a merc voice?"): any disposition's set; it stays through a disposition change
        if (!v) { delete m.thrallVoice; return info(ev, `${m.name} speaks in its disposition's voice.`); }
        const d = TEMPERAMENTS.find(x => x.toLowerCase() === v.toLowerCase());
        if (!d) return err(ev, `A thrall's voice is one of ${TEMPERAMENTS.join(', ')}.`);
        m.thrallVoice = d;
        return info(ev, `${m.name} speaks in the ${d} voice.`);
      }
      if (!v) { delete m.voice; return info(ev, `${m.name} speaks in its first archetype's voice.`); }
      const name = archetypeName(v);
      if (!name) return err(ev, `No such archetype: ${v}.`);
      m.voice = name;
      return info(ev, `${m.name} speaks in the ${name} voice.`);
    }
    case 'barkJob': case 'barkQuest': case 'barkGift': { // one line each; empty: the stock lines
      if (m.captive) return err(ev, 'A captive has no such lines.'); // D-0613; a thrall's are editable as a merc's (D-1103 point 1388)
      const on = BARK_OF[field]!, xs = sayLines(v);
      if (xs.length > SAY_LINES || xs.some(x => x.length > SAY_MAX)) return err(ev, `At most ${SAY_LINES} lines, each at most ${SAY_MAX} letters.`);
      const b = { ...(m.barks ?? {}) };
      if (xs.length) b[on] = xs; else delete b[on];
      if (Object.keys(b).length) m.barks = b; else delete m.barks;
      markPlayerLine(m, on, xs.length > 0); // point 1388
      return info(ev, xs.length ? `${m.name}'s ${BARK_WORD[on]} saved.` : `${m.name}'s ${BARK_WORD[on]} are the stock ones again.`);
    }
    case 'body': { // D-1103 point 1002: one of the race and gender's body types; the next redraw draws it
      const list = bodyTypesFor(m), name = list.find(b => b.toLowerCase() === v.toLowerCase());
      if (!name) return err(ev, list.length ? `Body type is one of ${list.join(', ')}.` : 'This unit has no body types to pick from.');
      m.body = name.toLowerCase();
      m.traits = [...m.traits.filter(t => t.kind !== 'build'), { kind: 'build', name }];
      return info(ev, `${m.name}'s body type: ${name}.`);
    }
    case 'background': { // D-1103 point 1002: another of the backgrounds (it skewed the skill deal at recruit; nothing is re-dealt); its old shown-as goes
      const name = Object.keys(BACKGROUNDS).find(b => b.toLowerCase() === v.toLowerCase()), t = m.traits.find(x => x.kind === 'background');
      if (!name) return err(ev, `Background is one of ${Object.keys(BACKGROUNDS).join(', ')}.`);
      if (t) { t.name = name; delete t.skin; } else m.traits.push({ kind: 'background', name });
      return info(ev, `${m.name}'s background: ${name}.`);
    }
    case 'backgroundShown': case 'styleShown': { // D-1103 point 1002: what the trait is shown as (the AI's reskin, D-0298, D-0584); empty: its own name
      const kind = field === 'styleShown' ? 'style' : 'background', t = m.traits.find(x => x.kind === kind);
      if (!t) return err(ev, `${m.name} has no ${kind}.`);
      if (v.length > SHOWN_MAX) return err(ev, `Shown as is at most ${SHOWN_MAX} letters.`);
      if (v && v.toLowerCase() !== t.name.toLowerCase()) t.skin = v; else delete t.skin;
      return info(ev, `${m.name}'s ${t.name} is shown as ${t.skin ?? t.name}.`);
    }
    default: return err(ev, 'No such field.');
  }
}

/** D-1103 point 1083: each look field's key in Merc.lookEdits, and how an event names it. */
const LOOK_KEY: Record<LookField, LookKey> = { lookName: 'name', lookBody: 'body', lookAnimal: 'animal', lookTail: 'tail', lookFace: 'face', lookExpression: 'expression', lookPersonality: 'personality', lookDetails: 'details',
  lookClothes: 'clothes', lookGear: 'gear', lookColours: 'colours', lookPose: 'pose', lookVignette: 'vignette', lookNeutral: 'neutral', lookHappy: 'happy', lookSerious: 'serious', lookShocked: 'shocked' };
const LOOK_WORD: Record<LookKey, string> = { name: 'concept', body: 'body', animal: 'animal', tail: 'tail', face: 'face', expression: 'expression', personality: 'personality', details: 'details',
  clothes: 'clothes', gear: 'gear', colours: 'colours', pose: 'splash pose', vignette: 'splash scene', neutral: 'calm face', happy: 'happy face', serious: 'serious face', shocked: 'shocked face' };
/** D-1103 point 1258: each sprite pose line as an event names it. */
const POSE_WORD: Record<PoseKey, string> = { poseIdle: 'idle', poseSad: 'sad', poseLeisure: 'leisure', poseRest: 'rest', poseSurprised: 'surprised', poseTorn: 'torn clothes', poseAngry: 'angry', poseTalk: 'talk',
  poseCelebrate: 'celebrate', poseWorkA: 'work A', poseWorkB: 'work B', poseOther: 'work silhouette', poseWalk: 'walk', poseWindup: 'wind-up', poseAttack: 'attack' };
/** D-1103 point 1083: a Look only write lands as the unit's look edits, every line (the art and the kept look stay); Splash draws from them.
 *  Point 1258: a Pose only write is the pose lines (Redraw sprites only draws them). A write replaces its own kind's lines; the other
 *  kind's edits stay. */
export function applyLookWritten(m: Merc | undefined, edits: LookEdits, ev: GameEvent[]): void {
  if (!m) return info(ev, 'The unit is gone; its new look is not kept.');
  const poses = (Object.keys(POSE_WORD) as PoseKey[]).some(k => typeof edits[k] === 'string' && edits[k]!.trim());
  const mine = (poses ? Object.keys(POSE_WORD) : Object.keys(LOOK_WORD)) as (LookKey | PoseKey)[], e: LookEdits = {};
  for (const k of mine) { const v = edits[k]; if (typeof v === 'string' && v.trim()) e[k] = v.trim().slice(0, lookMax(k)); }
  if (!Object.keys(e).length) return err(ev, 'The new look came back empty.');
  const kept = Object.fromEntries(Object.entries(m.lookEdits ?? {}).filter(([k]) => !(mine as string[]).includes(k)));
  m.lookEdits = { ...kept, ...e };
  info(ev, poses ? `${m.name}'s new poses are written: edit any, then redraw the sprites only to draw them.` : `${m.name}'s new look is written: edit any line, then redraw the splash to draw it.`);
}

/** D-1215: a finished regenerate waits beside the old art; the player keeps one (Claude's proposal, unit-redraw.md section 3). */
export function applyArtDrawn(m: Merc | undefined, look: UnitLook, art: ArtSet, ev: GameEvent[]): void {
  if (!m) return info(ev, 'The unit is gone; its new art is not kept.');
  m.artNew = { look, art };
  info(ev, `${m.name}'s new art is ready: keep the new or the old.`);
}
export function applyArtKeep(m: Merc | undefined, keep: 'new' | 'old', ev: GameEvent[]): void {
  if (!m?.artNew) return err(ev, 'No new art waits.');
  if (keep === 'new') { m.look = m.artNew.look; m.artSet = m.artNew.art; delete m.lookEdits; } // D-1103 point 1044: the kept look holds the edits now (or a new writer's lines)
  delete m.artNew;
  info(ev, keep === 'new' ? `${m.name} keeps the new art.` : `${m.name} keeps the old art.`);
}
