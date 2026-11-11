// E-0195 round 2: the D-0548 addendum (persona states the traits' attitude unsoftened; rare engine-dealt speech quirks), new prompts
// only, Haiku and Sonnet, single-shot (cached in raw/r2-*, never re-rolled).
//   v5/node_modules/.bin/tsx experiments/E-0195-…/lab2.mts
// Situations (hard-coded): the same 20 recruits as round 1 (starters of seeds 101-107; 17 of 20 carry a negative trait), with a quirk
// fixed on r05, r12 and r19 and none on the rest; 7 quest runs (seeds 301-307) and 7 report weeks so that each quirk merc is in 3 of each,
// beside mercs without a quirk. The report bracket keeps the quirk by the engine's own rule (hash of seed 1, the week and the id).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { callClaude } from '../../v5/src/ai/claude';
import type { AiPrompt } from '../../v5/src/ai/types';
import { recruitPrompt } from '../../v5/src/ai/prompts/recruit';
import { reportPrompt } from '../../v5/src/ai/prompts/report';
import { runPrompt } from '../../v5/src/ai/prompts/run';
import { aiRequests, checkReply, newGame, type RecruitReq, type ReportReq, type RunReq } from '../../v5/src/engine';
import { P } from '../../v5/src/engine/params';
import { startRun } from '../../v5/src/engine/quest';
import { shortUtterance } from '../../v5/src/engine/quest/dialogue';
import { QUIRKS } from '../../v5/src/engine/text/atoms';
import { quirkSpeech } from '../../v5/src/engine/text';
import { hash } from '../../v5/src/engine/util';

const root = new URL('./', import.meta.url);
for (const d of ['raw/', 'samples/']) mkdirSync(new URL(d, root), { recursive: true });
const save = (name: string, data: unknown): void => writeFileSync(new URL(name, root), JSON.stringify(data, null, 2) + '\n');
const MODELS = ['haiku', 'sonnet'] as const;
// PREFIX=r2fix: the one fix round (the quirk sentences of run.ts and recruit.ts); a recruit without a quirk has the same prompt, so its
// round-2 answer is copied in, not called again
const PREFIX = process.env.PREFIX ?? 'r2';
// PREFIX=r3: round 3 (persona line with a flaw, 180 characters; the run call's quirk gate, engine quirkSpeech, one quest in quirkEvery)
const RUN_GATE = PREFIX === 'r3';
type Model = typeof MODELS[number];
const NEGATIVE = new Set(['Craven', 'Wrathful', 'Proud', 'Reckless', 'Cruel', 'Fickle', 'Cynical', 'Lustful', 'Deceitful', 'Greedy', 'Lazy']);
const QUIRK_OF: Record<string, string> = { r05: QUIRKS[4]!, r12: QUIRKS[0]!, r19: QUIRKS[3]! }; // own name, ", friend", "boss"
const R = (i: number): string => `r${String(i + 1).padStart(2, '0')}`;
const idx = (id: string): number => Number(id.slice(1)) - 1;

const recruits: { id: string; req: RecruitReq; personality: string[] }[] = [];
for (const seed of [101, 102, 103, 104, 105, 106, 107]) {
  const s = newGame({ seed });
  for (const r of aiRequests(s).filter((x): x is RecruitReq => x.kind === 'recruit')) {
    const m = s.roster.mercs.find(x => x.id === r.ref)!, id = R(recruits.length), { quirk: _dealt, ...rest } = r;
    recruits.push({ id, req: { ...rest, id: `recruit:s${seed}:${r.ref}`, ...(QUIRK_OF[id] ? { quirk: QUIRK_OF[id] } : {}) }, personality: m.traits.filter(t => t.kind === 'personality').map(t => t.name) });
  }
}
recruits.length = 20;
const REPORTS: { week: number; speakers: [string, string][] }[] = [
  { week: 1, speakers: [['r05', 'won the job: Clear the river ford'], ['r02', 'won the job: Clear the river ford']] },
  { week: 2, speakers: [['r05', 'came home hurt (deep cut) from Secure the ash woods'], ['r12', 'failed the job: Secure the ash woods'], ['r06', 'had a quiet week at the base']] },
  { week: 3, speakers: [['r05', 'is ready to grow stronger'], ['r13', 'worked at the Smithy, making iron and tools']] },
  { week: 4, speakers: [['r12', 'won the job: Rats at the Ford'], ['r15', 'had a quiet week at the base']] },
  { week: 5, speakers: [['r12', 'is ready to grow stronger'], ['r19', 'barely lived through the job: Hunt in the sunken chapel'], ['r18', 'went without food this week']] },
  { week: 6, speakers: [['r19', 'came home hurt (broken arm) from Break the bandit camp'], ['r20', 'won the job: Break the bandit camp']] },
  { week: 7, speakers: [['r19', 'had a quiet week at the base'], ['r11', 'worked at the Mine, making stone and ore'], ['r17', 'pulled back from the job: Secure the salt marsh']] },
];
const RUNS: [number, string[]][] = [
  [301, ['r05', 'r01']], [302, ['r05', 'r12', 'r03']], [303, ['r05', 'r09']], [304, ['r12', 'r07']],
  [305, ['r12', 'r19', 'r14']], [306, ['r19', 'r10']], [307, ['r19', 'r16', 'r08']],
];
const runBase = RUNS.map(([seed, party]) => {
  const s = newGame({ seed }), q = s.quest.board[0]!;
  s.quest.plan = { quest: q.id, squad: s.roster.mercs.slice(0, party.length).map(m => m.id) };
  startRun(s, []);
  return { id: `r2-run-s${seed}`, req: aiRequests(s).find((r): r is RunReq => r.kind === 'run')!, party };
});

async function call(model: Model, key: string, p: AiPrompt): Promise<Record<string, unknown> | null> {
  const path = new URL(`raw/${PREFIX}-${model}-${key}.json`, root);
  if (existsSync(path)) return (JSON.parse(readFileSync(path, 'utf8')) as { out: Record<string, unknown> | null }).out;
  try {
    const reply = await callClaude(p, model, undefined, 180_000), out = JSON.parse(reply.text) as Record<string, unknown>;
    writeFileSync(path, JSON.stringify({ out, prompt: p }, null, 2));
    return out;
  } catch (e) { writeFileSync(path, JSON.stringify({ out: null, error: String(e), prompt: p }, null, 2)); return null; }
}

interface Card { id: string; name: string; persona: string; personaRaw: string; speech: string; speechExamples: string[]; traits: string[]; negative: string[]; quirk?: string }
const first = (n: string): string => n.split(' ')[0]!;
const QUIRK_TEST: Record<string, (text: string, name: string) => boolean> = {
  [QUIRKS[0]!]: t => /,\s*friend\b/i.test(t),
  [QUIRKS[3]!]: t => /\bboss\b/i.test(t),
  [QUIRKS[4]!]: (t, n) => new RegExp(`\\b${first(n)}\\b`).test(t),
};
const shows = (q: string, text: string, name: string): boolean => QUIRK_TEST[q]!(text, name);

async function pipeline(model: Model) {
  const recOut = await Promise.all(recruits.map(x => call(model, `recruit-${x.id}`, recruitPrompt(x.req))));
  const cards: Card[] = recruits.map((x, i) => {
    const ok = checkReply(x.req, recOut[i] ?? {}).ok, q = x.req.quirk, tone = (ok.speech as string | undefined) ?? '';
    const raw = recOut[i]?.persona;
    return { id: x.id, name: (ok.name as string) ?? (x.req.fallback as { name: string }).name, persona: (ok.persona as string) ?? '', personaRaw: typeof raw === 'string' ? raw : '',
      speech: q ? `${tone.split(';')[0]!.trim() || 'plain'}; ${q}` : tone, // as applyRecruit stores it
      speechExamples: (ok.speechExamples as string[]) ?? [], traits: x.personality, negative: x.personality.filter(t => NEGATIVE.has(t)), ...(q ? { quirk: q } : {}) };
  });
  const card = (id: string): Card => cards[idx(id)]!;
  // the engine's report rule (reportRequest): the quirk stays on one week in quirkEvery by hash, seed 1
  const toneFor = (c: Card, week: number): string => (hash(`1:${week}:${c.id}:quirk`) % P.ai.quirkEvery === 0 ? c.speech : c.speech.split(';')[0]!.trim());
  const reps = REPORTS.map(r => ({ id: `r2-report-w${r.week}`, req: { id: `report:${r.week}`, kind: 'report', ref: String(r.week), week: r.week, fallback: { lines: [] },
    speakers: r.speakers.map(([id, about]) => ({ unit: id, who: `${card(id).name} (${toneFor(card(id), r.week) || 'plain'})`, about })) } as ReportReq }));
  const runs = runBase.map(r => {
    const ids = r.req.party!.map(p => p.id), seed = Number(r.id.split('-s')[1]);
    return { id: r.id, map: Object.fromEntries(ids.map((pid, j) => [pid, r.party[j]!])), req: { ...r.req, party: r.party.map((cid, j) => {
      const c = card(cid); return { id: ids[j]!, name: c.name, persona: c.persona, speech: RUN_GATE ? quirkSpeech(c.speech, `${seed}:${r.req.ref}:${cid}:quirk`) : c.speech, speechExamples: c.speechExamples, traits: c.traits };
    }) } as RunReq };
  });
  const [repOut, runOut] = await Promise.all([Promise.all(reps.map(r => call(model, r.id, reportPrompt(r.req)))), Promise.all(runs.map(r => call(model, r.id, runPrompt(r.req))))]);
  // every bubble with its card
  const lines: { situation: string; where: string; card: string; text: string; bracketQuirk?: boolean }[] = [];
  reps.forEach((r, i) => r.req.speakers.forEach((sp, k) => { const t = repOut[i]?.[`n${k + 1}`]; if (typeof t === 'string') lines.push({ situation: r.id, where: `report n${k + 1}`, card: sp.unit, text: t, bracketQuirk: sp.who.includes(';') }); }));
  runs.forEach((r, i) => {
    const out = runOut[i]; if (!out) return;
    for (const [k, v] of Object.entries(out)) {
      if (k === 'reward') { for (const [pid, wl] of Object.entries(v as Record<string, Record<string, string>>)) for (const w of ['win', 'loss']) if (typeof wl?.[w] === 'string') lines.push({ situation: r.id, where: `reward ${w}`, card: r.map[pid]!, text: wl[w]!, ...(r.req.party!.find(p => p.id === pid)?.speech.includes(';') ? { bracketQuirk: true } : {}) }); continue; }
      for (const [phase, bs] of Object.entries(v as Record<string, { speaker: string; text: string }[]>)) for (const b of Array.isArray(bs) ? bs : []) {
        if (typeof b?.text !== 'string') continue;
        const cid = b.speaker === 'actor' ? '' : r.map[b.speaker] ?? '';
        lines.push({ situation: r.id, where: `${k} ${phase}${b.speaker === 'actor' ? ' (actor)' : ''}`, card: cid, text: b.text, ...(cid && r.req.party!.find(p => p.id === b.speaker)?.speech.includes(';') ? { bracketQuirk: true } : {}) });
      }
    }
  });
  return { cards, lines, recOut };
}

const out: Record<string, unknown> = {};
const all = await Promise.all(MODELS.map(pipeline));
MODELS.forEach((model, mi) => {
  const { cards, lines } = all[mi]!;
  const quirkMercs = cards.filter(c => c.quirk).map(c => {
    const own = lines.filter(l => l.card === c.id), hit = own.filter(l => shows(c.quirk!, l.text, c.name));
    return { id: c.id, name: c.name, quirk: c.quirk, speech: c.speech, examples: c.speechExamples, examplesShowing: c.speechExamples.filter(e => shows(c.quirk!, e, c.name)).length,
      bubbles: own.length, showing: hit.length, share: +(hit.length / Math.max(1, own.length)).toFixed(2), lines: own.map(l => `${l.situation} ${l.where}${l.bracketQuirk ? ' [quirk in bracket]' : ''}: ${l.text}${shows(c.quirk!, l.text, c.name) ? '  <- quirk' : ''}`) };
  });
  // a quirk on a merc without one: the ", friend" and "boss" markers (the own-name quirk cannot be told from an address by name)
  const leaks = lines.filter(l => l.card && !cards[idx(l.card)]!.quirk && (shows(QUIRKS[0]!, l.text, '') || shows(QUIRKS[3]!, l.text, ''))).map(l => `${l.situation} ${l.where} ${l.card}: ${l.text}`);
  const leakExamples = cards.filter(c => !c.quirk).flatMap(c => c.speechExamples.filter(e => shows(QUIRKS[0]!, e, '') || shows(QUIRKS[3]!, e, '')).map(e => `${c.id}: ${e}`));
  out[model] = {
    lines: lines.length, passShort: lines.filter(l => shortUtterance(l.text) !== null).length,
    failing: lines.filter(l => shortUtterance(l.text) === null).map(l => `${l.situation} ${l.where}: ${l.text}`),
    speechExamplesNonEmpty: cards.filter(c => c.speechExamples.length).length,
    negativeCards: cards.filter(c => c.negative.length).length,
    quirkMercs, leaks, leakExamples,
    personas: cards.map(c => `${c.id} [${c.traits.join(', ')}]${c.negative.length ? ` neg: ${c.negative.join(', ')}` : ''} | ${c.persona || `(rejected: ${c.personaRaw.length} chars) ${c.personaRaw}`} | speech: ${c.speech} | ${c.speechExamples.join(' / ')}`),
  };
});
save(`samples/${PREFIX}-results.json`, out);
save(`samples/${PREFIX}-lines.json`, Object.fromEntries(MODELS.map((m, i) => [m, all[i]!.lines])));
save(`samples/${PREFIX}-cards.json`, Object.fromEntries(MODELS.map((m, i) => [m, all[i]!.cards])));
console.log(JSON.stringify(Object.fromEntries(Object.entries(out).map(([k, v]) => [k, { ...(v as object), personas: undefined, quirkMercs: (v as { quirkMercs: { lines: unknown }[] }).quirkMercs.map(q => ({ ...q, lines: undefined })) }])), null, 2));
