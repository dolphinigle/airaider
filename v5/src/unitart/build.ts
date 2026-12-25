// D-1209, D-0837 (docs/design/unit-redraw.md section 4 step 2): the writer's answer turned into the stored look and the E-0206 spec,
// a port of E-0429 write.py build(): each field a suggestion's number or the AI's own text, the bulge phrase after the lower garment,
// then tidy.mjs's rules on every field. No beast form: transform and _beast are not built (a Beast form merc gets the ordinary spec).

import type { UnitLook } from '../engine/types';
import type { Deal } from './deal';
import type { ArtInput } from './input';
import { artRace } from './input';
import { soundNote, type SoundNote } from './sound';
import { lowerFirst, tidy } from './tidy';
import { BODY_LOOK, elfEars } from './prompts';
import { MOODS } from './write';

export type Mood = (typeof MOODS)[number];
export type PoseAB = { pose: string; a: string; b: string };
/** The v6 sprite sheet's lines (E-0646 art.md; D-1103 point 2455): twelve pictures, the torn clothes, a silhouette at work, the walk, the grip. */
export type SpriteArt = Record<'who' | 'idle' | 'sad' | 'leisure' | 'rest' | 'talk' | 'angry' | 'surprised' | 'torn' | 'celebrate' | 'a' | 'b' | 'other' | 'windup' | 'attack' | 'carry' | 'swing' | 'grip', string>;
/** E-0206 SPEC_FIELDS (prompt-final.mjs), with the writer-only _sheet and _kit (never sent to the model). */
export type ArtSpec = {
  _sheet: { body: string; bulge: 'large' | 'none'; body_hair: 'no' | 'light' | 'standard'; look_family: string };
  name: string; race: string; gender: string; skill: string; furry: boolean | 'scales';
  body: string; face: string; details: string; clothes: string; gear: string; colors: [string, string][];
  thrall?: true; // D-1103 point 1519: its colours are the rags' only (the body keeps its own)
  persona: string; personality: string; expression: string; height_cm: number; posture?: 'kneeling' | 'crouching' | 'sitting';
  vignette?: string; // Authored splash setting, independently editable from the pose.
  _offlineSplashDelivery?: 'opaque-panel-v1';
  faces: Partial<Record<Mood, string>>;
  animal?: string; tail?: string; // a furry or scaled man's own animal ("white tiger", "crocodile"), a dragonkin's own tail
  sprites?: { concept?: Record<string, string>; art: Partial<SpriteArt> }; // the game's sheet draws these; the poses below but the splash are the offline v5 sets'
  poses: {
    splash: string; idle: string; walk?: string; windup?: string; // walk: D-1103 point 1371, the player's own walk (none: the stock step and passing)
    attack: string; hurt: string; victory: string; serious: string; leisure: string;
    rest: PoseAB; work: PoseAB & { trade: string };
  };
  _kit: string[];
  _cover?: 'clothes' | 'armour'; // D-1103 points 1988, 2034: what closes over the chest and belly (none: shown); the splash says the build under it
  _restraints?: string;          // a thrall's: the end of its clothes line, which the splash prompt says on its own
  _lean?: true;                  // written since point 2034: the outfit names its own colours, so the splash prompt says no colour line of its own
  _own?: ('clothes' | 'colours' | 'personality')[]; // the lines the player wrote: clothes stand as typed, the other two the splash prompt says only then
  _sound?: SoundNote; // D-1103 point 1990: what its fight sounds like, for the sprites drawn from it
};
export type Source = number | 'own' | 'missing';

const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const isDigits = (v: unknown): v is string => typeof v === 'string' && /^\d+$/.test(v.trim());

/** write.py pick: an idea number in range is that idea; other text is the AI's own; nothing is the first idea ('missing'). */
export function pick<T>(v: unknown, opts: readonly T[]): [T | string, Source] {
  if (isNum(v) || isDigits(v)) {
    const i = Math.trunc(Number(v));
    if (i >= 1 && i <= opts.length) return [opts[i - 1]!, i];
  }
  if (str(v)) return [str(v), 'own'];
  return [opts[0]!, 'missing'];
}

/** A text field, without the quotes a cheap writer sometimes leaves round the whole of it. */
const str = (v: unknown): string => (typeof v === 'string' ? v.trim().replace(/^"([^"]*)"$/, '$1').trim() : '');
const obj = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' && !Array.isArray(v) ? v as Record<string, unknown> : typeof v === 'string' ? { line: v } : {});

export function build(m: ArtInput, d: Deal, a: Record<string, unknown>): { look: UnitLook; spec: ArtSpec; sources: Record<string, Source | string> } {
  const s = d.suggest, sources: Record<string, Source | string> = {};
  const [lv, lsrc] = pick(a.look, s.look);
  const look = typeof lv === 'string' ? lv : `${lv.family}: ${lv.twist}`;
  const [cv, csrc] = pick(a.clothes, s.clothes.map(x => x.line));
  const [gv, gsrc] = pick(a.gear, s.gear.map(x => x.line));
  sources.look = lsrc; sources.clothes = csrc; sources.gear = gsrc;
  const colours: UnitLook['look']['colours'] = [];
  for (const c of (Array.isArray(a.colours) ? a.colours : []).slice(0, 3)) {
    const [v, src] = pick(c, s.colours);
    if (typeof v !== 'string') colours.push({ name: v.name, hex: v.hex, source: src });
    else {
      const hx = /#[0-9a-fA-F]{6}/.exec(v)?.[0];
      colours.push({ name: (hx ? v.replace(hx, '') : v).replace(/^own:\s*/, '').trim().replace(/^[ ,;:]+|[ ,;:]+$/g, ''), hex: hx?.toLowerCase() ?? '', source: 'own' });
    }
  }
  const twist = look.split(/:(.*)/s)[1]?.trim() ?? look.trim();
  // point 2034: a thrall's restraints are written on their own and close the clothes line, so the sprites wear them too
  const res = m.thrall && d.restraint !== 'none' ? str(a.restraints).replace(/[.;\s]+$/, '').replace(/^none$/i, '').replace(/^[A-Z](?=[a-z ])/, c => c.toLowerCase()) : '';
  const after = (v: string) => lowerFirst(v.replace(/^(?:he|she) (?:wears|has|carries|holds) /i, '').replace(/ ?\(?#[0-9a-f]{6}\)?/gi, '')); // read after "He wears", "He has"
  const worn = after(cv as string);
  const clothes = res ? `${worn.replace(/[.;,\s]+$/, '')}, ${res}` : worn; // D-1103 point 1093: a player's generated look carries no bulge phrase (the table's art keeps its own)
  // the splash's kind (points 1966, 1983): only a big movement opens as an action shot
  const splash = str(a.splash).replace(/^dynamic action shot[:,]?\s*/i, '').replace(/^(?:He|She)\b/, x => x.toLowerCase());
  const poses = { splash: a.kind === 'movement' && splash ? `Dynamic action shot: ${splash}` : splash };
  // the build: E-0564's words for the dealt body type, then the writer's colour of the skin, fur or scales on it
  const build = BODY_LOOK[m.gender === 'woman' ? 'woman' : 'man'][m.body], tone0 = str(a.skin).replace(/[.;\s]+$/, ''), tone = tone0 && !m.fur && !/\bskin\b/i.test(tone0) ? `${tone0} skin` : tone0, ears = artRace(m.race) === 'elf' ? elfEars : (x: string) => x;
  const cover = (['armour', 'clothes'] as const).find(x => str(a.cover).toLowerCase().startsWith(x));
  const F = obj(a.faces), faces: Partial<Record<Mood, string>> = {};
  for (const mood of MOODS) {
    const f = str(obj(F[mood]).line);
    if (f) faces[mood] = f;
  }
  const posture = a.posture === 'kneeling' || a.posture === 'crouching' || a.posture === 'sitting' ? a.posture : undefined;
  const carried = (Array.isArray(a.carried) ? a.carried : []).filter((k): k is string => typeof k === 'string' && !!k.trim()).slice(0, 1);
  const spec = tidy<ArtSpec>({
    _sheet: { body: m.body, bulge: 'none', body_hair: 'no', look_family: look },
    name: str(a.name), race: artRace(m.race), gender: m.gender, skill: (m.battle.length ? m.styles[0] : undefined) ?? m.job,
    furry: m.fur === 'furry' ? true : m.fur === 'scales' ? 'scales' : false,
    body: build && !str(a.body) ? build + (tone ? `, ${tone}` : '') : str(a.body), face: ears(str(a.face)), details: ears(str(a.details)), clothes, gear: after(gv as string),
    colors: colours.map(c => [c.name, c.hex] as [string, string]), ...(m.thrall ? { thrall: true as const } : {}), persona: m.persona,
    personality: m.personality.map(t => t.toLowerCase()).join(', ') + '; ' + twist, expression: str(a.expression).split(/,\s*/).filter(x => !/\bviewer\b/i.test(x)).join(', '),
    height_cm: m.heightCm, ...(posture ? { posture } : {}), ...(str(a.vignette) ? { vignette: str(a.vignette) } : {}),
    ...(m.fur === 'furry' || m.fur === 'scales' ? { animal: str(a.animal).replace(/^(?:an? )?(?:furry |anthro )*/i, '').toLowerCase() || undefined } : {}), ...(m.race === 'dragonkin' && str(a.tail) ? { tail: after(str(a.tail)).replace(/[.;\s]+$/, '') } : {}),
    faces, poses: poses as ArtSpec['poses'], _kit: carried, ...(cover ? { _cover: cover } : {}), ...(res ? { _restraints: res } : {}), _lean: true,
  });
  const sound = soundNote(a, spec); if (sound) spec._sound = sound;
  const lookOut: UnitLook = {
    seed: typeof d.seed === 'number' ? d.seed : 0,
    look: { look, clothes, gear: gv as string, colours },
    ...(carried[0] ? { carried: carried[0] } : {}),
    sources, spec,
  };
  return { look: lookOut, spec, sources };
}
