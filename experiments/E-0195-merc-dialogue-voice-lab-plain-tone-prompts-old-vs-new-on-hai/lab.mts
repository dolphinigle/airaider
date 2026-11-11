// E-0195: merc dialogue voice, old prompts (main at b53f0fb1) against D-0548's new ones, on Haiku and Sonnet (the claude CLI on the
// designer's subscription; never OpenAI). Single-shot: one call per situation, per model, per prompt version; a finished call is cached
// in raw/ and never re-rolled (a crash resumes the missing ones only).
//   OLD=<dir holding the base commit's v5/src> v5/node_modules/.bin/tsx experiments/E-0195-…/lab.mts [--dry]
// The old tree: git archive b53f0fb1 v5/src | tar -x -C <dir>.
// Situations (hard-coded): 20 recruits = the three starters of seeds 101-107 (the first 20); 10 reports with 2-3 speakers from them;
// 10 quest runs from seeds 201-210 with parties of 1-3 of them. The report and run calls of each version use THAT version's recruit cards.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { callClaude } from '../../v5/src/ai/claude';
import type { AiPrompt } from '../../v5/src/ai/types';
import { aiRequests, newGame, type RecruitReq, type ReportReq, type RunReq } from '../../v5/src/engine';
import { startRun } from '../../v5/src/engine/quest';
import { shortUtterance } from '../../v5/src/engine/quest/dialogue';
import * as NEW_RECRUIT from '../../v5/src/ai/prompts/recruit';
import * as NEW_REPORT from '../../v5/src/ai/prompts/report';
import * as NEW_RUN from '../../v5/src/ai/prompts/run';
import * as NEW_CHECK from '../../v5/src/engine/text/ai';

const root = new URL('./', import.meta.url);
for (const d of ['raw/', 'samples/']) mkdirSync(new URL(d, root), { recursive: true });
const save = (name: string, data: unknown): void => writeFileSync(new URL(name, root), JSON.stringify(data, null, 2) + '\n');
const OLD = process.env.OLD;
if (!OLD) throw new Error('set OLD to the folder holding the base commit\'s v5/src');
const OLD_RECRUIT = await import(`${OLD}/v5/src/ai/prompts/recruit.ts`) as typeof NEW_RECRUIT;
const OLD_REPORT = await import(`${OLD}/v5/src/ai/prompts/report.ts`) as typeof NEW_REPORT;
const OLD_RUN = await import(`${OLD}/v5/src/ai/prompts/run.ts`) as typeof NEW_RUN;
const OLD_CHECK = await import(`${OLD}/v5/src/engine/text/ai.ts`) as typeof NEW_CHECK;
const V = {
  old: { recruit: OLD_RECRUIT.recruitPrompt, report: OLD_REPORT.reportPrompt, run: OLD_RUN.runPrompt, check: OLD_CHECK.checkReply },
  new: { recruit: NEW_RECRUIT.recruitPrompt, report: NEW_REPORT.reportPrompt, run: NEW_RUN.runPrompt, check: NEW_CHECK.checkReply },
};
type Ver = keyof typeof V;
const MODELS = ['haiku', 'sonnet'] as const;
type Model = typeof MODELS[number];

// ---------------------------------------------------------------- situations (hard-coded seeds and picks)
const recruits: { req: RecruitReq; personality: string[] }[] = [];
for (const seed of [101, 102, 103, 104, 105, 106, 107]) {
  const s = newGame({ seed });
  for (const r of aiRequests(s).filter((x): x is RecruitReq => x.kind === 'recruit')) {
    const m = s.roster.mercs.find(x => x.id === r.ref)!;
    recruits.push({ req: { ...r, id: `recruit:s${seed}:${r.ref}` }, personality: m.traits.filter(t => t.kind === 'personality').map(t => t.name) });
  }
}
recruits.length = 20;
const R = (i: number): string => `r${String(i + 1).padStart(2, '0')}`; // recruit ids r01..r20
const REPORTS: { id: string; speakers: [number, string][] }[] = [
  { id: 'rep01-win', speakers: [[0, 'won the job: Clear the river ford'], [1, 'won the job: Clear the river ford']] },
  { id: 'rep02-loss', speakers: [[2, 'failed the job: Secure the ash woods'], [3, 'failed the job: Secure the ash woods'], [4, 'had a quiet week at the base']] },
  { id: 'rep03-hardfight', speakers: [[5, 'barely lived through the job: Hunt in the sunken chapel'], [6, 'barely lived through the job: Hunt in the sunken chapel']] },
  { id: 'rep04-injury', speakers: [[7, 'came home hurt (broken arm) from Rats at the Ford'], [8, 'won the job: Rats at the Ford']] },
  { id: 'rep05-levelup', speakers: [[9, 'is ready to grow stronger'], [10, 'worked at the Smithy, making iron and tools'], [11, 'worked at the Farm, making grain']] },
  { id: 'rep06-quiet', speakers: [[12, 'had a quiet week at the base'], [13, 'had a quiet week at the base']] },
  { id: 'rep07-retreat', speakers: [[14, 'pulled back from the job: Secure the salt marsh'], [15, 'came home hurt (deep cut) from Secure the salt marsh'], [16, 'is ready to grow stronger']] },
  { id: 'rep08-hungry', speakers: [[17, 'went without food this week'], [18, 'worked at the Mess Hall, making stew']] },
  { id: 'rep09-levelup-win', speakers: [[19, 'won the job: Break the bandit camp'], [0, 'is ready to grow stronger'], [5, 'worked at the Mine, making stone and ore']] },
  { id: 'rep10-injury-quiet', speakers: [[3, 'came home hurt (cracked ribs) from Hunt in the old mill'], [12, 'had a quiet week at the base']] },
];
// [seed, board index, recruit indices]: the party, sizes 1-3 (8 of 10 multi-speaker)
const RUNS: [number, number, number[]][] = [
  [201, 0, [0, 1]], [202, 1, [2, 3, 4]], [203, 2, [5]], [204, 0, [6, 7, 8]], [205, 1, [9, 10]],
  [206, 2, [11, 12, 13]], [207, 0, [14]], [208, 1, [15, 16]], [209, 2, [17, 18, 19]], [210, 0, [1, 9]],
];
const runBase: { id: string; req: RunReq; party: number[] }[] = RUNS.map(([seed, b, party]) => {
  const s = newGame({ seed }), q = s.quest.board[b % s.quest.board.length]!;
  s.quest.plan = { quest: q.id, squad: s.roster.mercs.slice(0, party.length).map(m => m.id) };
  startRun(s, []);
  const req = aiRequests(s).find((r): r is RunReq => r.kind === 'run')!;
  return { id: `run-s${seed}-${q.id}-p${party.length}`, req, party };
});
save('samples/situations.json', {
  recruits: recruits.map((x, i) => ({ id: R(i), req: x.req.id, race: x.req.race, gender: x.req.gender, background: x.req.background, traits: x.req.traits, personality: x.personality })),
  reports: REPORTS.map(r => ({ id: r.id, speakers: r.speakers.map(([i, about]) => ({ recruit: R(i), about })) })),
  runs: runBase.map(r => ({ id: r.id, title: r.req.title, nodes: r.req.nodes, speaking: r.req.speaking, party: r.party.map(R) })),
});

// ---------------------------------------------------------------- calls (cached in raw/, single-shot)
const dry = process.argv.includes('--dry');
async function call(model: Model, ver: Ver, key: string, p: AiPrompt): Promise<Record<string, unknown> | null> {
  const path = new URL(`raw/${model}-${ver}-${key}.json`, root);
  if (existsSync(path)) return (JSON.parse(readFileSync(path, 'utf8')) as { out: Record<string, unknown> | null }).out;
  if (dry) { writeFileSync(new URL(`raw/prompt-${ver}-${key}.txt`, root), `=== system\n${p.system}\n\n=== user\n${p.user}\n`); return null; }
  const t0 = Date.now();
  try {
    const reply = await callClaude(p, model, undefined, 180_000);
    const out = JSON.parse(reply.text) as Record<string, unknown>;
    writeFileSync(path, JSON.stringify({ out, ms: Date.now() - t0, tokensIn: reply.tokensIn, tokensOut: reply.tokensOut, prompt: p }, null, 2));
    return out;
  } catch (e) {
    writeFileSync(path, JSON.stringify({ out: null, error: String(e), ms: Date.now() - t0, prompt: p }, null, 2));
    return null;
  }
}

interface Card { id: string; name: string; persona: string; speech: string; speechExamples: string[]; background: string; race: string; gender: string; traits: string[] }
const first = (name: string): string => name.split(' ')[0]!;

async function pipeline(model: Model, ver: Ver) {
  const v = V[ver];
  const recOut = await Promise.all(recruits.map((x, i) => call(model, ver, `recruit-${R(i)}`, v.recruit(x.req))));
  const cards: Card[] = recruits.map((x, i) => {
    const out = recOut[i] ?? {}, ok = v.check(x.req, out).ok, fb = x.req.fallback as { name: string };
    return {
      id: R(i), name: (ok.name as string) ?? fb.name, persona: (ok.persona as string) ?? '', speech: (ok.speech as string) ?? '',
      speechExamples: (ok.speechExamples as string[]) ?? [], background: (ok.background as string) ?? x.req.background,
      race: x.req.race, gender: x.req.gender, traits: x.personality,
    };
  });
  const whoOf = (c: Card): string => {
    if (ver === 'new') return `${c.name} (${c.speech || 'plain'})`;
    const bg = c.background.toLowerCase();
    return `${c.name}, ${c.race} ${c.gender}, once ${/^[aeiou]/.test(bg) ? 'an' : 'a'} ${bg}`;
  };
  const reportReqs = REPORTS.map(r => ({ id: r.id, req: { id: `report:${r.id}`, kind: 'report', ref: r.id, week: 5, fallback: { lines: [] },
    speakers: r.speakers.map(([i, about]) => ({ unit: R(i), who: whoOf(cards[i]!), about })) } as ReportReq }));
  const runReqs = runBase.map(r => {
    const ids = r.req.party!.map(p => p.id);
    const party = r.party.map((ci, j) => { const c = cards[ci]!; return { id: ids[j]!, name: c.name, persona: c.persona, speech: c.speech, speechExamples: c.speechExamples, traits: c.traits }; });
    return { id: r.id, req: { ...r.req, party } as RunReq };
  });
  const [repOut, runOut] = await Promise.all([
    Promise.all(reportReqs.map(r => call(model, ver, `report-${r.id}`, v.report(r.req)))),
    Promise.all(runReqs.map(r => call(model, ver, `${r.id}`, v.run(r.req)))),
  ]);
  return { cards, recOut, reportReqs, repOut, runReqs, runOut };
}

// ---------------------------------------------------------------- measures (every line through the NEW shortUtterance)
type Line = { text: string; where: string; speaker: string; situation: string; multi: boolean; model: Model; ver: Ver };
const words = (t: string): number => t.trim().split(/\s+/).length;
function linesOf(model: Model, ver: Ver, r: Awaited<ReturnType<typeof pipeline>>): Line[] {
  const xs: Line[] = [];
  r.reportReqs.forEach((rr, i) => {
    const out = r.repOut[i]; if (!out) return;
    rr.req.speakers.forEach((sp, k) => { const t = out[`n${k + 1}`]; if (typeof t === 'string') xs.push({ text: t, where: `report n${k + 1}`, speaker: sp.unit, situation: rr.id, multi: true, model, ver }); });
  });
  r.runReqs.forEach((rr, i) => {
    const out = r.runOut[i]; if (!out) return;
    const party = rr.req.party!, name = (id: string) => party.find(p => p.id === id)?.name ?? id, multi = party.length > 1;
    for (const [k, v] of Object.entries(out)) {
      if (k === 'reward') { for (const [id, wl] of Object.entries(v as Record<string, Record<string, string>>)) for (const w of ['win', 'loss']) if (typeof wl?.[w] === 'string') xs.push({ text: wl[w]!, where: `reward ${w}`, speaker: name(id), situation: rr.id, multi, model, ver }); continue; }
      for (const [phase, bubbles] of Object.entries(v as Record<string, { speaker: string; text: string }[]>))
        (Array.isArray(bubbles) ? bubbles : []).forEach(b => typeof b?.text === 'string' && xs.push({ text: b.text, where: `${k} ${phase}`, speaker: b.speaker === 'actor' ? 'actor' : name(b.speaker), situation: rr.id, multi, model, ver }));
    }
  });
  return xs;
}

const results: Record<string, unknown> = {}, allLines: Line[] = [], cardsBy: Record<string, Card[]> = {};
for (const model of MODELS) {
  const [o, n] = await Promise.all([pipeline(model, 'old'), pipeline(model, 'new')]);
  if (dry) continue;
  for (const [ver, r] of [['old', o], ['new', n]] as const) {
    const lines = linesOf(model, ver, r);
    allLines.push(...lines);
    cardsBy[`${model}-${ver}`] = r.cards;
    const pass = lines.filter(l => shortUtterance(l.text) !== null), wc = lines.map(l => words(l.text)).sort((a, b) => a - b);
    // speechExamples: as each version's own check keeps them, and the raw examples through the new check
    const exOwn = r.cards.filter(c => c.speechExamples.length).length;
    const exNew = r.recOut.filter((out, i) => out && (NEW_CHECK.checkReply(recruits[i]!.req, out).ok.speechExamples as string[] | undefined)?.length).length;
    const rawEx = r.recOut.flatMap(out => (Array.isArray(out?.speechExamples) ? out!.speechExamples as unknown[] : []).filter((x): x is string => typeof x === 'string'));
    // a later line naming another speaker's first name, per multi-speaker situation (an answer is read by hand: see README)
    const names = new Set<string>();
    for (const l of lines.filter(l => l.multi)) {
      const sit = [...r.reportReqs.map(x => ({ id: x.id, names: x.req.speakers.map(s => first(r.cards.find(c => c.id === s.unit)!.name)) })),
        ...r.runReqs.map(x => ({ id: x.id, names: x.req.party!.map(p => first(p.name)) }))].find(x => x.id === l.situation)!;
      if (sit.names.some(nm => nm !== first(l.speaker) && new RegExp(`\\b${nm}\\b`).test(l.text))) names.add(l.situation);
    }
    results[`${model}-${ver}`] = {
      calls: { recruit: r.recOut.filter(Boolean).length, report: r.repOut.filter(Boolean).length, run: r.runOut.filter(Boolean).length },
      lines: lines.length, passShort: pass.length, passShare: +(pass.length / Math.max(1, lines.length)).toFixed(3),
      failing: lines.filter(l => shortUtterance(l.text) === null).map(l => `${l.situation} ${l.where}: ${l.text}`),
      words: { mean: +(wc.reduce((a, b) => a + b, 0) / Math.max(1, wc.length)).toFixed(1), median: wc[Math.floor(wc.length / 2)], max: wc.at(-1) },
      speechExamplesNonEmpty: { ownCheck: exOwn, newCheck: exNew, of: 20 },
      rawExampleWords: +(rawEx.map(words).reduce((a, b) => a + b, 0) / Math.max(1, rawEx.length)).toFixed(1),
      speechEmpty: r.cards.filter(c => !c.speech).length,
      namesAnotherSpeaker: [...names],
    };
  }
}
if (!dry) {
  save('samples/results.json', results);
  save('samples/lines.json', allLines);
  save('samples/cards.json', cardsBy);
  console.log(JSON.stringify(results, null, 2));
}
