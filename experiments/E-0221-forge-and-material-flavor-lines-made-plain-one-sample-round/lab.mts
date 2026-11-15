// E-0221: forge and material flavor lines after "a little wry" went (D-0636), on Sonnet as the game-AI stand-in (never OpenAI).
// Each kind's request from the game's own sample builder on seeds 1-8; one call each, single-shot, cached in raw/ (gitignored).
//   v5/node_modules/.bin/tsx experiments/E-0221-…/lab.mts
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { callClaude } from '../../v5/src/ai/claude';
import { promptFor } from '../../v5/src/ai/index';
import { sampleEntries } from '../../v5/src/cli/ai';
import { checkReply, type AiRequest } from '../../v5/src/engine';

const root = new URL('./', import.meta.url), ROUND = process.env.ROUND ?? '1';
for (const d of ['raw/', 'samples/']) mkdirSync(new URL(d, root), { recursive: true });
const cases: { id: string; req: AiRequest }[] = [];
for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) { const e = new Map(sampleEntries(seed)); for (const k of ['forge', 'material']) { const r = e.get(k); if (r) cases.push({ id: `${k}-s${seed}`, req: r }); } }
writeFileSync(new URL(`samples/prompts-round${ROUND}.txt`, root), cases.map(c => { const p = promptFor(c.req); return `######## ${c.id}\n=== system\n${p.system}\n\n=== user\n${p.user}\n`; }).join('\n'));
const outs = await Promise.all(cases.map(async c => {
  const path = new URL(`raw/sonnet-r${ROUND}-${c.id}.json`, root), p = promptFor(c.req);
  if (existsSync(path)) return (JSON.parse(readFileSync(path, 'utf8')) as { out: Record<string, unknown> | null }).out;
  try { const out = JSON.parse((await callClaude(p, 'sonnet', undefined, 180_000)).text) as Record<string, unknown>; writeFileSync(path, JSON.stringify({ out, prompt: p }, null, 2)); return out; }
  catch (e) { writeFileSync(path, JSON.stringify({ out: null, error: String(e) }, null, 2)); return null; }
}));
const rows = cases.map((c, i) => { const out = outs[i] ?? {}, k = checkReply(c.req, out); return { id: c.id, name: out.name, line: out.line, words: String(out.line ?? '').split(/\s+/).filter(Boolean).length, bad: k.bad }; });
writeFileSync(new URL(`samples/round${ROUND}.json`, root), JSON.stringify(rows, null, 2) + '\n');
writeFileSync(new URL(`samples/round${ROUND}.md`, root), [`# E-0221 round ${ROUND} (Sonnet stand-in)`, '', '| call | name | line | words | rejected |', '|---|---|---|---|---|', ...rows.map(r => `| ${r.id} | ${r.name} | ${r.line} | ${r.words} | ${r.bad.join(', ') || '-'} |`), ''].join('\n'));
console.log(rows.map(r => `${r.id}\t${r.name}\t${r.line}\t(${r.words})${r.bad.length ? ' BAD ' + r.bad.join(',') : ''}`).join('\n'));
