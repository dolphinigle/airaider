// E-0462: the wolfkin-man two-handed-heavy sheet in a 2x2x2x2 factorial (the in-game set art is E-0213 run wolf4's sheet).
//   P  prompt:     old = wolf4's exact input-prompt.txt (prompt-old.txt)       live = today's sheetPrompt for the same spec (prompt-live.txt)
//   T  template:   mag = wolf4's input-1-template.png (640x512 RGB on magenta), size 1280x1024
//                  tr  = v5/server/unitart/t-v76.png (640x504 RGBA, transparent), size 1280x1008
//   S  splash:     mag = wolf4's splash.png (1024 RGB on magenta)               tr = the same keyed to real alpha (keysplash.py)
//   B  background: tr = 'transparent' (as editImage)                           op = 'opaque'
// The call is v5/src/ai/images.ts editImage (gpt-image-2.5-sunburst, quality medium, png), with the form's background and size set.
//   v5/node_modules/.bin/tsx e0462.mts <P> <T> <S> <B> <sample>   -> raw/<cell>-<n>/sheet.png, prompt.txt; cost.jsonl
import { readFileSync, writeFileSync, mkdirSync, appendFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { editImage } from '../../v5/src/ai/images';

const HERE = dirname(fileURLToPath(import.meta.url));
const BUDGET = 2.20, PER_CALL = 0.05;
const totalUsd = () => existsSync(join(HERE, 'cost.jsonl')) ? readFileSync(join(HERE, 'cost.jsonl'), 'utf8').trim().split('\n').filter(Boolean).reduce((t, l) => t + (JSON.parse(l).usd ?? 0), 0) : 0;

async function main() {
  const [P, T, S, B, n] = process.argv.slice(2);
  if (!['old', 'live'].includes(P!) || !['mag', 'tr'].includes(T!) || !['mag', 'tr'].includes(S!) || !['tr', 'op'].includes(B!) || !n) throw new Error('usage: <old|live> <mag|tr> <mag|tr> <tr|op> <n>');
  const cell = `P_${P}-T_${T}-S_${S}-B_${B}`, out = join(HERE, 'raw', `${cell}-${n}`);
  mkdirSync(out, { recursive: true });
  const prompt = readFileSync(join(HERE, P === 'old' ? 'prompt-old.txt' : 'prompt-live.txt'), 'utf8').trimEnd();
  writeFileSync(join(out, 'prompt.txt'), prompt + '\n');
  if (existsSync(join(out, 'sheet.png'))) { console.log('exists', out); return; }
  const spent = totalUsd();
  if (spent + PER_CALL > BUDGET) throw new Error(`budget: $${spent.toFixed(3)} spent of $${BUDGET}`);
  const key = readFileSync('/home/irvan/airaider/1/.env', 'utf8').match(/^OPENAI_API_KEY=(.*)$/m)![1]!.trim().replace(/^["']|["']$/g, '');
  const tmpl = readFileSync(join(HERE, 'raw', 'inputs', T === 'mag' ? 't-mag.png' : 't-v76.png'));
  const splash = readFileSync(join(HERE, 'raw', 'inputs', S === 'mag' ? 's-mag.png' : 's-tr.png'));
  const size = T === 'mag' ? '1280x1024' : '1280x1008';
  const bg = B === 'tr' ? 'transparent' : 'opaque';
  const f: typeof fetch = (url, init) => { const fd = init!.body as FormData; fd.set('background', bg); return fetch(url, init); };
  const t0 = Date.now();
  const r = await editImage(key, prompt, [tmpl, splash], size, f, 300_000);
  writeFileSync(join(out, 'sheet.png'), r.png);
  const rec = { cell, P, T, S, B, n: +n, size, background: bg, usd: +r.usd.toFixed(5), usage: r.usage, s: +((Date.now() - t0) / 1000).toFixed(1), at: new Date().toISOString() };
  appendFileSync(join(HERE, 'cost.jsonl'), JSON.stringify(rec) + '\n');
  console.log(JSON.stringify({ cell, n, usd: rec.usd, out_tokens: r.usage?.output_tokens, s: rec.s, total: +(spent + r.usd).toFixed(4) }));
}
main().catch(e => { console.error(String(e?.message ?? e).replace(/sk-[A-Za-z0-9_-]+/g, 'sk-***')); process.exit(1); });
