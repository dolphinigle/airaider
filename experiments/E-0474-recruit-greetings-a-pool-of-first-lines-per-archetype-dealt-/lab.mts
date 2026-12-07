// E-0474 lab: the live recruit call on Haiku (the game-AI stand-in, never OpenAI), 36 met recruits over seeds 1-36, each with a ticket lean
// on a different skill (so the greeting is dealt a skill, D-0641). Counts the greetings that follow the "Yeah, I'm X. I'm a Y" shape.
// Run from v5: PREFIX=before|after npx tsx ../experiments/E-0474-*/lab.mts   (--dry: print the first prompt only). Raw answers in raw/<PREFIX>-*.json.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { callClaude } from '../../v5/src/ai/claude';
import { promptFor } from '../../v5/src/ai';
import { checkReply, newGame, type RecruitReq } from '../../v5/src/engine';
import { ALL_SKILLS } from '../../v5/src/engine/data/content';
import { newMerc } from '../../v5/src/engine/roster';
import { recruitRequest } from '../../v5/src/engine/text';

const root = new URL('./', import.meta.url), PREFIX = process.env.PREFIX ?? 'before', N = 36;
mkdirSync(new URL('raw/', root), { recursive: true });
const units = Array.from({ length: N }, (_, i) => {
  const s = newGame({ seed: i + 1 }), skill = ALL_SKILLS[i % ALL_SKILLS.length]!;
  const m = newMerc(s, { leans: [{ group: 'Skill', name: skill, star: 2, strength: 'guaranteed' }], battle: i % 3 ? 1 : 0, ticket: 'Stranger (recruit) ★★: a drifter at the back table' });
  s.roster.met.push(m); s.ai.requests = [];
  recruitRequest(s, m, false);
  return { i, req: s.ai.requests.find(r => r.kind === 'recruit') as RecruitReq };
});
if (process.argv.includes('--dry')) { const p = promptFor(units[0]!.req); console.log(p.user, `\n${p.system.length + p.user.length} chars`); process.exit(0); }

async function call(u: typeof units[number]): Promise<Record<string, unknown> | null> {
  const path = new URL(`raw/${PREFIX}-${String(u.i + 1).padStart(2, '0')}.json`, root);
  if (existsSync(path)) return (JSON.parse(readFileSync(path, 'utf8')) as { out: Record<string, unknown> | null }).out;
  const p = promptFor(u.req);
  try {
    const out = JSON.parse((await callClaude(p, 'haiku', undefined, 180_000)).text) as Record<string, unknown>;
    writeFileSync(path, JSON.stringify({ out, prompt: p }, null, 1));
    return out;
  } catch (e) { writeFileSync(path, JSON.stringify({ out: null, error: String(e), prompt: p }, null, 1)); return null; }
}
const outs = await Promise.all(units.map(call));

// The shape the designer flagged: the greeting opens with a self-introduction, the name ("Yeah, I'm Bo." / "Bo here." / "Name's Bo.")
// or what they are ("I'm a cook." / "I do magic." / "I fix things."): after an optional filler word, the first sentence starts with
// I/I'm/I've/Name's/Call me/the first name.
const FILLER = /^(?:(?:yeah|so|well|uh+|um+|hey|hi|hello|oh|look|right|okay|ok|aye|mm+|huh|ah|eh|hm+|alright|greetings|evening|morning)\b[,.!…-]*\s*)*/i;
const selfIntro = (g: string, first: string): boolean => {
  const t = g.replace(FILLER, '');
  return new RegExp(`^(?:i\\b|i'm\\b|i've\\b|i'll\\b|name'?s\\b|the name'?s\\b|call me\\b|${first}\\b)`, 'i').test(t);
};
// the exact "X, I'm <name>. I'm a/I do <job>" double: a name sentence then an "I ..." sentence
const nameThenJob = (g: string, first: string): boolean => {
  const [a = '', b = ''] = g.replace(FILLER, '').split(/(?<=[.!?…])\s+/);
  return new RegExp(`\\b${first}\\b|^name'?s|^call me`, 'i').test(a) && /^(i\b|i'm\b|i've\b|i can\b)/i.test(b.replace(FILLER, ''));
};
// how much of a greeting is a dealt pool line word for word: the share of its words found in the closest dealt line
const words = (x: string): string[] => x.toLowerCase().replace(/[^a-z' ]/g, ' ').split(/\s+/).filter(Boolean);
const overlap = (g: string, r: RecruitReq): number => Math.max(0, ...r.archetypes.filter(a => a.greet).map(a => { const d = new Set(words(a.greet!)), w = words(g); return w.filter(x => d.has(x)).length / w.length; }));
const rows = units.map((u, n) => {
  const out = outs[n] ?? {}, c = checkReply(u.req, out), g = (c.ok.greeting as string | undefined) ?? null, first = u.req.name.split(' ')[0]!;
  return { n: u.i + 1, name: u.req.name, named: u.req.named, does: u.req.does ?? '', voice: (c.ok.voice as string) ?? '', greeting: g, raw: g ? undefined : out.greeting,
    self: g ? selfIntro(g, first) : false, nameJob: g ? nameThenJob(g, first) : false, says: g ? new RegExp(`\\b${first}\\b`).test(g) : false, copy: g ? overlap(g, u.req) : 0, dealt: u.req.archetypes.find(a => a.name === c.ok.voice)?.greet ?? '', open: g ? g.split(/[\s,.!?]+/)[0]!.toLowerCase() : '' };
});
const ok = rows.filter(r => r.greeting), pct = (k: number): string => `${k} of ${ok.length}`;
const opens = Object.entries(ok.reduce<Record<string, number>>((a, r) => ((a[r.open] = (a[r.open] ?? 0) + 1), a), {})).sort((a, b) => b[1] - a[1]);
const summary = [`# E-0474 lab, ${PREFIX}: ${N} recruits on Haiku`, '',
  `- greetings kept: ${ok.length} of ${N}`,
  `- open with a self-introduction (after a filler: I/I'm/Name's/Call me/the name): ${pct(ok.filter(r => r.self).length)}`,
  `- the name sentence then an "I ..." sentence: ${pct(ok.filter(r => r.nameJob).length)}`,
  `- say the first name: ${pct(ok.filter(r => r.says).length)} (dealt named: ${ok.filter(r => r.named).length}; said when not dealt: ${ok.filter(r => r.says && !r.named).length})`,
  `- mostly a dealt line word for word (70% or more of its words in one): ${pct(ok.filter(r => r.copy >= 0.7).length)}`,
  `- first words: ${opens.map(([w, k]) => `${w} ${k}`).join(', ')}`, '',
  ...rows.map(r => `${r.n}. [${r.voice}${r.named ? ', named' : ''}; ${r.does}]${r.self ? ' SELF' : ''}${r.nameJob ? ' NAME+JOB' : ''} ${r.greeting ? `"${r.greeting}"` : `(rejected: ${JSON.stringify(r.raw)})`}${r.dealt ? `\n   dealt for ${r.voice}: "${r.dealt}"` : ''}`)];
writeFileSync(new URL(`lab-${PREFIX}.md`, root), summary.join('\n') + '\n');
console.log(summary.join('\n'));
