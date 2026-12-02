// E-0436: draw one boss image through the Codex CLI's built-in image tool (E-0435: image_gen.imagegen, gpt-image-2, transparent,
// no size/quality setting), on the ChatGPT login. Codex is told to pass the prompt verbatim; the prompt it actually sent is read back
// from the session rollout (~/.codex/sessions) and saved next to the image.
//   node draw.mjs splash <id>   -> raw/<id>-splash.png (prompt: prompts/<id>-splash.txt)
//   node draw.mjs sheet <id>    -> raw/<id>-sheet.png  (inputs: the v76c template, raw/<id>-splash.png, the style strip)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { TEMPLATE_PNG, STYLE_PNG } from './prompts.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const [kind, id] = process.argv.slice(2);
const out = path.join(here, 'raw', `${id}-${kind}.png`);
fs.mkdirSync(path.join(here, 'raw'), { recursive: true });
if (fs.existsSync(out)) { console.log('drawn already', out); process.exit(0); }
const prompt = fs.readFileSync(path.join(here, 'prompts', `${id}-${kind}.txt`), 'utf8').trim();
const work = fs.mkdtempSync(path.join(os.tmpdir(), `e0436-${id}-${kind}-`));
const refs = kind === 'sheet' ? [['template.png', TEMPLATE_PNG], ['splash.png', path.join(here, 'raw', `${id}-splash.png`)], ['style.png', STYLE_PNG]] : [];
for (const [n, f] of refs) fs.copyFileSync(f, path.join(work, n));
const ask = [
  'Generate exactly one image with your image generation tool, then stop.',
  'The image prompt is the text between the two lines of five equals signs below. Pass it to the tool exactly as written, every character, with nothing added, removed, reworded or summarised.',
  'Set transparent_background to true.',
  refs.length ? `Set referenced_image_paths to these files in this folder, in this order: ${refs.map(([n]) => path.join(work, n)).join(', ')}.` : 'Use no reference images.',
  'When the image is made, copy the generated PNG file to ./out.png in this folder. Do nothing else.',
  '=====', prompt, '=====',
].join('\n');
const t0 = Date.now();
const r = spawnSync('codex', ['exec', '--skip-git-repo-check', '--sandbox', 'workspace-write', '-c', 'model_reasoning_effort="low"', '--json', '-'],
  { cwd: work, input: ask, encoding: 'utf8', timeout: 15 * 60e3, maxBuffer: 64e6 });
const secs = (Date.now() - t0) / 1000;
let thread = null;
for (const l of (r.stdout ?? '').split('\n')) { try { const e = JSON.parse(l); if (e.type === 'thread.started') thread = e.thread_id; } catch {} }
const got = path.join(work, 'out.png');
if (!fs.existsSync(got)) { console.log('FAILED', id, kind, secs.toFixed(0) + ' s', (r.stderr ?? '').slice(-600), (r.stdout ?? '').slice(-1500)); process.exit(1); }
fs.copyFileSync(got, out);
// the prompt the image tool really got: the image_gen.generation item's revisedPrompt in the rollout
let sentPrompt = null;
const find = d => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) { const x = find(p); if (x) return x; } else if (thread && f.name.includes(thread)) return p; } return null; };
const roll = thread && find(path.join(os.homedir(), '.codex', 'sessions'));
if (roll) for (const l of fs.readFileSync(roll, 'utf8').split('\n')) { try { const e = JSON.parse(l); const it = e.payload?.item; if (it?.kind === 'image_gen.generation' && it.revisedPrompt) sentPrompt = it.revisedPrompt; } catch {} }
fs.writeFileSync(path.join(here, 'raw', `${id}-${kind}.sent.json`), JSON.stringify({ thread, seconds: secs, verbatim: sentPrompt === prompt, sentPrompt, }, null, 1));
const log = path.join(here, 'runs.json'), L = fs.existsSync(log) ? JSON.parse(fs.readFileSync(log, 'utf8')) : [];
L.push({ at: new Date().toISOString(), id, kind, seconds: +secs.toFixed(0), thread, verbatim: sentPrompt === prompt });
fs.writeFileSync(log, JSON.stringify(L, null, 1));
console.log('saved', out, secs.toFixed(0) + ' s', 'verbatim:', sentPrompt === prompt);
