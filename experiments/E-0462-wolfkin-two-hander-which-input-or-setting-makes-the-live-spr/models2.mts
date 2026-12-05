// E-0462 follow-up (the other 2.5/2.6 models): today's live wolfkin two-hander call exactly (prompt-live.txt, template raw/inputs/t-v76.png,
//   splash raw/inputs/s-tr.png, quality medium, png, 1280x1008, background transparent) through v5/src/ai/images.ts editImage, only the
//   model switched. V: F25 = gpt-image-2.5-flare, S26 = gpt-image-2.6-sunburst, F26 = gpt-image-2.6-flare; a trailing 'op' (F25op, ...)
//   sends background opaque (only if the model refuses transparent).
//   v5/node_modules/.bin/tsx models2.mts <V> <n>   -> raw/models2/<V>-<n>/sheet.png, prompt.txt, reply.json (the reply minus the image);
//   cost-models2.jsonl (dollars by images.ts imageUsd: $5/M text in, $8/M image in, $30/M out; E-0206 r6: the same rates for 2.5 and 2.6)
import { readFileSync, writeFileSync, mkdirSync, appendFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { editImage, imageUsd } from '../../v5/src/ai/images';

const HERE = dirname(fileURLToPath(import.meta.url));
const MODELS: Record<string, string> = { F25: 'gpt-image-2.5-flare', S26: 'gpt-image-2.6-sunburst', F26: 'gpt-image-2.6-flare' };
const BUDGET = 0.40;
const COST = join(HERE, 'cost-models2.jsonl');
const recs = () => existsSync(COST) ? readFileSync(COST, 'utf8').trim().split('\n').filter(Boolean).map(l => JSON.parse(l)) : [];

async function main() {
  const [V, n] = process.argv.slice(2);
  const base = V!.replace(/op$/, ''), model = MODELS[base];
  if (!model || !n) throw new Error('usage: <F25|S26|F26>[op] <n>');
  const bg = V!.endsWith('op') ? 'opaque' : 'transparent';
  const id = `${V}-${n}`, out = join(HERE, 'raw', 'models2', id);
  mkdirSync(out, { recursive: true });
  const prompt = readFileSync(join(HERE, 'prompt-live.txt'), 'utf8').trimEnd();
  writeFileSync(join(out, 'prompt.txt'), prompt + '\n');
  if (existsSync(join(out, 'sheet.png'))) { console.log('exists', out); return; }
  const R = recs(), spent = R.reduce((t, r) => t + (r.usd ?? 0), 0);
  // the next call's cost: the dearest earlier call of this model version (2.5 or 2.6), else E-0206's 2.6 medium scaled to this size
  const same = R.filter(r => !r.error && r.model.slice(0, 15) === model.slice(0, 15)).map(r => r.usd);
  const est = same.length ? Math.max(...same) : (model.includes('2.6') ? 0.09 : 0.045);
  if (spent + est > BUDGET) throw new Error(`budget: $${spent.toFixed(3)} spent + ~$${est.toFixed(3)} > $${BUDGET}`);
  const key = readFileSync('/home/irvan/airaider/1/.env', 'utf8').match(/^OPENAI_API_KEY=(.*)$/m)![1]!.trim().replace(/^["']|["']$/g, '');
  const tmpl = readFileSync(join(HERE, 'raw', 'inputs', 't-v76.png'));
  const splash = readFileSync(join(HERE, 'raw', 'inputs', 's-tr.png'));
  const size = '1280x1008';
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
    appendFileSync(COST, JSON.stringify({ id, V, n: +n, model, size, background: bg, usd: +imageUsd((reply as { usage?: never }).usage).toFixed(5), error: true, at: new Date().toISOString() }) + '\n');
    throw e;
  }
}
main().catch(e => { console.error(String(e?.message ?? e).replace(/sk-[A-Za-z0-9_-]+/g, 'sk-***')); process.exit(1); });
