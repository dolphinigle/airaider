// D-1215 (docs/design/unit-art.md sections 4-6): one in-game unit art regenerate, end to end, Node only (the proxy server and the CLI).
//   1 the suggestion deal, 2 the look write (gpt-6-luna medium, JSON mode; build, then the spec check's fallbacks), 3 the splash and faces
//   (images/generations), 4 the sprite sheet (images/edits on t-v76-mag.png with the splash, opaque on magenta, keyed by cut.py), 5-10 cut.py (the cut, code checks, the Haiku
//   height read, the frames on the game canvas, one Haiku check read per image, tools/fx-read.py), 11 saving.
// Single-shot: no re-rolls, no retries (an invalid look answer or a failed image call ends the run with a plain error; nothing is kept).
// Each run writes a new folder <dir>/<mercId>-<base36 time>/ (served as img/gen/<run>/): the 19 webps, u.fx.json, the raw splash.png and
// sheet.png, prompts.txt, answer.json, look.json, report.json and run.json (each call's model, tokens and cost). Nothing goes to saves/.
// One regenerate at a time per server (a queue). The jobs (for the /ai/art routes) live in memory for an hour.
// D-1103 point 915: the redraw comes in parts (point 1242: no part draws the sprites with the splash; a first draw is 'look'):
//   'look'    the look write and the splash with faces; the merc's current sprite files are copied into the new run folder, so the new
//             set is whole (its sprites still show the poses they were drawn with until 'sprites' runs). Point 1242: a unit with no sprites
//             to copy (no own sheet, no v3 shared set) gets a splash-only set (ArtSet.splashOnly): it shows the shared sprites until 'sprites'
//   'lookonly' D-1103 point 1083: the look write alone, no image (about $0.002): its whole look comes back as the unit's look edits
//             (edits.ts lookText), the art stays; 'splash' then draws from them
//   'sprites' the pose write on the merc's current look (write.ts renderPoses), then the sheet drawn from its current splash.png and cut;
//             the current splash and faces are copied in. Point 923: a merc still on the shared set art (no art of its own) runs it too,
//             on the set's own spec (E-0354's tables) and a reference composed from the set's cut splash and faces (unitart/setref.py)
//   'poseonly' D-1103 point 1258: the pose write alone, no image (about $0.002): its pose lines come back as the unit's look edits
//             (edits.ts poseText), the art stays; 'sheet' then draws from them
//   'sheet'   point 1258: no writer: the sprite sheet from the current splash and the kept poses with the player's edits (as 'splash' is
//             to the look); the splash and faces stay
// Every call (the writer, each image, cut.py's Haiku reads) also goes to the AI log as an AiCallRecord (o.log: the proxy and the CLI
// pass logToFile; kinds art-look, art-poses, art-splash, art-sheet, art-read, art-check, art-fx).

import { spawn as nodeSpawn, spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { ArtSet, LookEdits, UnitLook } from '../src/engine/types';
import type { AiCallRecord } from '../src/ai/types';
import { callClaude } from '../src/ai/claude';
import { callGrokCli } from '../src/ai/grokcli';
import { callCodex } from '../src/ai/codex';
import { PROVIDERS } from '../src/ai/providers';
import { callXai } from '../src/ai/xai';
import { DEFAULT_ART_WRITER, type ArtWriter } from '../src/ai/imagegen';
import { DEFAULT_IMAGE_GEN, callOpenaiJson, editImage, generateImage, grokEdit, grokGenerate, imageGenModel, type Fetch, type ImageGen } from '../src/ai/images';
import { limiter } from '../src/ai/claude';
import { build, buildPoses, type ArtSpec } from '../src/unitart/build';
import { checkSpec } from '../src/unitart/check';
import { dealSuggestions } from '../src/unitart/deal';
import type { ArtInput } from '../src/unitart/input';
import type { InstalledLook } from '../src/unitart/shared';
import { noBulge, SHEET_SIZE, SHEET_TEMPLATE, SPLASH_SIZE, sheetPrompt, splashPrompt } from '../src/unitart/prompts';
import { applyLookEdits, lookText, poseText } from '../src/unitart/edits';
import { BULGE, renderPoses, renderWrite, WRITE_CALL } from '../src/unitart/write';

const HERE = dirname(fileURLToPath(import.meta.url));
export const CUT_PY = resolve(HERE, 'unitart/cut.py');
export const TEMPLATE = resolve(HERE, 'unitart', SHEET_TEMPLATE);
/** Point 923: the shared set's specs, one file a race and gender. E-0354's tables hold every race the game shows: E-0213's rows, its 48
 *  bulge redraws and the four human races, each as its art was drawn (the shared pictures in public/img/units were cut from them). */
export const SET_SPECS = resolve(HERE, '../../experiments/E-0354-unit-art-table-v4-the-four-human-races-replace-the-human-row/specs');
const SET_REF_PY = resolve(HERE, 'unitart/setref.py'), UNITS = resolve(HERE, '../public/img/units');
/** A shared set's base as the GUI names it (web/look.ts artBase): img/units/<race>-<gender>/<key>. */
export const SET_BASE = /^img\/units\/(shared\/)?([a-z]+-(?:man|woman))\/([a-z0-9-]+)$/;
/** Where the run folders go: $UNIT_ART_DIR, else v5/public/img/gen (gitignored; a link to the assets folder on the designer's machine). */
export const artDir = (): string => process.env.UNIT_ART_DIR ?? resolve(HERE, '../public/img/gen');
/** D-1103 point 915: the redraw's parts (each button's); point 1242: the whole ('full', splash and sheet at once) is gone. */
export type RegenPart = 'look' | 'lookonly' | 'sprites' | 'splash' | 'poseonly' | 'sheet'; // 'splash': D-1103 point 1044, the splash and faces from the kept written look (the player's edits on it), no writer; the sprites stay; 'lookonly': point 1083, the writer alone; 'poseonly', 'sheet': point 1258, the same two for the poses
const CUT_ALL = ['Cutting', 'Checking', 'Reading height', 'Scaling the frames', 'Reading effects']; // D-1103 point 1567: no image check
/** Each part's step labels, in order (cut.py's are relayed from its STEP lines). */
export const STEP_LABELS: Record<RegenPart, string[]> = {
  look: ['Choosing ideas', 'Writing the look', 'Drawing splash and faces', 'Cutting', 'Checking', 'Keeping the sprites', 'Saving'],
  lookonly: ['Choosing ideas', 'Writing the look', 'Saving'],
  sprites: ['Choosing ideas', 'Writing the poses', 'Drawing the sprite sheet', ...CUT_ALL, 'Saving'],
  splash: ['Choosing ideas', 'Reading the look', 'Drawing splash and faces', 'Cutting', 'Checking', 'Keeping the sprites', 'Saving'],
  poseonly: ['Choosing ideas', 'Writing the poses', 'Saving'],
  sheet: ['Choosing ideas', 'Reading the poses', 'Drawing the sprite sheet', ...CUT_ALL, 'Saving'],
};
const FRAMES = ['idle', 'idle-b', 'leisure', 'rest', 'rest-b', 'serious', 'hurt', 'celebrate', 'work', 'work-b', 'walk', 'walk-b', 'windup', 'attack'];
/** The files a run's sheet gave (the 'look' part copies them from the current set) and its splash gave (the 'sprites' part copies them). */
export const SHEET_FILES = [...FRAMES.map(n => `u-${n}.webp`), 'u.fx.json', 'u-overlay.jpg', 'idle-ruler.jpg', 'sheet.png'];
export const SPLASH_FILES = ['splash.png', 'u-splash.webp', ...['face', 'face-happy', 'face-serious', 'face-shocked'].map(n => `u-${n}.webp`)];
/** A check flag about the splash or the faces (cut.py words each flag about one part). */
export const isSplashFlag = (f: string): boolean => /^(The splash|Some faces|Image check \(splash\)|Nothing drawn for the splash|A cyan line runs along an outer edge of the splash)/.test(f);

export interface RegenOpts {
  key: string;
  dir?: string;                                  // the run folders' parent (default artDir())
  onStep?: (n: number, of: number, label: string) => void;
  fetch?: Fetch;                                 // tests stub it: no OpenAI call in a unit test
  spawn?: typeof nodeSpawn;
  seed?: number;                                 // the suggestion deal's seed (default: a fresh random one)
  cutFlags?: string[];                           // extra cut.py flags (tests: --no-fx, --no-ai)
  env?: NodeJS.ProcessEnv;                       // cut.py's environment (tests: UNITART_READ)
  part?: RegenPart;                              // default 'look' (point 1242: a first draw is the look and splash only)
  current?: { art: ArtSet; look?: UnitLook };    // the merc's kept art and look (the parts keep one half of it)
  set?: string;                                  // with no current art, the shared set the merc shows (SET_BASE): 'sprites' poses its look (point 923), 'look' keeps its sprites (point 927)
  log?: (r: AiCallRecord) => void;               // the AI log (the proxy and the CLI: logToFile)
  gen?: ImageGen;                                // D-1103 point 1559: the image AI (default GPT medium)
  xaiKey?: string;                               // its key when the image AI is Grok (or the writer)
  writer?: ArtWriter;                            // D-1103 point 1560: the look and pose writer (default Luna)
}
interface Call { step: string; model: string; tokensIn: number; tokensOut: number; usd: number; seconds: number }

const mask = (s: string): string => s.replace(/sk-[A-Za-z0-9_-]{6,}/g, 'sk-…');
const save = (dir: string, name: string, v: unknown): void => writeFileSync(join(dir, name), typeof v === 'string' ? v : JSON.stringify(v, null, 1));

/** The python3 with numpy and PIL the cut needs (checked once). */
let pyOk: boolean | undefined;
export function pythonFound(): boolean {
  if (pyOk === undefined) {
    try { pyOk = spawnSync('python3', ['-c', 'import numpy, PIL'], { timeout: 20_000 }).status === 0; } catch { pyOk = false; }
  }
  return pyOk;
}

/** cut.py as a child process: its "STEP n label" lines relayed as steps 5-10; resolves with report.json. */
function runCut(run: string, input: ArtInput, o: RegenOpts, step: (label: string) => void, part: 'all' | 'splash' | 'sheet'): Promise<Record<string, any>> {
  const hint = input.weapon ? `fights with ${input.weapon}` : '';
  const args = [CUT_PY, run, String(input.heightCm), ...(hint ? ['--hint', hint] : []), '--part', part, ...(o.cutFlags ?? [])];
  return new Promise((ok, no) => {
    const child = (o.spawn ?? nodeSpawn)('python3', args, { cwd: run, env: o.env ?? process.env, stdio: ['ignore', 'pipe', 'pipe'] });
    let buf = '', err = '';
    child.stdout!.on('data', c => {
      buf += c; let i: number;
      while ((i = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, i); buf = buf.slice(i + 1);
        const m = /^STEP (\d+) (.+)$/.exec(line.trim());
        if (m) step(m[2]!);
      }
    });
    child.stderr!.on('data', c => { err = (err + c).slice(-2000); });
    child.on('error', e => no(new Error(`The cut could not start: ${e.message}`)));
    child.on('close', code => {
      if (code !== 0) return no(new Error(`The cut failed: ${err.trim().split('\n').pop() || `exit ${code}`}`));
      try { ok(JSON.parse(readFileSync(join(run, 'report.json'), 'utf8')) as Record<string, any>); } catch { no(new Error('The cut wrote no report')); }
    });
  });
}

const queue = limiter(1);

/** One regenerate (queued: one at a time per server). Throws a plain error when a call fails; the run folder then stays unused. */
// readSource: cut.py's height read (haiku, luna or alpha); 'lookonly' (point 1083) gives no art, only the look and its lines as edits
export interface RegenResult { look: UnitLook; art?: ArtSet; edits?: LookEdits; run: string; part: RegenPart; readSource?: string }
export function regenerate(input: ArtInput, o: RegenOpts): Promise<RegenResult> {
  return queue(() => regenerateNow(input, o));
}

/** The part that runs (the asked one; none asks 'look'). 'look' keeps the kept art's sprites, or the shared set's (point 927, the designer:
 *  "its fine for spalsh only and reuse the stock sprite"); with neither it is splash-only (point 1242, the designer: "make the image
 *  generator only gnerate splash at first, not both splash and sprite at the same time."). 'sprites' needs a kept look and art, or the set. */
export const partFor = (want: RegenPart | undefined): RegenPart => want ?? 'look';
function installedLookByBase(base: string): InstalledLook | undefined {
  const registry = resolve(HERE, '../../v6/tools/merc-looks/installed.json');
  if (!existsSync(registry)) return undefined;
  const catalog = JSON.parse(readFileSync(registry, 'utf8')) as Record<string, InstalledLook>;
  return Object.values(catalog).find(look => look.base === base);
}
function sharedPath(base: string): string | undefined {
  const m = SET_BASE.exec(base);
  if (!m || (m[1] && !installedLookByBase(base))) return undefined;
  return `${m[1] ?? ''}${m[2]}/${m[3]}`;
}
/** Point 927: a shared set's sprite files and drawn height, when it is the v3 set (the redraw's canvas and scale) with every frame; else null. */
const V3_CM = (): Record<string, { cm: number }> => (JSON.parse(readFileSync(resolve(HERE, '../src/web/unit-art.json'), 'utf8')) as { v3?: Record<string, { cm: number }> }).v3 ?? {};
export function setSprites(base: string): { prefix: string; cm: number } | null {
  const key = sharedPath(base);
  const shared = key?.startsWith('shared/') ? installedLookByBase(base) : undefined;
  const cm = shared ? shared.drawnCm ?? shared.cm : key ? V3_CM()[key]?.cm : undefined;
  const prefix = join(UNITS, key ?? '');
  return key && cm && FRAMES.every(n => existsSync(`${prefix}-${n}.webp`)) ? { prefix, cm } : null;
}
/** Point 927: the set's frames and effects into the run folder as a kept redraw's sprites. */
function copySetSprites(prefix: string, run: string): void {
  for (const n of FRAMES) copyFileSync(`${prefix}-${n}.webp`, join(run, `u-${n}.webp`));
  if (existsSync(`${prefix}.fx.json`)) copyFileSync(`${prefix}.fx.json`, join(run, 'u.fx.json'));
}

/** The current set's run folder (its base is img/gen/<run>/u), checked before any paid call to hold `need`. */
function currentRun(dir: string, art: ArtSet, need: string): string {
  const m = /^img\/gen\/([A-Za-z0-9_-]+)\/u$/.exec(art.base), run = m ? join(dir, m[1]!) : '';
  if (!run || !existsSync(run)) throw new Error(`The current art's folder is missing (${art.base})`);
  if (!existsSync(join(run, need))) throw new Error(`The current art has no ${need} (${art.base})`);
  return run;
}
/** Copies the named files (those there) from one run folder to another. */
function copyRun(from: string, to: string, files: string[]): void {
  for (const f of files) if (existsSync(join(from, f))) copyFileSync(join(from, f), join(to, f));
}

/**
 * Point 923: a shared set as a merc's current look: its spec (SET_SPECS) as the stored look, so the pose writer and the sheet prompt
 * read it as they read a kept redraw's. Throws (before any paid call) when the set or its pictures are not there.
 */
export function setLook(base: string, specs = SET_SPECS): UnitLook {
  const key = sharedPath(base);
  if (!key) throw new Error(`No spec for the shared art ${base}`);
  const generated = key.startsWith('shared/');
  const [bucket, row] = key.split('/');
  const file = generated ? join(UNITS, `${key}.spec.json`) : join(specs, `${bucket}.json`);
  if (!existsSync(file)) throw new Error(`No spec for the shared art ${base}`);
  const data = JSON.parse(readFileSync(file, 'utf8')) as Record<string, any>;
  const e = generated ? data : data[row!];
  if (!e?.poses || !existsSync(join(UNITS, `${key}-splash.webp`))) throw new Error(`No spec or pictures for the shared art ${base}`);
  const sh = e._sheet ?? {}, family = sh.look_family || [sh.archetype_family, sh.twist].filter(Boolean).join(': ');
  const spec = {
    ...e, _sheet: generated ? sh : { body: String(sh.body ?? ''), bulge: e.gender === 'man' && String(e.clothes).includes(BULGE) ? 'large' : 'none', body_hair: 'no', look_family: family },
    _kit: Array.isArray(e._kit) ? e._kit : [],
  };
  for (const k of ['transform', '_beast', '_trial', '_companion', '_flushed']) delete spec[k];
  const colours = (Array.isArray(e.colors) ? e.colors as [string, string][] : []).slice(0, 3).map(([name, hex]) => ({ name, hex, source: 'own' }));
  return { seed: 0, look: { look: family || String(e.persona ?? ''), clothes: String(e.clothes), gear: String(e.gear), colours }, sources: {},
    ...(spec._kit[0] ? { carried: String(spec._kit[0]) } : {}), spec };
}
/** Point 923: the set's splash and faces into the run folder as a kept redraw's (the webps), with the composed reference splash.png. */
function setSplash(base: string, run: string): void {
  const key = sharedPath(base);
  if (!key) throw new Error(`No pictures for the shared art ${base}`);
  const prefix = join(UNITS, key);
  for (const n of ['splash', 'face', 'face-happy', 'face-serious', 'face-shocked']) copyFileSync(`${prefix}-${n}.webp`, join(run, `u-${n}.webp`));
  const r = spawnSync('python3', [SET_REF_PY, prefix, join(run, 'splash.png')], { encoding: 'utf8', timeout: 60_000 });
  if (r.status !== 0 || !existsSync(join(run, 'splash.png'))) throw new Error(`The shared art's reference could not be made: ${(r.stderr ?? '').trim().split('\n').pop() || `exit ${r.status}`}`);
}

/** D-1103 points 1044, 1083: the kept look with the player's rewrite of its written look (every line the splash reads) over its spec,
 *  the stored clothes, gear and colours too (the pose writer reads those); unchanged without edits. */
export function withEdits(look: UnitLook, edits: ArtInput['edits']): UnitLook {
  const spec = applyLookEdits(look.spec as Partial<ArtSpec>, edits) as Record<string, unknown>;
  if (spec === look.spec) return look;
  const e = edits!, l = look.look, sp = spec as Partial<ArtSpec>;
  return { ...look, spec, look: { ...l,
    ...(e.clothes?.trim() ? { clothes: noBulge(sp.clothes!) } : {}), ...(e.gear?.trim() ? { gear: sp.gear! } : {}),
    ...(e.colours?.trim() ? { colours: (sp.colors ?? []).map(([name, hex]) => ({ name, hex, source: l.colours.find(c => c.name.toLowerCase() === name.toLowerCase())?.source ?? 'own' })) } : {}) } };
}
/** D-1103 points 1044, 1083: the written look a merc's shared art was drawn from (every line the splash reads; point 1258: and every
 *  sprite pose line), for the card. */
export function setWrittenLook(base: string): LookEdits | null {
  try {
    const sp = setLook(base).spec, w = lookText(sp);
    return w.body && w.face ? { ...w, ...poseText(sp) } : null;
  } catch { return null; }
}

/**
 * D-1103 point 1560: one look or pose write on the picked writer, one JSON object back (single-shot: a reply that is not one fails the run).
 * Luna through the OpenAI API (medium); Sonnet and Haiku through the claude CLI with an any-object schema; Grok through the xAI API in
 * JSON-object mode at low reasoning; Grok (subscription) through the grok CLI (the object read out of its reply).
 */
async function writeJson(writer: ArtWriter, o: RegenOpts, w: { system: string; user: string }, f: Fetch):
  Promise<{ json: Record<string, unknown>; text: string; tokensIn: number; tokensOut: number; usd: number; model?: string }> {
  if (writer === 'luna') return callOpenaiJson(o.key, w.system, w.user, { model: WRITE_CALL.model, effort: WRITE_CALL.reasoning_effort }, f);
  const p = { name: 'art_write', system: w.system, user: w.user, schema: { type: 'object' } }, long = 180_000;
  const r = writer === 'grok' ? await callXai(o.xaiKey!, p, PROVIDERS.grok.model, long, { object: true, effort: 'low' })
    : writer === 'grok-sub' ? await callGrokCli(p, PROVIDERS['grok-sub'].model, long)
    : writer === 'codex-luna' || writer === 'codex-sol' ? await callCodex(p, writer, PROVIDERS[writer].model, long) // point 1562: no schema, the object read out of its answer
    : await callClaude(p, writer, PROVIDERS[writer].model, long);
  let json: unknown;
  try { json = JSON.parse(r.text); } catch { json = null; }
  if (!json || typeof json !== 'object' || Array.isArray(json)) throw new Error('not a JSON object');
  return { json: json as Record<string, unknown>, text: r.text, tokensIn: r.tokensIn, tokensOut: r.tokensOut, usd: r.usd ?? 0, ...(r.model ? { model: r.model } : {}) };
}

const FIT_KEY_PY = resolve(HERE, 'unitart/fit_key.py');
/** D-1103 point 1559: an xAI answer (JPEG, its own size) kept raw as <file>.raw, fitted to `size` as a png, the splash's magenta keyed. */
function fitKey(run: string, raw: Buffer, file: string, size: string, key: boolean): Buffer {
  const [w, h] = size.split('x'), src = join(run, `${file}.raw`), dst = join(run, file);
  writeFileSync(src, raw);
  const r = spawnSync('python3', [FIT_KEY_PY, src, dst, w!, h!, ...(key ? ['--key'] : [])], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`fitting the image failed: ${(r.stderr || r.error?.message || '').trim().slice(-200)}`);
  return readFileSync(dst);
}

async function regenerateNow(input: ArtInput, o: RegenOpts): Promise<RegenResult> {
  const gen = o.gen ?? DEFAULT_IMAGE_GEN, grok = gen.provider === 'grok' ? gen : null, bg = grok ? 'magenta' as const : 'clear' as const;
  if (grok && !o.xaiKey) throw new Error('The Grok image AI needs XAI_API_KEY in the .env file');
  const f = o.fetch ?? fetch, t0 = Date.now(), dir = o.dir ?? artDir(), part = partFor(o.part);
  // point 923: a merc on the shared set art poses the set's look (its spec and pictures), when the GUI names the set; point 927: or keeps its sprites
  const keepsSprites = part === 'look' || part === 'splash'; // point 1044: the splash part keeps the sprites as the look part does
  const fromSet = !o.current?.art && o.set ? o.set : '', setSp = keepsSprites && fromSet ? setSprites(fromSet) : null;
  // point 1242: the sprites a kept-sprites part copies in: the kept art's own sheet, or the set's; with neither the new set is splash-only
  const ownSprites = !!o.current?.art && !o.current.art.splashOnly, splashOnly = keepsSprites && !setSp && !ownSprites;
  const poses = part === 'sprites' || part === 'poseonly' || part === 'sheet'; // the parts on the kept look's poses (point 1258)
  const cur0: { art?: ArtSet; look?: UnitLook } | undefined = fromSet && (poses || part === 'splash') ? { look: setLook(fromSet) } : o.current;
  const cur = cur0?.look ? { ...cur0, look: withEdits(cur0.look, input.edits) } : cur0, curSpec = cur?.look?.spec as unknown as ArtSpec | undefined; // point 1044: the player's edits on the kept look
  if (poses && (!(cur?.art || fromSet) || !cur?.look || !curSpec?.poses)) throw new Error('Redraw the look and splash first: there is no drawn look to pose');
  if (part === 'splash' && (!cur?.look || !curSpec?.body || !(cur.art || setSp))) throw new Error('Redraw the look and splash first: there is no written look to draw again');
  const from = part === 'lookonly' || part === 'poseonly' || fromSet || !cur?.art ? '' : currentRun(dir, cur.art, keepsSprites && ownSprites ? 'u-idle.webp' : 'splash.png');
  try { mkdirSync(dir, { recursive: true }); } catch { /* a link to a folder that is there */ }
  const name = `${input.id.replace(/[^A-Za-z0-9_-]/g, '')}-${Date.now().toString(36)}`, run = join(dir, name);
  mkdirSync(run, { recursive: true });
  const seed = o.seed ?? Math.floor(Math.random() * 2 ** 31), of = STEP_LABELS[part].length;
  const calls: Call[] = [], steps: { n: number; label: string; at: number }[] = [];
  let n = 0;
  const step = (label: string): void => { n++; steps.push({ n, label, at: Math.round((Date.now() - t0) / 100) / 10 }); o.onStep?.(n, of, label); };
  const runLog = (extra: Record<string, unknown>) => save(run, 'run.json', {
    merc: input.id, name: input.name, part, seed, started: new Date(t0).toISOString(), steps, calls,
    openaiUsd: +calls.reduce((s, c) => s + c.usd, 0).toFixed(5), seconds: Math.round((Date.now() - t0) / 100) / 10, ...extra,
  });
  /** One AI log row (the AI log's AiCallRecord). */
  const log = (kind: string, at: number, r: Partial<AiCallRecord> & Pick<AiCallRecord, 'model' | 'prompt'>): void => {
    try {
      o.log?.({ at: new Date(at).toISOString(), kind, id: name, ms: Date.now() - at, tokensIn: 0, tokensOut: 0, cost: 0, status: 'ok', raw: '', ...r,
        ...(r.error ? { error: mask(r.error) } : {}) });
    } catch { /* the log never stops a redraw */ }
  };
  const why = (e: unknown): string => (e instanceof Error ? e.message : String(e));
  /** One image call, logged; its png saved as `file`. */
  const model = imageGenModel(gen), provider = grok ? 'grok' as const : 'openai' as const;
  const image = async (kind: string, label: string, prompt: string, size: string, go: () => ReturnType<typeof generateImage>, file: string): Promise<Buffer> => {
    const t = Date.now();
    try {
      const r = await go();
      if (grok) r.png = fitKey(run, r.png, file, size, kind === 'splash'); // point 1559: xAI's JPEG fitted to the size asked; the splash's magenta keyed
      calls.push({ step: kind, model, tokensIn: r.usage?.input_tokens ?? 0, tokensOut: r.usage?.output_tokens ?? 0, usd: r.usd, seconds: (Date.now() - t) / 1000 });
      writeFileSync(join(run, file), r.png);
      log(`art-${kind}`, t, { provider, model, tokensIn: r.usage?.input_tokens ?? 0, tokensOut: r.usage?.output_tokens ?? 0, cost: r.usd,
        prompt: { system: '', user: prompt }, raw: `saved ${join(run, file)} (${size} png, ${r.png.length} bytes)` });
      return r.png;
    } catch (e) {
      log(`art-${kind}`, t, { provider, model, status: 'fallback', error: why(e), prompt: { system: '', user: prompt } });
      throw new Error(`${label} could not be drawn (${why(e)})`);
    }
  };
  /** The writer call (the look, or the poses), logged. */
  const writer = o.writer ?? DEFAULT_ART_WRITER;
  if ((writer === 'grok') && !o.xaiKey) throw new Error('The Grok writer needs XAI_API_KEY in the .env file');
  const write = async (kind: string, w: { system: string; user: string }, label: string): Promise<Record<string, unknown>> => {
    const t = Date.now(), wModel = writer === 'luna' ? WRITE_CALL.model : writer === 'grok' ? PROVIDERS.grok.model : PROVIDERS[writer].model;
    try {
      const ans = await writeJson(writer, o, w, f);
      calls.push({ step: kind, model: ans.model ?? wModel, tokensIn: ans.tokensIn, tokensOut: ans.tokensOut, usd: ans.usd, seconds: (Date.now() - t) / 1000 });
      log(`art-${kind}`, t, { provider: writer, model: ans.model ?? wModel, tokensIn: ans.tokensIn, tokensOut: ans.tokensOut, cost: writer === 'luna' || writer === 'grok' ? ans.usd : 'subscription', prompt: w, raw: ans.text });
      save(run, 'answer.json', ans.json);
      return ans.json;
    } catch (e) {
      log(`art-${kind}`, t, { provider: writer, model: wModel, status: 'fallback', error: why(e), prompt: w });
      throw new Error(`${label} gave no usable answer (${why(e)})`);
    }
  };
  /** Log cut.py's vision calls for the height, image checks and effects. */
  const logReads = (rep: Record<string, any>): void => {
    const sub = (c: Record<string, any>, usd: unknown) => ({ provider: c.model === 'gpt-6-luna' ? 'codex-luna' as const : 'haiku' as const,
      model: String(c.model ?? 'haiku'), tokensIn: Number(c.tokens_in) || 0,
      tokensOut: Number(c.tokens_out) || 0, cost: 'subscription' as const, listUsd: Number(usd) || 0 });
    const at = (c: Record<string, any>) => Date.now() - (Number(c.ms) || 0);
    const rd = rep.read as Record<string, any> | undefined;
    if (rd?.call) {
      const err = rd.error ?? (rd.source === 'alpha' ? rd.why_alpha : undefined);
      log('art-read', at(rd.call), { ...sub(rd.call, rd.cli_cost_usd), ms: Number(rd.call.ms) || 0, prompt: { system: String(rd.call.system ?? ''), user: `${rd.call.user ?? ''}\n\n(image: ${join(run, 'idle-ruler.jpg')})` },
        raw: String(rd.answer ?? ''), ...(err ? { status: 'fallback' as const, error: `${err}; the height came from the figure's outline` } : {}) });
    }
    for (const [k, h] of Object.entries((rep.haiku ?? {}) as Record<string, Record<string, any>>)) {
      if (!h?.call) continue;
      const err = h.error ?? (h.unparsed ? 'no usable answer' : undefined);
      log('art-check', at(h.call), { ...sub(h.call, h.cli_cost_usd), id: `${name} ${k}`, ms: Number(h.call.ms) || 0,
        prompt: { system: String(h.call.system ?? ''), user: `${h.call.user ?? ''}\n\n(images: ${h.call.images ?? 0}, the ${k === 'sheet' ? 'sheet.png and the cut frames' : 'splash.png'} on grey)` },
        raw: String(h.answer ?? ''), ...(err ? { status: 'fallback' as const, error: String(err) } : {}) });
    }
    const fx = rep.fx as Record<string, any> | undefined;
    if (fx && !fx.skipped) {
      log('art-fx', Date.now() - (Number(fx.ms) || 0), { ...sub(fx, fx.cli_cost_usd), ms: Number(fx.ms) || 0,
        prompt: { system: '', user: `tools/fx-read.py on ${join(run, 'u')}-*.webp (its own prompts; the read is ${join(run, 'u.fx.json')})` },
        raw: fx.error ? '' : JSON.stringify({ ok: fx.ok, flags: fx.flags }), ...(fx.error ? { status: 'fallback' as const, error: String(fx.error).slice(-200) } : {}) });
    }
  };
  try {
    step(STEP_LABELS[part][0]!);
    const deal = dealSuggestions(input, seed);
    let look: UnitLook, pSplash = '', pSheet = '', prompts = '';

    step(STEP_LABELS[part][1]!);
    if (part === 'splash') { // point 1044: no writer: the kept spec (with the player's edits) draws the splash and faces again
      // point 1083: the player's lines stand as typed (the check's fallbacks and tidy never rewrite an edited line)
      // D-1103 point 1345 (the designer: "why does redraw splash only sometimes regenerate the splash pose?", then "for "draw splash only" just
      // never recreate the spslash look / just trust the player"): the kept look is drawn exactly as written (an edited line, once drawn, is the
      // kept look's and its edit is cleared), the player's edits on it; the check only reports, its fallbacks and tidy never touch it. They did:
      // a kept pose the check failed (the player's whip scene not naming the kit's "bullwhip") fell back to a dealt pose, a new one each redraw
      const checked = checkSpec(curSpec!, deal), drawn = applyLookEdits(curSpec!, input.edits);
      look = { ...cur!.look!, spec: drawn as unknown as Record<string, unknown> };
      pSplash = splashPrompt(drawn, false, undefined, bg);
      prompts = `== splash (the kept look${input.edits ? ', the player\'s edits on it' : ''})\n${pSplash}\n`;
      save(run, 'look.json', { look, check: checked.check, deal });
    } else if (part === 'sheet') { // point 1258: no writer: the kept poses (with the player's edits) draw the sheet again
      // D-1103 point 1372 (the designer: "it often just ignore my prompt after the first one?", "or does it have some stupid "checker" again
      // that defaults when the pose is bad"): as point 1345 for the splash, the kept poses are drawn exactly as written, the player's edits on
      // them; the check only reports. Its fallbacks had rewritten every kept pose that failed it (the player's crawling thrall naming no
      // feet and not the kit's "command baton") to a stock pose, so a line the player typed held for one redraw and was gone the next
      const checked = checkSpec(curSpec!, deal);
      const spec = applyLookEdits(curSpec!, input.edits);
      look = { ...cur!.look!, spec: spec as unknown as Record<string, unknown> };
      pSheet = sheetPrompt(spec);
      prompts = `== sheet (the kept poses${input.edits ? ', the player\'s edits on them' : ''})\n${pSheet}\n`;
      save(run, 'look.json', { look, check: checked.check, deal });
    } else if (part === 'sprites' || part === 'poseonly') {
      const cl = cur!.look!.look, w = renderPoses(input, deal, { look: cl.look, clothes: cl.clothes, gear: cl.gear, body: curSpec!.body });
      const b = buildPoses(input, deal, await write('poses', w, 'The pose writer'), cur!.look!), checked = checkSpec(b.spec, deal);
      // the splash and faces are drawn already: the check's fallbacks never change them
      const spec: ArtSpec = { ...checked.spec, poses: { ...checked.spec.poses, splash: curSpec!.poses.splash }, faces: curSpec!.faces };
      look = { ...b.look, spec: spec as unknown as Record<string, unknown> };
      pSheet = sheetPrompt(spec);
      prompts = `== poses (system)\n${w.system}\n\n== poses (user)\n${w.user}\n\n== sheet\n${pSheet}\n`;
      save(run, 'look.json', { look, check: checked.check, deal });
    } else {
      const w = renderWrite(input, deal);
      const b = build(input, deal, await write('look', w, 'The look writer')), checked = checkSpec(b.spec, deal);
      look = { ...b.look, spec: checked.spec as unknown as Record<string, unknown> };
      pSplash = part === 'lookonly' ? '' : splashPrompt(checked.spec, false, undefined, bg);
      prompts = `== look (system)\n${w.system}\n\n== look (user)\n${w.user}\n` + (pSplash ? `\n== splash\n${pSplash}\n` : '');
      save(run, 'look.json', { look, check: checked.check, deal });
    }
    save(run, 'prompts.txt', prompts);
    if (part === 'lookonly' || part === 'poseonly') { // point 1083: no image: the whole look comes back as the unit's look edits; point 1258: or the poses
      step('Saving');
      const edits = part === 'poseonly' ? poseText(look.spec) : lookText(look.spec);
      runLog({ ok: true, edits });
      return { look, edits, run, part };
    }

    let splash: Buffer;
    if (poses) { if (fromSet) setSplash(fromSet, run); else copyRun(from, run, SPLASH_FILES); splash = readFileSync(join(run, 'splash.png')); }
    else {
      step('Drawing splash and faces');
      splash = await image('splash', 'The splash and faces', pSplash, SPLASH_SIZE, () => (grok ? grokGenerate(o.xaiKey!, grok, pSplash, '1:1', f) : generateImage(o.key, pSplash, f, SPLASH_SIZE, undefined, gen.provider === 'gpt' ? gen.quality : undefined)), 'splash.png');
    }
    if (!keepsSprites) {
      step('Drawing the sprite sheet');
      await image('sheet', 'The sprite sheet', pSheet, SHEET_SIZE, () => (grok ? grokEdit(o.xaiKey!, grok, pSheet, [readFileSync(TEMPLATE), splash], f) : editImage(o.key, pSheet, [readFileSync(TEMPLATE), splash], SHEET_SIZE, f, undefined, 'opaque', gen.provider === 'gpt' ? gen.quality : undefined)), 'sheet.png');
    }

    // D-1103 point 1567 (the designer: "once image is done should always proceed" / "we dont want to waste players' tokens then it
    // fails"): a new sheet the cut cannot use leaves the old sprites (or the shared ones) shown, with a flag, and the new splash and look are saved
    let report: Record<string, any>, lost = false;
    try { report = await runCut(run, input, o, step, keepsSprites ? 'splash' : 'sheet'); }
    catch (e) {
      if (keepsSprites) throw e;
      lost = true; report = { checks: { flags: [`The new sprite sheet could not be cut (${why(e)}): the old sprites stay; redraw the sprites to try again`] } };
    }
    logReads(report);
    if (keepsSprites) { step('Keeping the sprites'); if (setSp) copySetSprites(setSp.prefix, run); else if (ownSprites) copyRun(from, run, SHEET_FILES); } // point 1242: else the shared ones stay shown
    if (lost && ownSprites && from) { try { copyRun(from, run, SHEET_FILES); } catch { /* the old folder lacks them: the shared ones show */ } }

    step('Saving');
    const usd = +calls.reduce((s, c) => s + c.usd, 0).toFixed(5);
    const mine: string[] = Array.isArray(report.checks?.flags) ? report.checks.flags as string[] : [];
    // a part keeps the other half's flags from the current set
    const kept = (cur?.art?.checks?.flags ?? []).filter(x => (keepsSprites || lost ? !isSplashFlag(x) : isSplashFlag(x)));
    const flags = [...mine, ...kept];
    const art: ArtSet = {
      base: `img/gen/${name}/u`, drawnCm: setSp ? setSp.cm : (keepsSprites || lost) && ownSprites ? cur!.art!.drawnCm : input.heightCm, week: 0,
      checks: { ok: !flags.length, flags }, costUsd: usd, ...(splashOnly || (lost && !ownSprites) ? { splashOnly: true as const } : {}),
    };
    runLog({ ok: true, art, readSource: report.read?.source, haikuListUsd: report.cost?.haiku_list_usd ?? 0, ...(from || fromSet ? { kept: from || fromSet } : {}) });
    return { look, art, run, part, ...(typeof report.read?.source === 'string' ? { readSource: report.read.source as string } : {}) };
  } catch (e) {
    const msg = mask(e instanceof Error ? e.message : String(e));
    try { runLog({ ok: false, error: msg }); } catch { /* the folder is gone */ }
    throw new Error(msg);
  }
}

// ── jobs, for the /ai/art routes: start returns an id, the page polls it ──
export interface ArtJob { id: string; step: number; of: number; label: string; done: boolean; error?: string; result?: { look: UnitLook; art?: ArtSet; edits?: LookEdits }; at: number }
const JOBS = new Map<string, ArtJob>();
const HOUR = 3_600_000;
let jobNo = 0;

/** Starts a job running `go` (a regenerate) and returns its id at once. */
export function startJob(go: (onStep: (n: number, of: number, label: string) => void) => Promise<{ look: UnitLook; art?: ArtSet; edits?: LookEdits }>, now = Date.now(), of = STEP_LABELS.look.length): string {
  pruneJobs(now);
  const id = `${now.toString(36)}-${++jobNo}`, job: ArtJob = { id, step: 0, of, label: 'Waiting', done: false, at: now };
  JOBS.set(id, job);
  go((n, of, label) => { job.step = n; job.of = of; job.label = label; })
    .then(r => { job.result = { look: r.look, ...(r.art ? { art: r.art } : {}), ...(r.edits ? { edits: r.edits } : {}) }; job.done = true; job.label = 'Done'; })
    .catch(e => { job.error = mask(e instanceof Error ? e.message : String(e)); job.done = true; });
  return id;
}
export const getJob = (id: string): ArtJob | undefined => JOBS.get(id);
/** Jobs are kept an hour after they start. */
export function pruneJobs(now = Date.now()): void { for (const [k, j] of JOBS) if (now - j.at > HOUR) JOBS.delete(k); }
export const artReady = (key: string | null, claude: string | null): boolean => !!key && !!claude && pythonFound() && existsSync(CUT_PY);
