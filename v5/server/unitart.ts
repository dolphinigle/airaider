// D-1215 (docs/design/unit-art.md sections 4-6): one in-game unit art regenerate, end to end, Node only (the proxy server and the CLI).
//   1 the suggestion deal, 2 the look write (gpt-6-luna medium, JSON mode; build, then the spec check's fallbacks), 3 the splash and faces
//   (images/generations), 4 the sprite sheet (images/edits on t-v76.png with the splash), 5-10 cut.py (the cut, code checks, the Haiku
//   height read, the frames on the game canvas, one Haiku check read per image, tools/fx-read.py), 11 saving.
// Single-shot: no re-rolls, no retries (an invalid look answer or a failed image call ends the run with a plain error; nothing is kept).
// Each run writes a new folder <dir>/<mercId>-<base36 time>/ (served as img/gen/<run>/): the 19 webps, u.fx.json, the raw splash.png and
// sheet.png, prompts.txt, answer.json, look.json, report.json and run.json (each call's model, tokens and cost). Nothing goes to saves/.
// One regenerate at a time per server (a queue). The jobs (for the /ai/art routes) live in memory for an hour.

import { spawn as nodeSpawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { ArtSet, UnitLook } from '../src/engine/types';
import { callOpenaiJson, editImage, generateImage, type Fetch } from '../src/ai/images';
import { limiter } from '../src/ai/claude';
import { build } from '../src/unitart/build';
import { checkSpec } from '../src/unitart/check';
import { dealSuggestions } from '../src/unitart/deal';
import type { ArtInput } from '../src/unitart/input';
import { SHEET_SIZE, SHEET_TEMPLATE, sheetPrompt, splashPrompt } from '../src/unitart/prompts';
import { renderWrite, WRITE_CALL } from '../src/unitart/write';

const HERE = dirname(fileURLToPath(import.meta.url));
export const CUT_PY = resolve(HERE, 'unitart/cut.py');
export const TEMPLATE = resolve(HERE, 'unitart', SHEET_TEMPLATE);
/** Where the run folders go: $UNIT_ART_DIR, else v5/public/img/gen (gitignored; a link to the assets folder on the designer's machine). */
export const artDir = (): string => process.env.UNIT_ART_DIR ?? resolve(HERE, '../public/img/gen');
export const STEPS = 11;
const LABELS = ['Choosing ideas', 'Writing the look', 'Drawing splash and faces', 'Drawing the sprite sheet'];

export interface RegenOpts {
  key: string;
  dir?: string;                                  // the run folders' parent (default artDir())
  onStep?: (n: number, of: number, label: string) => void;
  fetch?: Fetch;                                 // tests stub it: no OpenAI call in a unit test
  spawn?: typeof nodeSpawn;
  seed?: number;                                 // the suggestion deal's seed (default: a fresh random one)
  cutFlags?: string[];                           // extra cut.py flags (tests: --no-fx, --no-ai)
  env?: NodeJS.ProcessEnv;                       // cut.py's environment (tests: UNITART_READ)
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
function runCut(run: string, input: ArtInput, o: RegenOpts, step: (label: string) => void): Promise<Record<string, any>> {
  const hint = input.weapon ? `fights with ${input.weapon}` : '';
  const args = [CUT_PY, run, String(input.heightCm), ...(hint ? ['--hint', hint] : []), ...(o.cutFlags ?? [])];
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
export interface RegenResult { look: UnitLook; art: ArtSet; run: string; readSource?: string } // readSource: cut.py's height read ('haiku', or 'alpha' when it fell back)
export function regenerate(input: ArtInput, o: RegenOpts): Promise<RegenResult> {
  return queue(() => regenerateNow(input, o));
}

async function regenerateNow(input: ArtInput, o: RegenOpts): Promise<RegenResult> {
  const f = o.fetch ?? fetch, t0 = Date.now(), dir = o.dir ?? artDir();
  try { mkdirSync(dir, { recursive: true }); } catch { /* a link to a folder that is there */ }
  const name = `${input.id.replace(/[^A-Za-z0-9_-]/g, '')}-${Date.now().toString(36)}`, run = join(dir, name);
  mkdirSync(run, { recursive: true });
  const seed = o.seed ?? Math.floor(Math.random() * 2 ** 31);
  const calls: Call[] = [], steps: { n: number; label: string; at: number }[] = [];
  let n = 0;
  const step = (label: string): void => { n++; steps.push({ n, label, at: Math.round((Date.now() - t0) / 100) / 10 }); o.onStep?.(n, STEPS, label); };
  const runLog = (extra: Record<string, unknown>) => save(run, 'run.json', {
    merc: input.id, name: input.name, seed, started: new Date(t0).toISOString(), steps, calls,
    openaiUsd: +calls.reduce((s, c) => s + c.usd, 0).toFixed(5), seconds: Math.round((Date.now() - t0) / 100) / 10, ...extra,
  });
  try {
    step(LABELS[0]!);
    const deal = dealSuggestions(input, seed);

    step(LABELS[1]!);
    const w = renderWrite(input, deal);
    let t = Date.now();
    let ans: Awaited<ReturnType<typeof callOpenaiJson>>;
    try { ans = await callOpenaiJson(o.key, w.system, w.user, { model: WRITE_CALL.model, effort: WRITE_CALL.reasoning_effort }, f); } catch (e) {
      throw new Error(`The look writer gave no usable answer (${e instanceof Error ? e.message : String(e)})`);
    }
    calls.push({ step: 'look', model: WRITE_CALL.model, tokensIn: ans.tokensIn, tokensOut: ans.tokensOut, usd: ans.usd, seconds: (Date.now() - t) / 1000 });
    save(run, 'answer.json', ans.json);
    const b = build(input, deal, ans.json), checked = checkSpec(b.spec, deal);
    const look: UnitLook = { ...b.look, spec: checked.spec as unknown as Record<string, unknown> };
    const pSplash = splashPrompt(checked.spec), pSheet = sheetPrompt(checked.spec);
    save(run, 'prompts.txt', `== look (system)\n${w.system}\n\n== look (user)\n${w.user}\n\n== splash\n${pSplash}\n\n== sheet\n${pSheet}\n`);
    save(run, 'look.json', { look, check: checked.check, deal });

    step(LABELS[2]!);
    t = Date.now();
    const sp = await generateImage(o.key, pSplash, f).catch(e => { throw new Error(`The splash and faces could not be drawn (${e instanceof Error ? e.message : String(e)})`); });
    calls.push({ step: 'splash', model: 'gpt-image-2.5-sunburst', tokensIn: sp.usage?.input_tokens ?? 0, tokensOut: sp.usage?.output_tokens ?? 0, usd: sp.usd, seconds: (Date.now() - t) / 1000 });
    writeFileSync(join(run, 'splash.png'), sp.png);

    step(LABELS[3]!);
    t = Date.now();
    const sh = await editImage(o.key, pSheet, [readFileSync(TEMPLATE), sp.png], SHEET_SIZE, f).catch(e => { throw new Error(`The sprite sheet could not be drawn (${e instanceof Error ? e.message : String(e)})`); });
    calls.push({ step: 'sheet', model: 'gpt-image-2.5-sunburst', tokensIn: sh.usage?.input_tokens ?? 0, tokensOut: sh.usage?.output_tokens ?? 0, usd: sh.usd, seconds: (Date.now() - t) / 1000 });
    writeFileSync(join(run, 'sheet.png'), sh.png);

    const report = await runCut(run, input, o, step);

    step('Saving');
    const usd = +calls.reduce((s, c) => s + c.usd, 0).toFixed(5);
    const art: ArtSet = {
      base: `img/gen/${name}/u`, drawnCm: input.heightCm, week: 0,
      checks: { ok: !!report.checks?.ok, flags: Array.isArray(report.checks?.flags) ? report.checks.flags as string[] : [] }, costUsd: usd,
    };
    runLog({ ok: true, art, readSource: report.read?.source, haikuListUsd: report.cost?.haiku_list_usd ?? 0 });
    return { look, art, run, ...(typeof report.read?.source === 'string' ? { readSource: report.read.source as string } : {}) };
  } catch (e) {
    const msg = mask(e instanceof Error ? e.message : String(e));
    try { runLog({ ok: false, error: msg }); } catch { /* the folder is gone */ }
    throw new Error(msg);
  }
}

// ── jobs, for the /ai/art routes: start returns an id, the page polls it ──
export interface ArtJob { id: string; step: number; of: number; label: string; done: boolean; error?: string; result?: { look: UnitLook; art: ArtSet }; at: number }
const JOBS = new Map<string, ArtJob>();
const HOUR = 3_600_000;
let jobNo = 0;

/** Starts a job running `go` (a regenerate) and returns its id at once. */
export function startJob(go: (onStep: (n: number, of: number, label: string) => void) => Promise<{ look: UnitLook; art: ArtSet }>, now = Date.now()): string {
  pruneJobs(now);
  const id = `${now.toString(36)}-${++jobNo}`, job: ArtJob = { id, step: 0, of: STEPS, label: 'Waiting', done: false, at: now };
  JOBS.set(id, job);
  go((n, of, label) => { job.step = n; job.of = of; job.label = label; })
    .then(r => { job.result = { look: r.look, art: r.art }; job.done = true; job.label = 'Done'; })
    .catch(e => { job.error = mask(e instanceof Error ? e.message : String(e)); job.done = true; });
  return id;
}
export const getJob = (id: string): ArtJob | undefined => JOBS.get(id);
/** Jobs are kept an hour after they start. */
export function pruneJobs(now = Date.now()): void { for (const [k, j] of JOBS) if (now - j.at > HOUR) JOBS.delete(k); }
export const artReady = (key: string | null, claude: string | null): boolean => !!key && !!claude && pythonFound() && existsSync(CUT_PY);
