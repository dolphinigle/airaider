// E-0528 part B: each prompt kind × model × reasoning effort × 8 seeds through xAI's chat completions, as the game sends them (strict
// json_schema; the look writer json_object), checked by the engine's own checks. Logs calls.jsonl; raw answers in raw/.
import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fromAi } from '../../../v5/src/ai/prompts/common';
import { splitOut } from '../../../v5/src/ai';
import { auditAi } from '../../../v5/src/engine/text/ai';
import { build } from '../../../v5/src/unitart/build';
import { checkSpec } from '../../../v5/src/unitart/check';

const HERE = new URL('.', import.meta.url).pathname, KEY = process.env.XAI_KEY!;
const P = JSON.parse(readFileSync(HERE + 'raw/prompts.json', 'utf8')) as Record<string, any[]>;
const SETTINGS: [string, string | undefined, string[]][] = [['grok-4.3', undefined, ['report', 'run', 'chat', 'look']], ['grok-4.3', 'none', ['report', 'run', 'chat', 'look']],
  ['grok-4.7', undefined, ['report', 'run', 'chat', 'look']], ['grok-4.7', 'minimal', ['report', 'run', 'chat', 'look']], ['grok-4.3', 'low', ['look']]];
const kinds = (process.argv[2] ?? 'report,run,chat,look').split(',');
let spent = 0;
if (existsSync(HERE + 'calls.jsonl')) for (const l of readFileSync(HERE + 'calls.jsonl', 'utf8').split('\n').filter(Boolean)) spent += JSON.parse(l).usd ?? 0;
const jobs: (() => Promise<void>)[] = [];
// ONLY="kind:model:effort:n,...": just those cells, the first n seeds (the coordinator's $1.50 cap: the lowest efforts only, n small)
const ONLY = (process.env.ONLY ?? '').split(',').filter(Boolean).map(x => x.split(':'));
const CAP = Number(process.env.CAP ?? 4.5), CONC = Number(process.env.CONC ?? 4);
const cells: [string, string | undefined, string, number][] = ONLY.length ? ONLY.map(([k, m, e, n]) => [m!, e === 'default' ? undefined : e, k!, Number(n)])
  : SETTINGS.flatMap(([m, e, ks]) => ks.filter(k => kinds.includes(k)).map(k => [m, e, k, 8] as [string, string | undefined, string, number]));
for (const [model, effort, kind, n] of cells) for (const item of P[kind]!.slice(0, n)) {
  const tag = `${kind}-${model}-${effort ?? 'default'}-${item.seed}`;
  if (existsSync(`${HERE}raw/${tag}.txt`)) continue;
  jobs.push(async () => {
    if (spent > CAP) { console.log('cap reached, skip', tag); return; }
    const p = item.prompt, t0 = Date.now();
    const body: any = { model, messages: [{ role: 'system', content: p.system }, { role: 'user', content: p.user }],
      response_format: kind === 'look' ? { type: 'json_object' } : { type: 'json_schema', json_schema: { name: p.name, strict: true, schema: p.schema } } };
    if (effort) body.reasoning_effort = effort;
    const rec: any = { kind, model, effort: effort ?? 'default', seed: item.seed, ms: 0, tin: 0, tout: 0, treason: 0, usd: 0, parse: false, pass: false, bad: [] as string[] };
    let text = '';
    try {
      const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 240_000);
      const r = await fetch('https://api.x.ai/v1/chat/completions', { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${KEY}` }, body: JSON.stringify(body), signal: ctl.signal });
      clearTimeout(timer);
      const j: any = await r.json(); rec.ms = Date.now() - t0;
      const u = j.usage ?? {};
      Object.assign(rec, { tin: u.prompt_tokens ?? 0, tout: u.completion_tokens ?? 0, treason: u.completion_tokens_details?.reasoning_tokens ?? 0, usd: (u.cost_in_usd_ticks ?? 0) / 1e10, served: j.model });
      if (!r.ok) throw new Error(`xAI ${r.status}: ${JSON.stringify(j.error ?? j).slice(0, 200)}`);
      text = j.choices?.[0]?.message?.content ?? '';
      const parsed = JSON.parse(text);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('not an object');
      rec.parse = true;
      if (kind === 'look') {
        const b = build(item.input, item.deal, parsed), c = checkSpec(b.spec, item.deal);
        rec.bad = [...c.check.fallback.map((x: string) => `fallback:${x}`), ...c.check.errors_first.map((e: any) => `${e.slot}: ${e.msg}`)];
        rec.pass = c.check.fallback.length === 0; rec.errs = c.check.errors_first.length;
      } else {
        const outs = splitOut(item.reqs, fromAi(parsed, p.schema) as any);
        rec.bad = item.reqs.flatMap((q: any, i: number) => (outs[i] ? auditAi(q, outs[i]!) : ['(missing)']));
        rec.pass = rec.bad.length === 0;
      }
    } catch (e) { rec.error = String(e instanceof Error ? e.message : e).slice(0, 300); rec.ms ||= Date.now() - t0; }
    spent += rec.usd;
    writeFileSync(`${HERE}raw/${tag}.txt`, text);
    appendFileSync(HERE + 'calls.jsonl', JSON.stringify(rec) + '\n');
    console.log(tag, rec.parse ? (rec.pass ? 'PASS' : `bad ${rec.bad.length}`) : `FAIL ${rec.error}`, rec.ms, 'ms', rec.usd.toFixed(5), '$ total', spent.toFixed(3));
  });
}
console.log(jobs.length, 'calls; spent so far', spent.toFixed(3));
let i = 0; await Promise.all(Array.from({ length: CONC }, async () => { while (i < jobs.length) await jobs[i++]!(); }));
console.log('done; spent', spent.toFixed(3));
