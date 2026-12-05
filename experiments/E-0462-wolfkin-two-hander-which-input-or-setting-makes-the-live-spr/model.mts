// E-0462 follow-up (model): today's live wolfkin two-hander call (prompt-live.txt, template raw/inputs/t-v76.png, splash
//   raw/inputs/s-tr.png, quality medium, png, 1280x1008) through v5/src/ai/images.ts editImage, the model switched to the API's
//   gpt-image-2 (not 2.5-sunburst). V = G: background transparent; Gop: opaque (only if the API refuses transparent).
//   v5/node_modules/.bin/tsx model.mts <G|Gop> <n>   -> raw/model/<V>-<n>/sheet.png, prompt.txt, reply.json (the reply minus the image);
//   cost-model.jsonl (dollars by images.ts imageUsd: $5/M text in, $8/M image in, $30/M out, the same for gpt-image-2 per E-0206)
import { readFileSync, writeFileSync, mkdirSync, appendFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { editImage, imageUsd } from '../../v5/src/ai/images';

const HERE = dirname(fileURLToPath(import.meta.url));
const BUDGET = 0.35, PER_CALL = 0.15;  // gpt-image-2 medium: E-0206 measured 1756 out tokens at 1024x1024 ($0.053 out alone)
const COST = join(HERE, 'cost-model.jsonl');
const totalUsd = () => existsSync(COST) ? readFileSync(COST, 'utf8').trim().split('\n').filter(Boolean).reduce((t, l) => t + (JSON.parse(l).usd ?? 0), 0) : 0;

async function main() {
  const [V, n] = process.argv.slice(2);
  if (!['G', 'Gop'].includes(V!) || !n) throw new Error('usage: <G|Gop> <n>');
  const id = `${V}-${n}`, out = join(HERE, 'raw', 'model', id);
  mkdirSync(out, { recursive: true });
  const prompt = readFileSync(join(HERE, 'prompt-live.txt'), 'utf8').trimEnd();
  writeFileSync(join(out, 'prompt.txt'), prompt + '\n');
  if (existsSync(join(out, 'sheet.png'))) { console.log('exists', out); return; }
  const spent = totalUsd();
  if (spent + PER_CALL > BUDGET) throw new Error(`budget: $${spent.toFixed(3)} spent of $${BUDGET}`);
  const key = readFileSync('/home/irvan/airaider/1/.env', 'utf8').match(/^OPENAI_API_KEY=(.*)$/m)![1]!.trim().replace(/^["']|["']$/g, '');
  const tmpl = readFileSync(join(HERE, 'raw', 'inputs', 't-v76.png'));
  const splash = readFileSync(join(HERE, 'raw', 'inputs', 's-tr.png'));
  const size = '1280x1008', bg = V === 'G' ? 'transparent' : 'opaque', model = 'gpt-image-2';
  let reply: Record<string, unknown> = {};
  const f: typeof fetch = async (url, init) => {
    const fd = init!.body as FormData; fd.set('model', model); fd.set('background', bg);
    const r = await fetch(url, init);
    const j = await r.clone().json().catch(() => ({})) as Record<string, unknown>;
    reply = { status: r.status, ...Object.fromEntries(Object.entries(j).filter(([k]) => k !== 'data')),
      data: Array.isArray(j.data) ? (j.data as Record<string, unknown>[]).map(d => Object.fromEntries(Object.entries(d).filter(([k]) => k !== 'b64_json'))) : undefined };
    return r;
  };
  const t0 = Date.now();
  try {
    const r = await editImage(key, prompt, [tmpl, splash], size, f, 600_000);
    writeFileSync(join(out, 'sheet.png'), r.png);
    writeFileSync(join(out, 'reply.json'), JSON.stringify(reply, null, 1));
    const rec = { id, V, n: +n, model, size, quality: 'medium', background: bg, usd: +r.usd.toFixed(5), usage: r.usage, s: +((Date.now() - t0) / 1000).toFixed(1), at: new Date().toISOString() };
    appendFileSync(COST, JSON.stringify(rec) + '\n');
    console.log(JSON.stringify({ id, usd: rec.usd, usage: r.usage, s: rec.s, total: +(spent + r.usd).toFixed(4), reply }));
  } catch (e) {
    writeFileSync(join(out, 'error.json'), JSON.stringify({ error: String((e as Error)?.message ?? e).replace(/sk-[A-Za-z0-9_-]+/g, 'sk-***'), reply, at: new Date().toISOString() }, null, 1));
    // a refused call bills nothing; record it at $0 with its usage if any
    appendFileSync(COST, JSON.stringify({ id, V, n: +n, model, size, background: bg, usd: +imageUsd((reply as { usage?: never }).usage).toFixed(5), error: true, at: new Date().toISOString() }) + '\n');
    throw e;
  }
}
main().catch(e => { console.error(String(e?.message ?? e).replace(/sk-[A-Za-z0-9_-]+/g, 'sk-***')); process.exit(1); });
