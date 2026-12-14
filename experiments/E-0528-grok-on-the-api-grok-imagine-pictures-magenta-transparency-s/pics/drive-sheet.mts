// E-0528 part A: the game's own regenerate (server/unitart.ts) with the Grok image AI: splash on a set merc's kept look, then the sheet on
// that Grok splash. Every xAI call is logged to calls.jsonl through a wrapped fetch (its real cost_in_usd_ticks, the pixels and format).
import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { execSync } from 'node:child_process';
import { regenerate } from '/home/irvan/airaider/4/v5/server/unitart.ts';
const HERE = new URL('.', import.meta.url).pathname, LOG = join(HERE, 'calls.jsonl'), DIR = join(HERE, 'raw', 'runs');
mkdirSync(DIR, { recursive: true });
const xaiKey = execSync('grep "^XAI_API_KEY=" ~/airaider/1/.env | cut -d= -f2-', { encoding: 'utf8' }).trim();
const spent = (): number => { try { return execSync(`python3 -c "import json;print(sum(json.loads(l).get('usd') or 0 for l in open('${LOG}')))"`, { encoding: 'utf8' }) as unknown as number; } catch { return 0; } };
const dims = (b: Buffer): { fmt: string; w: number; h: number } => {
  if (b[0] === 0x89) return { fmt: 'PNG', w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
  for (let i = 2; i < b.length - 9;) { if (b[i] !== 0xff) { i++; continue; } const m = b[i + 1]!; if (m >= 0xc0 && m <= 0xc3) return { fmt: 'JPEG', h: b.readUInt16BE(i + 5), w: b.readUInt16BE(i + 7) }; i += 2 + b.readUInt16BE(i + 2); }
  return { fmt: '?', w: 0, h: 0 };
};
const tagNow = { v: '' };
const wrapped: typeof fetch = async (url, init) => {
  const t0 = Date.now(), body = JSON.parse(String(init?.body ?? '{}'));
  const r = await fetch(url, init), txt = await r.text();
  const rec: Record<string, unknown> = { tag: tagNow.v, part: 'pipeline', ep: String(url).split('/').pop(), params: Object.fromEntries(Object.entries(body).filter(([k]) => !['prompt', 'image', 'images', 'response_format'].includes(k))),
    prompt: String(body.prompt ?? '').slice(0, 120), inputs: Array.isArray(body.images) ? body.images.length : body.image ? 1 : 0, status: r.status, secs: (Date.now() - t0) / 1000 };
  try { const j = JSON.parse(txt); if (!r.ok) { rec.error = txt.slice(0, 400); rec.usd = 0; } else { rec.usd = (j.usage?.cost_in_usd_ticks ?? 0) / 1e10; const b = Buffer.from(j.data[0].b64_json, 'base64'); Object.assign(rec, dims(b), { bytes: b.length }); } } catch { rec.error = txt.slice(0, 200); }
  appendFileSync(LOG, JSON.stringify(rec) + '\n');
  return new Response(txt, { status: r.status, headers: r.headers });
};
const MERCS = [
  { set: 'img/units/westerner-woman/two-handed-heavy', input: { id: 'ww', name: 'Wynne', race: 'westerner', gender: 'woman', weapon: 'greatsword', heightCm: 174 } },
  { set: 'img/units/catkin-man/polearm', input: { id: 'cm', name: 'Tomas', race: 'catfolk', gender: 'man', weapon: 'halberd', heightCm: 180 } },
  { set: 'img/units/dragonkin-woman/single-weapon', input: { id: 'dw', name: 'Sarra', race: 'dragonkin', gender: 'woman', weapon: 'sabre', heightCm: 176 } },
];
const GENS = {
  'v1-1k': { provider: 'grok', model: 'grok-imagine-image', resolution: '1k' },
  'v2med-1k': { provider: 'grok', model: 'grok-imagine-image-2.0', resolution: '1k' },
  'v2med-2k': { provider: 'grok', model: 'grok-imagine-image-2.0', resolution: '2k' },
} as const;
const base = (m: typeof MERCS[number]) => ({ background: 'Sellsword', styles: ['Two-handed'], battle: ['Melee'], traits: [], personality: [], archetypes: [], persona: '', bio: '', workSkills: ['Smithing'], body: 'athletic', job: 'Smithing', ...m.input });
const env = { ...process.env, AIRAIDER_VISION: 'haiku' };
const out: Record<string, unknown>[] = [];
const done = JSON.parse((await import('node:fs')).readFileSync(join(HERE, 'runs-splash.json'), 'utf8')) as { merc: string; gen: string; run?: string; flags?: string[] }[];
const want = (process.argv[3] ?? 'ww,cm').split(','), gens = (process.argv[4] ?? 'v1-1k,v2med-1k').split(',');
for (const d of done) {
  if (!d.run || !want.includes(d.merc) || !gens.includes(d.gen)) continue;
  const m = MERCS.find(x => x.input.id === d.merc)!, gen = (GENS as any)[d.gen], name = d.run.split('/').pop()!;
  const look = JSON.parse((await import('node:fs')).readFileSync(join(d.run, 'look.json'), 'utf8')).look;
  const art = { base: `img/gen/${name}/u`, drawnCm: m.input.heightCm, week: 0, checks: { ok: !(d.flags ?? []).length, flags: d.flags ?? [] }, costUsd: 0, splashOnly: true };
  tagNow.v = `${d.merc}-${d.gen}-sheet`;
  const t2 = Date.now();
  try {
    const s = await regenerate(base(m) as any, { key: 'unused', dir: DIR, part: 'sheet', current: { art: art as any, look }, gen, xaiKey, fetch: wrapped, env, cutFlags: ['--no-fx'], seed: 7 });
    const row = { merc: d.merc, gen: d.gen, part: 'sheet', run: s.run, flags: s.art?.checks.flags, secs: (Date.now() - t2) / 1000 };
    out.push(row); console.log(JSON.stringify(row));
  } catch (e) { const row = { merc: d.merc, gen: d.gen, part: 'sheet', error: String(e).slice(0, 500) }; out.push(row); console.log(JSON.stringify(row)); }
}
writeFileSync(join(HERE, 'runs-sheet.json'), JSON.stringify(out, null, 1));
