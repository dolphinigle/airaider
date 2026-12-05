// E-0462 follow-up (magenta, no effects drawn): mag.mts with the no-effects prompts (nfprompt.py). Every call: images/edits through
//   v5/src/ai/images.ts editImage (gpt-image-2.5-sunburst, medium, png), size 1280x1008, the form's background set to 'opaque'.
//   WN  wolfkin: [t-K-mag (t-v76, magenta cells), s-tr]           prompt raw/noeffects/prompts/wolfkin.txt
//   XN  southerner woman m17: [t-K-mag, m17 splash (RGBA)]       prompt raw/noeffects/prompts/woman.txt
//   v5/node_modules/.bin/tsx nf.mts <V> <n>   -> raw/noeffects/<V>-<n>/sheet.png, prompt.txt; cost-noeffects.jsonl (budget $0.20)
import { readFileSync, writeFileSync, mkdirSync, appendFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { editImage } from '../../v5/src/ai/images';

const HERE = dirname(fileURLToPath(import.meta.url));
const BUDGET = 0.20, PER_CALL = 0.045;
const COST = join(HERE, 'cost-noeffects.jsonl');
const IN = join(HERE, 'raw', 'magenta', 'inputs'), PR = join(HERE, 'raw', 'noeffects', 'prompts');
const M17 = '/home/irvan/airaider/1/v5/public/img/gen/m17-mx6cg20h/splash.png';
const S_TR = join(HERE, 'raw', 'inputs', 's-tr.png');
const SPEC: Record<string, { imgs: string[]; prompt: string }> = {
  WN: { imgs: [join(IN, 't-K-mag.png'), S_TR], prompt: 'wolfkin' },
  XN: { imgs: [join(IN, 't-K-mag.png'), M17], prompt: 'woman' },
};
const totalUsd = () => existsSync(COST) ? readFileSync(COST, 'utf8').trim().split('\n').filter(Boolean).reduce((t, l) => t + (JSON.parse(l).usd ?? 0), 0) : 0;

async function main() {
  const [V, n] = process.argv.slice(2);
  const sp = SPEC[V!];
  if (!sp || !n) throw new Error(`usage: <${Object.keys(SPEC).join('|')}> <n>`);
  const id = `${V}-${n}`, out = join(HERE, 'raw', 'noeffects', id);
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
