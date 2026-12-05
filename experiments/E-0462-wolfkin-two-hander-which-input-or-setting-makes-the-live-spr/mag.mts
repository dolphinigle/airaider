// E-0462 follow-up (magenta with black outlines, template M): the designer keeps gpt-image-2.5 at medium, opaque on magenta, with a
//   bold black outline line so the key is a hard contrast. Every call: images/edits through v5/src/ai/images.ts editImage
//   (gpt-image-2.5-sunburst, medium, png), size 1280x1008, the form's background set to 'opaque'. Prompts raw/magenta/prompts/
//   (magprompt.py), templates raw/magenta/inputs/ (magtpl.py). Splash inputs transparent, as the live call sends them.
//   PH  the neutral placeholder: [t-K-mag]                       prompt PH
//   WM  wolfkin, template M:  [t-M-mag, s-tr]                    prompt W-full
//   WK  wolfkin, t-v76 (control): [t-K-mag, s-tr]                prompt W-half
//   WP  wolfkin, template P:  [t-P-mag, s-tr]                    prompt W-full
//   XP  southerner woman m17, template P: [t-P-mag, m17 splash]  prompt X-full
//   XM  southerner woman m17, template M: [t-M-mag, m17 splash]  prompt X-full
//   v5/node_modules/.bin/tsx mag.mts <V> <n>   -> raw/magenta/<V>-<n>/sheet.png, prompt.txt; cost-magenta.jsonl
import { readFileSync, writeFileSync, mkdirSync, appendFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { editImage } from '../../v5/src/ai/images';

const HERE = dirname(fileURLToPath(import.meta.url));
const BUDGET = 0.45, PER_CALL = 0.045;
const COST = join(HERE, 'cost-magenta.jsonl');
const IN = join(HERE, 'raw', 'magenta', 'inputs'), PR = join(HERE, 'raw', 'magenta', 'prompts');
const M17 = '/home/irvan/airaider/1/v5/public/img/gen/m17-mx6cg20h/splash.png';
const S_TR = join(HERE, 'raw', 'inputs', 's-tr.png');
const SPEC: Record<string, { imgs: string[]; prompt: string }> = {
  PH: { imgs: [join(IN, 't-K-mag.png')], prompt: 'PH' },
  WM: { imgs: [join(IN, 't-M-mag.png'), S_TR], prompt: 'W-full' },
  WK: { imgs: [join(IN, 't-K-mag.png'), S_TR], prompt: 'W-half' },
  WP: { imgs: [join(IN, 't-P-mag.png'), S_TR], prompt: 'W-full' },
  XP: { imgs: [join(IN, 't-P-mag.png'), M17], prompt: 'X-full' },
  XM: { imgs: [join(IN, 't-M-mag.png'), M17], prompt: 'X-full' },
};
const totalUsd = () => existsSync(COST) ? readFileSync(COST, 'utf8').trim().split('\n').filter(Boolean).reduce((t, l) => t + (JSON.parse(l).usd ?? 0), 0) : 0;

async function main() {
  const [V, n] = process.argv.slice(2);
  const sp = SPEC[V!];
  if (!sp || !n) throw new Error(`usage: <${Object.keys(SPEC).join('|')}> <n>`);
  const id = `${V}-${n}`, out = join(HERE, 'raw', 'magenta', id);
  mkdirSync(out, { recursive: true });
  const prompt = readFileSync(join(PR, `${sp.prompt}.txt`), 'utf8').trimEnd();
  writeFileSync(join(out, 'prompt.txt'), prompt + '\n');
  if (existsSync(join(out, 'sheet.png'))) { console.log('exists', out); return; }
  const spent = totalUsd();
  if (spent + PER_CALL > BUDGET) throw new Error(`budget: $${spent.toFixed(3)} spent of $${BUDGET}`);
  const key = readFileSync('/home/irvan/airaider/1/.env', 'utf8').match(/^OPENAI_API_KEY=(.*)$/m)![1]!.trim().replace(/^["']|["']$/g, '');
  const imgs = sp.imgs.map(p => readFileSync(p));
  const size = '1280x1008', bg = 'opaque';
  const f: typeof fetch = (url, init) => { const fd = init!.body as FormData; fd.set('background', bg); return fetch(url, init); };
  const t0 = Date.now();
  const r = await editImage(key, prompt, imgs, size, f, 300_000);
  writeFileSync(join(out, 'sheet.png'), r.png);
  const rec = { id, V, n: +n, inputs: sp.imgs.map(p => p.split('/').pop()), prompt: sp.prompt, size, background: bg, usd: +r.usd.toFixed(5), usage: r.usage, s: +((Date.now() - t0) / 1000).toFixed(1), at: new Date().toISOString() };
  appendFileSync(COST, JSON.stringify(rec) + '\n');
  console.log(JSON.stringify({ id, usd: rec.usd, in_tokens: r.usage?.input_tokens, out_tokens: r.usage?.output_tokens, s: rec.s, total: +(spent + r.usd).toFixed(4) }));
}
main().catch(e => { console.error(String(e?.message ?? e).replace(/sk-[A-Za-z0-9_-]+/g, 'sk-***')); process.exit(1); });
