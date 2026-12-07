// E-0475 lab: the live run call (both requests in one prompt, as the game asks it) on Haiku, the game-AI stand-in (never OpenAI), over
// departures whose deal holds a merc's remark. Week-one boards have only check, weak and resist matches, so a share of the boards get a
// counter mod (Thorns, Ethereal, Mirrored, Vampiric) or a faction weird mod on the first squad merc's fighting skill before the squad departs.
// With the AI off the mercs have no Talks line: each gets its voice archetype's talk cue (what the recruit call writes from) as its speech.
// Run from v5: PREFIX=round1|round2 npx tsx ../experiments/E-0475-*/lab.mts [--dry, CASE=n]   (raw answers in raw/<lab|round2>-NN.json; a cached one
// is reused). Writes lab-<PREFIX>.md. round1: the first wording (", in their own way, like:"); round2: after the cold read ("says it in their
// own words, in a tone like:", remarks in squad order, pool lines naming a way of fighting dropped).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { callClaude } from '../../v5/src/ai/claude';
import { callGroups, promptFor } from '../../v5/src/ai';
import { runOut } from '../../v5/src/ai/prompts/run';
import { aiRequests, checkReply, newGame, step, type GameState, type RunReq } from '../../v5/src/engine';
import { FACTIONS } from '../../v5/src/engine/data/factions';
import { attackSkill, unitArchetypes } from '../../v5/src/engine/roster';
import { ARCHETYPES, archetypeName } from '../../v5/src/engine/roster/archetypes';
import { findMerc } from '../../v5/src/engine/util';
import { forCmd } from '../../v5/test/board';
import { hardGame } from '../../v5/test/unlock-helpers';

const root = new URL('./', import.meta.url), N = Number(process.env.N ?? 30), PREFIX = process.env.PREFIX ?? 'round1';
mkdirSync(new URL('raw/', root), { recursive: true });
const MODS = ['Thorns', 'Ethereal', 'Mirrored', 'Vampiric'] as const;

function depart(seed: number, qi: number, twist: number): GameState {
  let s = qi >= 2 ? hardGame(seed) : newGame({ seed });
  const q = s.quest.board[qi]!;
  for (const cmd of [{ t: 'selectQuest', quest: q.id }, { t: 'fillSquad' }] as const) s = step(forCmd(s, cmd), cmd).state;
  const bq = s.quest.board.find(x => x.id === q.id)!, lead = findMerc(s, s.quest.plan.squad[0]!)!;
  if (twist % 3 === 1) bq.mods = [...bq.mods, MODS[(seed + qi) % MODS.length]!];
  if (twist % 3 === 2) bq.faction = { id: FACTIONS[seed % FACTIONS.length]!.id, envoy: 'Envoy', favour: {}, weird: { kind: 'skill', skill: attackSkill(lead) } };
  for (const m of s.roster.mercs) if (!m.speech) { const a = ARCHETYPES.find(x => x.name === archetypeName(m.voice ?? m.archetypes?.[0] ?? unitArchetypes(s.seed, m)[0]?.name ?? '')); m.speech = a?.talk ?? ''; }
  for (const cmd of [{ t: 'confirmPlan' }, { t: 'endWeek' }] as const) s = step(forCmd(s, cmd), cmd).state;
  return s;
}

const cases: { n: number; seed: number; qi: number; s: GameState; group: RunReq[]; before: RunReq }[] = [];
for (let seed = 1, twist = 0; cases.length < N && seed < 200; seed++) for (const qi of [0, 1, 2]) {
  if (cases.length >= N) break;
  const s = depart(seed, qi, twist), g = callGroups(aiRequests(s)).find(x => x[0]!.kind === 'run') as RunReq[] | undefined, before = g?.find(r => !r.after);
  if (!g || !before?.remarks?.some(x => x.id)) continue;
  twist++;
  cases.push({ n: cases.length + 1, seed, qi, s, group: g, before });
}
// --dry: write case CASE's full prompt (default 1) to coldread-prompt.txt, as test/prompts/run.txt is written, for the zero-context cold read
if (process.argv.includes('--dry')) {
  const p = promptFor(cases[Number(process.env.CASE ?? 1) - 1]!.group);
  writeFileSync(new URL('coldread-prompt.txt', root), `=== system\n${p.system}\n\n=== user\n${p.user}\n\n=== schema\n${JSON.stringify(p.schema, null, 1)}\n`);
  console.log(p.user, `\n${p.system.length + p.user.length} chars`); process.exit(0);
}

async function call(c: typeof cases[number]): Promise<Record<string, unknown> | null> {
  const path = new URL(`raw/${PREFIX === 'round1' ? 'lab' : PREFIX}-${String(c.n).padStart(2, '0')}.json`, root);
  if (existsSync(path)) return (JSON.parse(readFileSync(path, 'utf8')) as { out: Record<string, unknown> | null }).out;
  const p = promptFor(c.group);
  try {
    const out = JSON.parse((await callClaude(p, 'haiku', undefined, 180_000)).text) as Record<string, unknown>;
    writeFileSync(path, JSON.stringify({ out, prompt: p }, null, 1));
    return out;
  } catch (e) { writeFileSync(path, JSON.stringify({ out: null, error: String(e), prompt: p }, null, 1)); return null; }
}
const outs = await Promise.all(cases.map(call));

// a stat word: a number, a percent, or the engine's own terms (E-0468: "x2", "fights weaker" were copied from the facts)
const STAT = /\d|%|\bdamage\b|\bbonus\b|\bstats?\b|\btimes\b|\bx\d|\bmultiplier\b|\bweaker\b|\bstronger\b/i;
const words = (x: string): string[] => x.toLowerCase().replace(/[^a-z' ]/g, ' ').split(/\s+/).filter(Boolean);
const copied = (t: string, like: string[]): number => Math.max(0, ...like.map(l => { const d = new Set(words(l)), w = words(t); return w.filter(x => d.has(x)).length / Math.max(1, w.length); }));
const kind = (a: string): string => (a.includes(' needs ') ? 'check' : /client wants the fighting|mercs, and/.test(a) ? 'weird' : a.includes('weak to') ? 'weak' : a.includes('shrug off') ? 'resist' : a.includes('on its feet') ? 'keeps' : 'counter');
type Row = { n: number; who: string; kind: string; sure: boolean; about: string; like: string[]; intro: { speaker: string; text: string }[]; said?: string; stat: boolean; copy: number; arch: string };
const rows: Row[] = [];
cases.forEach((c, i) => {
  const out = outs[i], ok = out ? checkReply(c.before, runOut(out).before).ok : {}, intro = (ok.intro as { speaker: string; text: string }[] | undefined) ?? [];
  for (const x of c.before.remarks!.filter(y => y.id)) {
    const m = findMerc(c.s, x.id!)!, said = intro.find(b => b.speaker === x.id)?.text;
    rows.push({ n: c.n, who: `${x.id} ${m.name.split(' ')[0]}`, kind: kind(x.about), sure: !!x.sure, about: x.about, like: x.like ?? [], intro, said, stat: !!said && STAT.test(said), copy: said ? copied(said, x.like ?? []) : 0,
      arch: archetypeName(m.voice ?? m.archetypes?.[0] ?? unitArchetypes(c.s.seed, m)[0]?.name ?? '') ?? '' });
  }
});
const spoke = rows.filter(r => r.said), kinds = [...new Set(rows.map(r => r.kind))];
const summary = [`# E-0475 lab, ${PREFIX}: ${cases.length} departures, ${rows.length} merc remarks dealt, on Haiku`, '',
  `- the remark's merc speaks in the intro: ${spoke.length} of ${rows.length} (${kinds.map(k => `${k} ${rows.filter(r => r.kind === k && r.said).length}/${rows.filter(r => r.kind === k).length}`).join(', ')})`,
  `- replies rejected or missing: ${outs.filter(o => !o).length}`,
  `- stat words in the merc's bubble: ${spoke.filter(r => r.stat).length} of ${spoke.length}`,
  `- a dealt pool line word for word (80% or more of its words in one): ${spoke.filter(r => r.copy >= 0.8).length} of ${spoke.length}`, '',
  ...rows.map(r => `${r.n}. ${r.who} [${r.arch}; ${r.kind}, ${r.sure ? 'sure' : 'worried'}]${r.stat ? ' STAT' : ''}${r.copy >= 0.8 ? ' COPY' : ''}\n   fact: ${r.about}\n   dealt: ${r.like.map(l => `"${l}"`).join(' / ')}\n   intro: ${r.intro.map(b => `${b.speaker}: "${b.text}"`).join(' | ') || '(none)'}`)];
writeFileSync(new URL(`lab-${PREFIX}.md`, root), summary.join('\n') + '\n');
console.log(summary.join('\n'));
