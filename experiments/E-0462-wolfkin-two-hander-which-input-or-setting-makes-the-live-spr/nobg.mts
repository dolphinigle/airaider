// E-0462 follow-up (no background words): today's live wolfkin two-hander call with every background / transparency / backdrop /
//   cut-out phrase removed from the prompt (prompt-nobg.txt, made from prompt-live.txt), the API flag alone carrying transparency.
//   Template raw/inputs/t-v76.png, splash raw/inputs/s-tr.png, size 1280x1008, through v5/src/ai/images.ts editImage
//   (gpt-image-2.5-sunburst, medium, png); background flag per run: N = transparent, Nop = opaque.
//   v5/node_modules/.bin/tsx nobg.mts <N|Nop> <n>   -> raw/nobg/<V>-<n>/sheet.png, prompt.txt; cost-nobg.jsonl
import { readFileSync, writeFileSync, mkdirSync, appendFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { editImage } from '../../v5/src/ai/images';

const HERE = dirname(fileURLToPath(import.meta.url));
const BUDGET = 0.30, PER_CALL = 0.05;
const COST = join(HERE, 'cost-nobg.jsonl');
const totalUsd = () => existsSync(COST) ? readFileSync(COST, 'utf8').trim().split('\n').filter(Boolean).reduce((t, l) => t + (JSON.parse(l).usd ?? 0), 0) : 0;

async function main() {
  const [V, n] = process.argv.slice(2);
  if (!['N', 'Nop'].includes(V!) || !n) throw new Error('usage: <N|Nop> <n>');
  const id = `${V}-${n}`, out = join(HERE, 'raw', 'nobg', id);
  mkdirSync(out, { recursive: true });
  const prompt = readFileSync(join(HERE, 'prompt-nobg.txt'), 'utf8').trimEnd();
  writeFileSync(join(out, 'prompt.txt'), prompt + '\n');
  if (existsSync(join(out, 'sheet.png'))) { console.log('exists', out); return; }
  const spent = totalUsd();
  if (spent + PER_CALL > BUDGET) throw new Error(`budget: $${spent.toFixed(3)} spent of $${BUDGET}`);
  const key = readFileSync('/home/irvan/airaider/1/.env', 'utf8').match(/^OPENAI_API_KEY=(.*)$/m)![1]!.trim().replace(/^["']|["']$/g, '');
  const tmpl = readFileSync(join(HERE, 'raw', 'inputs', 't-v76.png'));
  const splash = readFileSync(join(HERE, 'raw', 'inputs', 's-tr.png'));
  const size = '1280x1008', bg = V === 'N' ? 'transparent' : 'opaque';
  const f: typeof fetch = (url, init) => { const fd = init!.body as FormData; fd.set('background', bg); return fetch(url, init); };
  const t0 = Date.now();
  const r = await editImage(key, prompt, [tmpl, splash], size, f, 300_000);
  writeFileSync(join(out, 'sheet.png'), r.png);
  const rec = { id, V, n: +n, size, background: bg, usd: +r.usd.toFixed(5), usage: r.usage, s: +((Date.now() - t0) / 1000).toFixed(1), at: new Date().toISOString() };
  appendFileSync(COST, JSON.stringify(rec) + '\n');
  console.log(JSON.stringify({ id, usd: rec.usd, in_tokens: r.usage?.input_tokens, out_tokens: r.usage?.output_tokens, s: rec.s, total: +(spent + r.usd).toFixed(4) }));
}
main().catch(e => { console.error(String(e?.message ?? e).replace(/sk-[A-Za-z0-9_-]+/g, 'sk-***')); process.exit(1); });
