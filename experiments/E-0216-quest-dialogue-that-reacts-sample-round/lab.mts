// E-0216: quest dialogue that reacts (D-0599) and the gacha-style greeting (D-0610) on Sonnet as the game-AI stand-in (never OpenAI,
// never the game's proxy). Six foreseen quests of different shapes through both run calls (the before call, the departure call with
// the facts), applied and played in the engine; plus main's single run call on the same quests for the cost comparison; plus 16
// recruits and captives with the new greeting. Single-shot, cached in raw/ (gitignored).
//   v5/node_modules/.bin/tsx experiments/E-0216-…/lab.mts           (--dry: find the quests and render the prompts only)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { callClaude } from '../../v5/src/ai/claude';
import { promptFor } from '../../v5/src/ai';
import { recruitPrompt } from '../../v5/src/ai/prompts/recruit';
import type { AiPrompt } from '../../v5/src/ai/types';
import { aiRequests, checkReply, greetingOf, mercCardLine, newGame, rewardComment, step, type GameEvent, type GameState, type RecruitReq, type RunReq } from '../../v5/src/engine';
import { advanceRun } from '../../v5/src/engine/quest';
import { stockAfter } from '../../v5/src/engine/quest/dialogue';
import { newMerc, bestSkill } from '../../v5/src/engine/roster';
import { applyAiText, recruitRequest } from '../../v5/src/engine/text';
import { clone } from '../../v5/src/engine/util';
import { runPrompt as oldRunPrompt } from './old-run-prompt';

const root = new URL('./', import.meta.url), DRY = process.argv.includes('--dry');
for (const d of ['raw/', 'samples/']) mkdirSync(new URL(d, root), { recursive: true });

// the squad's voices: E-0215's shipped round (r3), its Sonnet-written names, tone, persona and card lines
type Card = { name: string; speech: string; persona: string; cardLine: string | null; remark: string | null; traits: string[]; captive: boolean };
const CARDS = (JSON.parse(readFileSync(new URL('../E-0215-recruit-greetings-and-card-lines-sample-round/samples/cards.json', root), 'utf8')) as Card[]).filter(c => !c.captive);

/** a departure: board quest 0 made for `size` mercs, `up` levels harder; the starters wear E-0215 voices from `voice` on */
function depart(seed: number, size: 1 | 2 | 3, up: number, voice: number, brink = false, ends = false): GameState {
  let s = newGame({ seed });
  s.roster.mercs.forEach((m, i) => {
    const c = CARDS[(voice + i) % CARDS.length]!;
    Object.assign(m, { name: c.name, speech: c.speech, persona: c.persona, speechExamples: [c.cardLine, c.remark].filter(Boolean) });
    m.traits = [...m.traits.filter(t => t.kind !== 'personality'), ...c.traits.filter(t => /^[A-Z][a-z]+$/.test(t)).slice(-2).map(name => ({ kind: 'personality' as const, name }))];
    if (brink && i === 0) m.injuries = [{ name: 'Old Scar', attr: 'CON', wp: 0, week: 0 }, { name: 'Bad Knee', attr: 'DEX', wp: 0, week: 0 }, { name: 'Torn Ear', attr: 'CHA', wp: 0, week: 0 }] as typeof m.injuries;
  });
  const q = s.quest.board[0]!;
  q.size = size; q.level += up;
  if (ends) for (const n of q.nodes) if (n.kind === 'check') n.fail = { kind: 'fail', amount: 0 }; // a card whose checks end the quest on a fail
  for (const cmd of [{ t: 'selectQuest', quest: q.id }, { t: 'fillSquad' }, { t: 'confirmPlan' }, { t: 'endWeek' }] as const) s = step(s, cmd).state;
  return s;
}
type Shape = { key: string; what: string; size: 1 | 2 | 3; ups: number[]; brink?: boolean; ends?: boolean; ok: (s: GameState) => boolean };
const F = (s: GameState) => s.quest.run!.foreseen!;
const downs = (s: GameState) => F(s).nodes.flatMap(n => n.down ?? []);
const SHAPES: Shape[] = [
  { key: 'clean', what: 'a clean win', size: 3, ups: [0, 1], ok: s => F(s).result === 'win' && !downs(s).length && F(s).nodes.every(n => !n.close && n.passed !== false) },
  { key: 'costly', what: 'a costly win: a merc down in the boss fight', size: 3, ups: [2, 3, 4], ok: s => F(s).result === 'win' && !!F(s).nodes.at(-1)!.down?.length },
  { key: 'injury', what: 'an injury early, the quest goes on to a win', size: 3, ups: [3, 4, 5, 6], ok: s => F(s).result === 'win' && F(s).nodes.slice(0, -1).some(n => n.down?.length) },
  { key: 'check', what: 'a failed check that ends the quest', size: 2, ups: [2, 4, 6], ends: true, ok: s => F(s).result === 'failed' },
  { key: 'lost', what: 'a lost quest: the squad is beaten, a merc on the brink dies', size: 3, ups: [4, 5, 6, 7], brink: true, ok: s => F(s).result === 'wipe' && downs(s).some(d => d.dead) },
  { key: 'solo', what: 'a solo merc', size: 1, ups: [1, 2], ok: s => F(s).result === 'win' && F(s).nodes.some(n => n.close || n.down?.length) },
];
function find(sh: Shape, voice: number): GameState {
  for (let seed = 1; seed <= 400; seed++) for (const up of sh.ups) {
    const s = depart(seed, sh.size, up, voice, sh.brink, sh.ends);
    if (s.quest.run?.squad.length === sh.size && sh.ok(s)) return s;
  }
  throw new Error(`no quest for ${sh.key}`);
}

type Rec = { out: Record<string, unknown> | null; tokensIn: number; tokensOut: number; ms: number };
async function call(key: string, p: AiPrompt): Promise<Rec> {
  const path = new URL(`raw/sonnet-${key}.json`, root);
  if (existsSync(path)) return JSON.parse(readFileSync(path, 'utf8')) as Rec;
  const t0 = Date.now();
  let rec: Rec;
  try {
    const reply = await callClaude(p, 'sonnet', undefined, 180_000);
    rec = { out: JSON.parse(reply.text) as Record<string, unknown>, tokensIn: reply.tokensIn, tokensOut: reply.tokensOut, ms: Date.now() - t0 };
  } catch (e) { rec = { out: null, tokensIn: 0, tokensOut: 0, ms: Date.now() - t0 }; console.error(key, String(e)); }
  writeFileSync(path, JSON.stringify({ ...rec, prompt: p }, null, 2));
  return rec;
}

// ------------------------------------------------------------ the quests
const quests = SHAPES.map((sh, i) => ({ sh, s: find(sh, i * 2) }));
const runReqs = (s: GameState) => ({ before: aiRequests(s).find(r => r.kind === 'run' && !r.after) as RunReq, after: aiRequests(s).find(r => r.kind === 'run' && r.after) as RunReq });
if (DRY) {
  for (const { sh, s } of quests) { const r = runReqs(s); console.log(`### ${sh.key}\n${promptFor(r.after).user}\n`); }
  process.exit(0);
}
const calls = await Promise.all(quests.map(async ({ sh, s }) => {
  const r = runReqs(s);
  const [b, a, old] = await Promise.all([call(`${sh.key}-before`, promptFor(r.before)), call(`${sh.key}-after`, promptFor(r.after)), call(`${sh.key}-old`, oldRunPrompt(r.before as never))]);
  return { b, a, old };
}));

const name = (s: GameState, id: string) => s.roster.mercs.find(m => m.id === id)?.name ?? s.roster.fallen.find(f => f.id === id)?.name ?? id;
const sheet: string[] = [
  '# E-0216 sample sheet: quest dialogue that reacts (Sonnet stand-in)', '',
  'Six quests the engine foresaw at departure (D-0599), each of a different shape. Per quest: the squad (names, tone and traits from E-0215\'s Sonnet-written recruits), the facts the departure call was given (word for word), then what the game shows as the run plays: the line before a node (the plan-time call), the lines after it (the departure call), the Reward screen\'s end lines and the retreat lines kept for an early pull-out. Under each after-line, the stock line the game shows with the AI off. Single-shot, nothing re-rolled.', '',
];
const stats: string[] = [];
for (const [i, { sh, s }] of quests.entries()) {
  const { b, a } = calls[i]!, r = runReqs(s), run0 = s.quest.run!;
  const cb = checkReply(r.before, b.out ?? {}), ca = checkReply(r.after, a.out ?? {});
  const ai = clone(s), off = clone(s);
  applyAiText(ai, { t: 'aiText', id: r.before.id, out: b.out }, []);
  applyAiText(ai, { t: 'aiText', id: r.after.id, out: a.out }, []);
  const play = (g: GameState): GameEvent[] => { const ev: GameEvent[] = []; while (g.quest.run && !g.quest.run.result) advanceRun(g, ev); return ev; };
  const evAi = play(ai), evOff = play(off);
  const sp = (ev: GameEvent[], idx: number, m: string) => ev.filter(e => e.t === 'speech' && e.index === idx && e.moment === m).map(e => (e.t === 'speech' ? `${name(s, e.unit)}: “${e.line}”` : ''));
  sheet.push(`## ${i + 1}. ${sh.what}: ${run0.quest.title}`, '',
    `Squad: ${run0.squad.map(id => { const m = s.roster.mercs.find(x => x.id === id)!; return `${m.name} (${m.speech}; ${m.traits.filter(t => t.kind === 'personality').map(t => t.name).join(', ')})`; }).join(' · ')}`, '',
    'Facts given:', '', ...r.after.after!.facts.map(f => `- ${f}`), `- ${r.after.after!.end}`, '');
  for (const n of run0.quest.nodes.map((_, k) => k)) {
    const bef = sp(evAi, n, 'before'), aft = sp(evAi, n, 'after'), st = sp(evOff, n, 'after');
    if (!bef.length && !aft.length) continue;
    sheet.push(`**n${n + 1}** (${run0.quest.nodes[n]!.kind}${run0.quest.nodes[n]!.kind === 'check' ? `, ${(run0.quest.nodes[n] as { skill: string }).skill}` : ''})`, '');
    if (bef.length) sheet.push(`- before: ${bef.join(' / ')}`);
    if (aft.length) sheet.push(`- after: ${aft.join(' / ')}`, `  - stock (AI off): ${st.join(' / ') || '-'}`);
    sheet.push('');
  }
  const runA = ai.quest.run!, runO = off.quest.run!;
  sheet.push(`End (${runA.result}):`, '');
  for (const id of runA.squad) {
    const c = runA.comments?.[id] ?? {};
    sheet.push(`- ${name(s, id)}: end ${runA.deaths.includes(id) ? '(died)' : `“${rewardComment(ai, runA, id)}”`} · retreat “${c.retreat ?? '-'}” · stock “${rewardComment(off, runO, id) ?? '(died)'}”`);
  }
  if (ca.bad.length || cb.bad.length) sheet.push('', `Rejected fields (their stock line stands): ${[...cb.bad, ...ca.bad].join(', ')}`);
  sheet.push('');
  stats.push(`${sh.key}: before in ${b.tokensIn} out ${b.tokensOut} · after in ${a.tokensIn} out ${a.tokensOut} · old in ${calls[i]!.old.tokensIn} out ${calls[i]!.old.tokensOut} · prompt chars before ${promptFor(r.before).system.length + promptFor(r.before).user.length}, after ${promptFor(r.after).system.length + promptFor(r.after).user.length}, old ${(() => { const p = oldRunPrompt(r.before as never); return p.system.length + p.user.length; })()} · rejected ${[...cb.bad, ...ca.bad].length}`);
}
writeFileSync(new URL('sheet.md', root), sheet.join('\n'));
writeFileSync(new URL('samples/tokens.txt', root), stats.join('\n') + '\n');
console.log(stats.join('\n'));

// ------------------------------------------------------------ D-0610: 16 recruits and captives with the new greeting
const RECRUITS: [string, string][] = [
  ['Lustful', 'a traveller with a knowing smile'], ['Proud', 'a fighter pulled from a burning wagon'], ['Cruel', 'a scarred raider drinking alone'],
  ['Greedy', 'a sellsword counting coins by the fire'], ['Craven', 'a deserter hiding in the hay loft'], ['Zealous', 'a pilgrim with a sun-mark on the brow'],
  ['Cynical', 'a drifter at the back table'], ['Gregarious', 'a wanderer who bought the whole room a round'], ['Quiet', 'a hunter who barely looked up'],
  ['Kind', 'a newcomer tending the wounded after the fight'], ['Lazy', 'a drifter asleep in the stable straw'], ['Reckless', 'a duelist with fresh cuts on both arms'],
];
const CAPTIVES: [string, string][] = [
  ['Wrathful', 'a bound bandit spitting curses'], ['Craven', 'a trembling cutpurse in chains'], ['Deceitful', 'a smiling smuggler in irons'], ['Lazy', 'a sullen poacher tied to a post'],
];
const s0 = newGame({ seed: 2151 });
const units = [...RECRUITS.map(([t, f]) => ({ t, f, captive: false })), ...CAPTIVES.map(([t, f]) => ({ t, f, captive: true }))].map((u, i) => {
  const m = newMerc(s0, { captive: u.captive, battle: i % 3 ? 1 : 0, ticket: `Stranger (${u.captive ? 'captive' : 'recruit'}) ★★: ${u.f}`, dropLevel: 3 });
  m.traits = [...m.traits.filter(t => t.kind !== 'personality'), { kind: 'personality', name: u.t }, ...m.traits.filter(t => t.kind === 'personality' && t.name !== u.t).slice(0, 1)];
  s0.roster.met.push(m); s0.ai.requests = [];
  recruitRequest(s0, m, false);
  return { id: `${u.captive ? 'c' : 'r'}${String(i + 1).padStart(2, '0')}`, m, req: s0.ai.requests.find(r => r.kind === 'recruit') as RecruitReq };
});
const gouts = await Promise.all(units.map(u => call(`greet-${u.id}`, recruitPrompt(u.req))));
const g: string[] = ['# E-0216 greetings, round 4 (D-0610: a gacha-style self-introduction; Sonnet stand-in)', '',
  'The same 16 units as E-0215 (12 recruits, 4 captives, one lead trait each), the new greeting prompt with one dealt greeting example. Per unit: the traits the prompt shows, the skills it picked or was given (fights first), the greeting (a rejected one: the stock line stands, shown), the card line (D-0598, unchanged) and the stock greeting with the AI off.', ''];
for (const [i, u] of units.entries()) {
  const out = gouts[i]!.out ?? {}, c = checkReply(u.req, out), picked = [...((c.ok.battle as string[]) ?? u.req.battle.deal.slice(0, u.req.battle.n)), ...u.req.fights, ...u.req.known, ...((c.ok.work as string[]) ?? [])];
  const nm = (c.ok.name as string) ?? u.m.name, ex = (c.ok.speechExamples as string[] | undefined) ?? [];
  g.push(`## ${u.id} ${nm}${u.m.captive ? ' (captive)' : ''}: ${u.req.traits.join(', ')}`, `Skills: ${[...new Set(picked)].join(', ') || bestSkill(u.m)} · met as: ${u.req.found}`, '',
    `- Greeting: ${c.ok.greeting ? `“${c.ok.greeting}”` : `(rejected: “${String(out.greeting ?? '')}”)`}`, `- Card line: ${ex[0] ? `“${ex[0]}”` : '(none)'}`,
    `- Stock greeting (AI off): “${greetingOf(s0, { ...u.m, name: nm })}” · stock card “${mercCardLine(s0, u.m)}”`, '');
}
writeFileSync(new URL('greetings-r4.md', root), g.join('\n'));
console.log(`greetings: ${units.filter((_, i) => checkReply(units[i]!.req, gouts[i]!.out ?? {}).ok.greeting).length}/16 kept`);
