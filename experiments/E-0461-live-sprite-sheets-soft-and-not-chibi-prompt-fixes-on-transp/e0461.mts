// E-0461: one live merc's sheet redrawn three ways on its own splash (the designer's live runs in ~/airaider/1/v5/public/img/gen):
//   A  the run's own "== sheet" prompt (prompts.txt) as sent, on t-v76.png (half size): today's call again, for randomness
//   B  A with the prompt fixes (variant() below): the head-size anchor back, no "rough"/"soft" template words, SHARP trimmed to the
//      crisp-lineart part, MINI moved last before Background; t-v76.png as A
//   C  B with the template at full size (t-v76-full.png: t-v76.png upscaled 2x nearest-neighbour) and the first line saying so
//   D  diagnostic only (not a proposal: the designer keeps transparency): A's prompt drawn as E-0437's `mo`, the API's background
//      'opaque', the Background line and the first line's cells plain magenta, on E-0437's t-v76-magenta.png; does the output mode
//      itself make the drawing softer?
// The call is v5/src/ai/images.ts editImage (gpt-image at medium, 1280x1008, transparent, [template, splash]).
// Run from anywhere:  v5/node_modules/.bin/tsx e0461.mts <run> <variant> <sample>   -> raw/<run>/<variant><sample>/sheet.png, prompt.txt
//   --dry  only writes the prompt (no call)
import { readFileSync, writeFileSync, mkdirSync, appendFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { editImage } from '../../v5/src/ai/images';

const HERE = dirname(fileURLToPath(import.meta.url));
const GEN = '/home/irvan/airaider/1/v5/public/img/gen';
const T_HALF = join(HERE, '..', '..', 'v5', 'server', 'unitart', 't-v76.png');
const T_FULL = join(HERE, 't-v76-full.png');
const BUDGET = 2.9;
const T_MAG = join(HERE, '..', 'E-0437-unit-art-style-on-transparency-prompt-wording-vs-a-style-sam', 't-v76-magenta.png');
/** fetch with the form's background field set to 'opaque' (D only) */
const opaque: typeof fetch = (url, init) => { const fd = init!.body as FormData; fd.set('background', 'opaque'); return fetch(url, init); };

const sheetOf = (run: string) => { const t = readFileSync(join(GEN, run, 'prompts.txt'), 'utf8'); const i = t.indexOf('== sheet\n'); if (i < 0) throw new Error('no sheet prompt'); return t.slice(i + 9).trimEnd(); };

function sub(s: string, from: string, to: string): string { if (!s.includes(from)) throw new Error(`not found: ${from.slice(0, 60)}`); return s.replace(from, to); }

const MAG_SHEET = 'Background: plain flat solid magenta (#FF00FF) in every cell; the image holds only the cyan separator lines, the figures, their tools and small effects.';
export function variant(a: string, v: 'A' | 'B' | 'C' | 'D'): string {
  if (v === 'A') return a;
  if (v === 'D') return sub(a, "the cells' backgrounds transparent", "the cells' plain magenta backgrounds").split('\n').map(l => (l.startsWith('Background:') ? MAG_SHEET : l)).join('\n');
  let s = a;
  // 2: no "rough layout guide"; C: the template is full size, no scaling
  s = v === 'C'
    ? sub(s, 'The first input image is the empty sprite sheet at half size, a rough layout guide: scale it up to fill the image and draw the sprites into it,', 'The first input image is the empty sprite sheet at full size (1280 by 1008 pixels): draw the sprites into it,')
    : sub(s, 'The first input image is the empty sprite sheet at half size, a rough layout guide: scale it up to fill the image and draw the sprites into it,', 'The first input image is the empty sprite sheet at half size: scale it up to fill the image and draw the sprites into it,');
  // 1: the head-size anchor, in the first line and the Size line
  s = sub(s, "replace it with the character in that cell's pose, and leave no stand-in.", "replace it with the character in that cell's pose, standing as tall as the stand-in and with the SAME HEAD SIZE as the stand-in's head, and leave no stand-in.");
  s = sub(s, "Size: in every cell draw the character at the stand-in's scale, one consistent size throughout (a sitting or crouching pose keeps that scale and is lower).", "Size: in every cell draw the character at the stand-in's scale: when standing, the SAME HEIGHT as the stand-in and the SAME HEAD SIZE as the stand-in's head; one consistent size throughout (a sitting or crouching pose keeps that scale and that head size and is lower).");
  // 3: SHARP trimmed to the crisp-lineart part (no "high-detail", no fine details, no "soft placeholders")
  const lines = s.split('\n');
  const iSharp = lines.findIndex(l => l.startsWith('Sharpness:'));
  if (iSharp < 0) throw new Error('no Sharpness line');
  lines[iSharp] = 'Sharpness: draw every sprite fresh at the full 1280 by 1008 resolution as crisp finished game art: sharp hard-edged lineart and clean flat color fills with sharp edges between tones.';
  // 3: MINI last, right before Background
  const iMini = lines.findIndex(l => l.startsWith('Style: stylized "mini"'));
  if (iMini < 0) throw new Error('no MINI line');
  const [mini] = lines.splice(iMini, 1);
  const iBg = lines.findIndex(l => l.startsWith('Background:'));
  lines.splice(iBg, 0, mini!);
  return lines.join('\n');
}

const totalUsd = () => existsSync(join(HERE, 'cost.jsonl')) ? readFileSync(join(HERE, 'cost.jsonl'), 'utf8').trim().split('\n').filter(Boolean).reduce((t, l) => t + (JSON.parse(l).usd ?? 0), 0) : 0;

async function main() {
  const [run, v, n] = process.argv.slice(2) as [string, 'A' | 'B' | 'C' | 'D', string];
  const dry = process.argv.includes('--dry');
  const out = join(HERE, 'raw', run, `${v}${n}`); mkdirSync(out, { recursive: true });
  const prompt = variant(sheetOf(run), v);
  writeFileSync(join(out, 'prompt.txt'), prompt + '\n');
  if (dry) return;
  if (existsSync(join(out, 'sheet.png'))) { console.log('exists', out); return; }
  const spent = totalUsd();
  if (spent + 0.06 > BUDGET) throw new Error(`budget: $${spent.toFixed(3)} spent`);
  const key = readFileSync('/home/irvan/airaider/1/.env', 'utf8').match(/^OPENAI_API_KEY=(.*)$/m)![1]!.trim().replace(/^["']|["']$/g, '');
  const tmpl = readFileSync(v === 'C' ? T_FULL : v === 'D' ? T_MAG : T_HALF), splash = readFileSync(join(GEN, run, 'splash.png'));
  const t0 = Date.now();
  // D: editImage's own call with the background 'opaque' (E-0437 e0437.mts editOpaque)
  const r = await editImage(key, prompt, [tmpl, splash], '1280x1008', v === 'D' ? opaque : fetch, 300_000);
  writeFileSync(join(out, 'sheet.png'), r.png);
  const rec = { run, v, n, usd: +r.usd.toFixed(5), usage: r.usage, s: +((Date.now() - t0) / 1000).toFixed(1), at: new Date().toISOString() };
  appendFileSync(join(HERE, 'cost.jsonl'), JSON.stringify(rec) + '\n');
  console.log(JSON.stringify({ run, v, n, usd: rec.usd, s: rec.s, total: +(spent + r.usd).toFixed(4) }));
}
main().catch(e => { console.error(String(e?.message ?? e).replace(/sk-[A-Za-z0-9_-]+/g, 'sk-***')); process.exit(1); });
