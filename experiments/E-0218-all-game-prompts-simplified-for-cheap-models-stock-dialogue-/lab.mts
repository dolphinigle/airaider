// E-0218: one sample round per AI call type after the prompt cuts (D-0624), on Sonnet as the game-AI stand-in (never OpenAI).
// Quest, run (before and after), report, abilities (fighter and plain hit), forge, material and theme: each kind's request from the
// game's own sample builder (`prompts`) on seeds 1-6, plus three hand-made run variants (a check node, a squad with a quirk merc and a
// dead merc). Recruit: 12 recruits rolled the game's way on seeds 2180-2191, five given a gloomy or sunny mood trait, half dealt no
// name. One call each with the game's own prompt and check, single-shot, cached in raw/ (gitignored).
//   v5/node_modules/.bin/tsx experiments/E-0218-…/lab.mts            (--dry: write the prompts file only)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { callClaude } from '../../v5/src/ai/claude';
import { promptFor } from '../../v5/src/ai/index';
import type { AiPrompt } from '../../v5/src/ai/types';
import { sampleEntries } from '../../v5/src/cli/ai';
import { checkReply, newGame, type AiRequest, type RecruitReq, type RunReq } from '../../v5/src/engine';
import { newMerc } from '../../v5/src/engine/roster';
import { recruitRequest } from '../../v5/src/engine/text';

const root = new URL('./', import.meta.url), DRY = process.argv.includes('--dry'), ROUND = process.env.ROUND ?? '1', ONLY = process.env.ONLY; // ROUND=2 ONLY=recruit: round 2, the recruits only (part D's six lines)
for (const d of ['raw/', 'samples/']) mkdirSync(new URL(d, root), { recursive: true });

const KINDS = ['quest', 'run', 'run-after', 'report', 'abilities', 'abilities-plain', 'forge', 'material', 'theme'] as const;
type Case = { id: string; kind: string; req: AiRequest; note: string };
const cases: Case[] = [];
for (const seed of [1, 2, 3, 4, 5, 6]) {
  const e = new Map(sampleEntries(seed));
  for (const k of KINDS) { const r = e.get(k); if (r) cases.push({ id: `${k}-s${seed}`, kind: k, req: r, note: `seed ${seed}` }); }
}
// hand-made run variants on seed 7's run (the snapshots lack them): a check node, a squad of three with a quirk merc, a dead merc
{
  const e = new Map(sampleEntries(7)), run = e.get('run') as RunReq, after = e.get('run-after') as RunReq;
  const m2 = { id: 'm2', name: 'Brakka Vane', persona: 'Grumpy brawler', speech: 'blunt, few words; calls everyone "boss"', speechExamples: ['Pay first.', 'My boots are soaked.'], traits: ['Wrathful'] };
  const m3 = { id: 'm3', name: 'Tess Moore', persona: 'Nervous rookie', speech: 'quiet, unsure', speechExamples: ['Sorry, is this my tent?'], traits: ['Craven'] };
  const nodes = [{ kind: 'check' as const, skill: 'Crafting', endsQuest: false }, ...run.nodes.slice(1)];
  cases.push({ id: 'run-v-check', kind: 'run', note: 'a check node, a squad of three', req: { ...run, nodes, party: [run.party[0]!, { ...m2, speech: 'blunt, few words' }, m3], speaking: [0, ...run.speaking] } });
  cases.push({ id: 'run-after-v-squad', kind: 'run-after', note: 'a squad of three, a quirk merc, a dead merc', req: { ...after, nodes, party: [after.party[0]!, m2, m3], speaking: [0, ...after.speaking],
    after: { ...after.after!, facts: ['n1 (Crafting check): Brakka tried it and passed.', 'n3 (fight with Bandit, Cutthroat, Deserter): won; Tess died; Ines went down (injury: cracked rib); Brakka dealt the most damage.', ...after.after!.facts.slice(1)], end: 'End: the quest was done; Tess died; Ines came home hurt; brought home the full purse and a recruit.', alive: ['m1', 'm2'] } } });
  cases.push({ id: 'run-after-v-pair', kind: 'run-after', note: 'a squad of two, a close call', req: { ...after, party: [after.party[0]!, { ...m3, id: 'm2' }], after: { ...after.after!, facts: ['n3 (fight with Bandit, Cutthroat, Deserter): won; Tess was left barely standing; Ines dealt the most damage.', ...after.after!.facts.slice(1)], alive: ['m1', 'm2'] } } });
}
// recruits: rolled the game's way; the mood trait set on five (the prompt should no longer show it); `named` alternated
const MOOD = ['Pessimist', 'Pessimist', 'Depressive', 'Optimist', 'Pessimist'];
for (let i = 0; i < 12; i++) {
  const s = newGame({ seed: 2180 + i }), m = newMerc(s, { battle: i % 3 ? 1 : 0, ticket: 'Stranger (recruit) ★★: a drifter at the back table', dropLevel: 3 });
  if (MOOD[i]) { m.traits = m.traits.filter(t => t.kind !== 'mood'); m.traits.push({ kind: 'mood', name: MOOD[i]! } as never); }
  s.roster.met.push(m); s.ai.requests = []; recruitRequest(s, m, false);
  const req = { ...(s.ai.requests.find(r => r.kind === 'recruit') as RecruitReq), named: i % 2 === 0 };
  cases.push({ id: `recruit-${String(i + 1).padStart(2, '0')}`, kind: 'recruit', req, note: `seed ${2180 + i}; mood ${m.traits.find(t => t.kind === 'mood')?.name ?? 'none'}; ${req.named ? 'named' : 'not named'}; personality ${m.traits.filter(t => t.kind === 'personality').map(t => t.name).join(', ')}` });
}

const show = (c: Case, p: AiPrompt): string => `######## ${c.id} (${c.note})\n=== system\n${p.system}\n\n=== user\n${p.user}\n`;
const run = ONLY ? cases.filter(c => c.kind === ONLY) : cases;
writeFileSync(new URL(`samples/prompts${ROUND === '1' ? '' : `-round${ROUND}`}.txt`, root), run.map(c => show(c, promptFor(c.req))).join('\n'));
writeFileSync(new URL('raw/requests.json', root), JSON.stringify(Object.fromEntries(cases.map(c => [c.id, c.req])), null, 1)); // for the control round
if (DRY) { console.log(cases.map(c => c.id).join(' ')); process.exit(0); }

async function call(c: Case): Promise<Record<string, unknown> | null> {
  const path = new URL(`raw/sonnet-${ROUND === '1' ? '' : `r${ROUND}-`}${c.id}.json`, root), p = promptFor(c.req);
  if (existsSync(path)) return (JSON.parse(readFileSync(path, 'utf8')) as { out: Record<string, unknown> | null }).out;
  try {
    const reply = await callClaude(p, 'sonnet', undefined, 180_000), out = JSON.parse(reply.text) as Record<string, unknown>;
    writeFileSync(path, JSON.stringify({ out, prompt: p }, null, 2));
    return out;
  } catch (e) { writeFileSync(path, JSON.stringify({ out: null, error: String(e), prompt: p }, null, 2)); return null; }
}
const outs = await Promise.all(run.map(call));
const rows = run.map((c, i) => { const out = outs[i] ?? {}, k = checkReply(c.req, out); return { id: c.id, kind: c.kind, note: c.note, out, kept: k.ok, bad: k.bad }; });
writeFileSync(new URL(`samples/round${ROUND}.json`, root), JSON.stringify(rows, null, 2) + '\n');

// the readable sheet: per call type, each reply's fields as the check kept them (a speaker id shown as the merc's name)
const q = (x: unknown): string => (typeof x === 'string' ? `“${x}”` : x == null ? '(rejected)' : JSON.stringify(x));
const nameOf = (req: AiRequest, id: string): string => (req.kind === 'run' ? req.party.find(m => m.id === id)?.name ?? id : id);
function fields(c: Case, kept: Record<string, unknown>): string[] {
  const r = c.req;
  if (r.kind === 'run') return Object.entries(kept).map(([k, v]) => (Array.isArray(v) ? `- ${k}: ${(v as { speaker: string; text: string }[]).map(b => `${nameOf(r, b.speaker)}: “${b.text}”`).join(' / ')}` : `- ${k.replace(/reward\.(m\d)/, (_, m: string) => `reward ${nameOf(r, m)}`)}: ${q(v)}`));
  return Object.entries(kept).map(([k, v]) => `- ${k}: ${k === 'lines' && v ? Object.entries(v as Record<string, string[]>).map(([n, xs]) => `${n} ${xs.map(q).join(' · ')}`).join(' / ') : Array.isArray(v) ? v.map(q).join(' · ') : q(v)}`);
}
const md = [`# E-0218 sample round ${ROUND} (Sonnet stand-in, after D-0624${ROUND === '1' ? '' : '; part D: the six lines, D-0625, D-0626'})`, '',
  `Each call type: the request (seed or variant), then every field as the game's check kept it; "(rejected)" keeps the fallback. Prompts as sent: \`prompts${ROUND === '1' ? '' : `-round${ROUND}`}.txt\`; raw replies: \`round${ROUND}.json\`.`, '',
  '| call | calls | all fields pass | rejected fields |', '|---|---|---|---|',
  ...[...KINDS, 'recruit'].filter(k => !ONLY || k === ONLY).map(k => { const rs = rows.filter(r => r.kind === k); return `| ${k} | ${rs.length} | ${rs.filter(r => !r.bad.length).length} | ${rs.flatMap(r => r.bad.map(b => `${r.id}: ${b}`)).join(', ') || '-'} |`; }), '',
  ...[...KINDS, 'recruit'].filter(k => !ONLY || k === ONLY).flatMap(k => [`## ${k}`, '', ...rows.filter(r => r.kind === k).flatMap(r => [`### ${r.id} (${r.note})`, ...fields(cases.find(c => c.id === r.id)!, r.kept), ...(r.bad.length ? [`- rejected: ${r.bad.join(', ')} · raw: ${r.bad.map(b => JSON.stringify(b.split('.').reduce<unknown>((o, x) => (o as Record<string, unknown> | undefined)?.[x], r.out))).join(' · ')}`] : []), ''])]),
];
writeFileSync(new URL(`samples/round${ROUND}.md`, root), md.join('\n'));
console.log(rows.map(r => `${r.id}: ${r.bad.length ? r.bad.join(',') : 'ok'}`).join('\n'));
