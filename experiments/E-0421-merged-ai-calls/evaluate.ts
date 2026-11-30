// E-0421 step 4: the replies scored. Each answer is cut into its artifacts (a merged answer by merge.ts's split) and checked by the
// engine's own reply check (auditAi: the fields that would keep their fallback). Tokens counted one way for both: chars / 4 of system +
// user + schema in, of the answer out; Haiku's own usage beside it. Writes results.json and the blind judge packets judge/<group>.md
// with judge/key.json (A/B order by hash).
//   npx tsx experiments/E-0421-merged-ai-calls/evaluate.ts
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { auditAi } from '../../v5/src/engine/index';
import { hash } from '../../v5/src/engine/util';
import type { AiRequest, QuestReq, RunReq } from '../../v5/src/engine/types';
import type { Call } from './render';
import { endSplit, kindOf, recruitSplit, runSplit, startSplit } from './merge';

type S = Record<string, unknown>;
interface Reply { ms: number; tokensIn?: number; tokensOut?: number; listUsd?: number; text?: string; error?: string }
const here = dirname(fileURLToPath(import.meta.url));
const calls = JSON.parse(readFileSync(resolve(here, 'raw/calls.json'), 'utf8')) as Call[];
const replies = JSON.parse(readFileSync(resolve(here, 'raw/replies.json'), 'utf8')) as Record<string, Reply>;
const est = (n: number): number => Math.ceil(n / 4);

/** each call's artifacts: [request, its answer] */
function artifacts(c: Call, out: S | null): [AiRequest, S | null][] {
  if (c.mode === 'separate') return [[c.reqs[0]!, out]];
  if (!out) return c.reqs.map(r => [r, null]);
  if (c.group === 'run') { const x = runSplit(out); return [[c.reqs[0]!, x.before], [c.reqs[1]!, x.after]]; }
  if (c.group === 'end') { const x = endSplit(out); return c.reqs.length > 1 ? [[c.reqs[0]!, x.report], [c.reqs[1]!, x.moment]] : [[c.reqs[0]!, x.report]]; }
  if (c.group === 'start') { const xs = startSplit(out, c.reqs.length); return c.reqs.map((r, i) => [r, xs[i]!]); }
  const x = recruitSplit(out); return [[c.reqs[0]!, x.recruit], [c.reqs[1]!, x.abilities]];
}

const rows = calls.map(c => {
  const r = replies[c.id]!, p = c.prompt;
  let out: S | null = null, parseError = r?.error ?? '';
  if (r?.text) try { out = JSON.parse(r.text) as S; } catch (e) { parseError = String(e); }
  const arts = artifacts(c, out).map(([req, o]) => ({ id: req.id, kind: kindOf(req), out: o, rejected: o ? auditAi(req, o) : ['(no answer)'] }));
  return {
    id: c.id, group: c.group, bundle: c.bundle, mode: c.mode, ms: r?.ms ?? 0, error: parseError || undefined,
    estIn: est(p.system.length + p.user.length + JSON.stringify(p.schema).length), estOut: est(r?.text?.length ?? 0),
    haikuIn: r?.tokensIn ?? 0, haikuOut: r?.tokensOut ?? 0, kinds: c.reqs.map(kindOf), arts,
  };
});
writeFileSync(resolve(here, 'results.json'), JSON.stringify(rows, null, 1));

// ------------------------------------------------------------ summary per group: separate (summed over the bundle) vs merged
const groups = ['run', 'end', 'start', 'recruit'] as const;
for (const g of groups) {
  console.log(`\n== ${g}`);
  for (const b of [...new Set(rows.filter(r => r.group === g).map(r => r.bundle))]) {
    const sep = rows.filter(r => r.group === g && r.bundle === b && r.mode === 'separate'), mer = rows.find(r => r.group === g && r.bundle === b && r.mode === 'merged')!;
    const sum = (xs: typeof rows, k: 'estIn' | 'estOut' | 'haikuIn' | 'haikuOut'): number => xs.reduce((a, x) => a + x[k], 0);
    const bad = (xs: typeof rows): string => xs.flatMap(x => x.arts.flatMap(a => a.rejected.map(f => `${a.kind}.${f}`))).join(' ') || '-';
    console.log(`${b.padEnd(8)} sep ${sep.length} calls est ${sum(sep, 'estIn')}/${sum(sep, 'estOut')} haiku ${sum(sep, 'haikuIn')}/${sum(sep, 'haikuOut')} max ${Math.max(...sep.map(x => x.ms)) / 1000 | 0}s bad: ${bad(sep)}`);
    console.log(`${''.padEnd(8)} mer 1 call  est ${mer.estIn}/${mer.estOut} haiku ${mer.haikuIn}/${mer.haikuOut} ${mer.ms / 1000 | 0}s bad: ${bad([mer])}${mer.error ? ` ERROR ${mer.error}` : ''}`);
  }
}

// ------------------------------------------------------------ blind judge packets
mkdirSync(resolve(here, 'judge'), { recursive: true });
const key: Record<string, Record<string, 'separate' | 'merged'>> = {};
const J = (x: unknown): string => JSON.stringify(x);
/** the run's whole dialogue in one layout: intro, each step's before and after lines, the end lines */
function runView(before: S | null, after: S | null): string {
  const out: string[] = [], line = (xs: unknown): string => (Array.isArray(xs) ? xs.map(x => { const y = x as S; return `${y.speaker}: ${y.text} [${y.face}]`; }).join(' / ') : '(missing)');
  out.push(`intro: ${line(before?.intro)}`);
  const keys = [...new Set([...Object.keys(before ?? {}), ...Object.keys(after ?? {})].filter(k => /^n\d+$/.test(k)))].sort();
  for (const k of keys) {
    if (before?.[k]) out.push(`${k} before: ${line((before[k] as S).before)}`);
    if (after?.[k]) out.push(`${k} after: ${line((after[k] as S).after)}`);
  }
  out.push(`reward (end lines): ${Object.entries((after?.reward ?? {}) as S).map(([id, v]) => `${id}: ${(v as S).end} [${(v as S).face}]`).join(' / ') || '(missing)'}`);
  return out.join('\n');
}
for (const g of groups) {
  const md: string[] = [], bundles = [...new Set(rows.filter(r => r.group === g).map(r => r.bundle))];
  key[g] = {};
  let item = 0;
  for (const b of bundles) {
    const sep = rows.filter(r => r.group === g && r.bundle === b && r.mode === 'separate'), mer = rows.find(r => r.group === g && r.bundle === b && r.mode === 'merged')!;
    const sepArt = (kind: string, i = 0): S | null => sep.flatMap(x => x.arts).filter(a => a.kind === kind)[i]?.out ?? null;
    const merArt = (kind: string, i = 0): S | null => mer.arts.filter(a => a.kind === kind)[i]?.out ?? null;
    const items: { title: string; spec: string; sep: string; mer: string }[] = [];
    if (g === 'run') {
      const after = (calls.find(c => c.id === `${b}/separate-run-after`)!.reqs[0] as RunReq);
      items.push({ title: `the quest run's dialogue (${b})`, spec: `Rules: prompts/${b}/separate-run-before.txt (intro and before lines: said as each step is reached, before anyone knows how it goes) and prompts/${b}/separate-run-after.txt (after lines and end lines). What happened (the before lines must not reveal it):\n${after.after!.facts.join('\n')}\n${after.after!.end}`, sep: runView(sepArt('run'), sepArt('run-after')), mer: runView(merArt('run'), merArt('run-after')) });
    } else if (g === 'end') {
      items.push({ title: `the week report's remarks (${b})`, spec: `Rules and speakers: prompts/${b}/separate-report.txt`, sep: J(sepArt('report')), mer: J(merArt('report')) });
      if (sepArt('moment') || merArt('moment')) items.push({ title: `the moment of the week (${b})`, spec: `Rules: prompts/${b}/separate-moment.txt`, sep: J(sepArt('moment')), mer: J(merArt('moment')) });
    } else if (g === 'start') {
      const n = calls.find(c => c.id === `${b}/merged-start`)!.reqs.length;
      for (let i = 0; i < n; i++) items.push({ title: `quest card ${i + 1} (${b}; ${(calls.find(c => c.id === `${b}/merged-start`)!.reqs[i] as QuestReq).place})`, spec: `Rules and facts: prompts/${b}/separate-quest${i + 1}.txt`, sep: J(sepArt('quest', i)), mer: J(merArt('quest', i)) });
    } else {
      items.push({ title: `recruit card (${b})`, spec: `Rules and facts: prompts/${b}/separate-recruit.txt`, sep: J(sepArt('recruit')), mer: J(merArt('recruit')) });
      items.push({ title: `the same merc's fight picks and move name (${b})`, spec: `Rules and facts: prompts/${b}/separate-abilities.txt`, sep: J(sepArt('abilities')), mer: J(merArt('abilities')) });
    }
    for (const it of items) {
      item++;
      const flip = hash(`E-0421:${g}:${item}`) % 2 === 1, A = flip ? it.mer : it.sep, B = flip ? it.sep : it.mer;
      key[g]![`item${item}`] = flip ? 'merged' : 'separate'; // what A is
      md.push(`## Item ${item}: ${it.title}\n\n${it.spec}\n\n### A\n\n\`\`\`\n${A}\n\`\`\`\n\n### B\n\n\`\`\`\n${B}\n\`\`\`\n`);
    }
  }
  writeFileSync(resolve(here, `judge/${g}.md`), `# Blind judging: ${g}\n\nEach item shows two answers, A and B, to the same request. The rule files named are relative to experiments/E-0421-merged-ai-calls/.\n\n${md.join('\n')}`);
}
writeFileSync(resolve(here, 'judge/key.json'), JSON.stringify(key, null, 1));
