// E-0462 follow-up (very sharp templates): today's live wolfkin two-hander call with only the template (the first input image) varied.
//   K = t-v76.png (640x504) with prompt-live.txt; L = t-L.png, M = t-M.png (1280x1008, sharptpl.py) with prompt-full.txt (the first line
//   says the sheet is at full size, no "scale it up"; nothing else changed). Splash raw/inputs/s-tr.png (as the live cells), size
//   1280x1008, background transparent, through v5/src/ai/images.ts editImage (gpt-image-2.5-sunburst, medium, png).
//   v5/node_modules/.bin/tsx sharp.mts <K|L|M> <n>   -> raw/sharp/<T>-<n>/sheet.png, prompt.txt; cost-sharp.jsonl
import { readFileSync, writeFileSync, mkdirSync, appendFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { editImage } from '../../v5/src/ai/images';

const HERE = dirname(fileURLToPath(import.meta.url));
const BUDGET = 0.90, PER_CALL = 0.06;
const COST = join(HERE, 'cost-sharp.jsonl');
const totalUsd = () => existsSync(COST) ? readFileSync(COST, 'utf8').trim().split('\n').filter(Boolean).reduce((t, l) => t + (JSON.parse(l).usd ?? 0), 0) : 0;

async function main() {
  const [T, n] = process.argv.slice(2);
  if (!['K', 'L', 'M'].includes(T!) || !n) throw new Error('usage: <K|L|M> <n>');
  const id = `${T}-${n}`, out = join(HERE, 'raw', 'sharp', id);
  mkdirSync(out, { recursive: true });
  const prompt = readFileSync(join(HERE, T === 'K' ? 'prompt-live.txt' : 'prompt-full.txt'), 'utf8').trimEnd();
  writeFileSync(join(out, 'prompt.txt'), prompt + '\n');
  if (existsSync(join(out, 'sheet.png'))) { console.log('exists', out); return; }
  const spent = totalUsd();
  if (spent + PER_CALL > BUDGET) throw new Error(`budget: $${spent.toFixed(3)} spent of $${BUDGET}`);
  const key = readFileSync('/home/irvan/airaider/1/.env', 'utf8').match(/^OPENAI_API_KEY=(.*)$/m)![1]!.trim().replace(/^["']|["']$/g, '');
  const tmpl = readFileSync(join(HERE, 'raw', 'sharp', 'inputs', `t-${T}.png`));
  const splash = readFileSync(join(HERE, 'raw', 'inputs', 's-tr.png'));
  const size = '1280x1008', bg = 'transparent';
  const f: typeof fetch = (url, init) => { const fd = init!.body as FormData; fd.set('background', bg); return fetch(url, init); };
  const t0 = Date.now();
  const r = await editImage(key, prompt, [tmpl, splash], size, f, 300_000);
  writeFileSync(join(out, 'sheet.png'), r.png);
  const rec = { id, T, n: +n, size, background: bg, usd: +r.usd.toFixed(5), usage: r.usage, s: +((Date.now() - t0) / 1000).toFixed(1), at: new Date().toISOString() };
  appendFileSync(COST, JSON.stringify(rec) + '\n');
  console.log(JSON.stringify({ id, usd: rec.usd, in_tokens: r.usage?.input_tokens, out_tokens: r.usage?.output_tokens, s: rec.s, total: +(spent + r.usd).toFixed(4) }));
}
main().catch(e => { console.error(String(e?.message ?? e).replace(/sk-[A-Za-z0-9_-]+/g, 'sk-***')); process.exit(1); });
