// E-0477 lab: the live recruit call on Haiku (the game-AI stand-in, never OpenAI), 36 met recruits over seeds 1-36 (E-0474's set). Reads the
// card's second speech example (the everyday remark) against the remark dealt for the voice it took: a shared content word (the motif
// copied), most of its words from it (a copy), a figurative word. The before numbers are the designer's own log (before.py).
// Run from v5: PREFIX=after npx tsx ../experiments/E-0477-*/lab.mts   (--dry: print the first prompt only). Raw answers in raw/<PREFIX>-*.json.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { callClaude } from '../../v5/src/ai/claude';
import { promptFor } from '../../v5/src/ai';
import { checkReply, newGame, type RecruitReq } from '../../v5/src/engine';
import { ALL_SKILLS } from '../../v5/src/engine/data/content';
import { newMerc } from '../../v5/src/engine/roster';
import { recruitRequest } from '../../v5/src/engine/text';

const root = new URL('./', import.meta.url), PREFIX = process.env.PREFIX ?? 'after', N = 36;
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

const STOP = new Set("the a an and or but to of in on at for with my your our his her its their this that these those is are was were be been it's i'm you're don't can't won't just again still all some any too very so not no yes oh hm ugh well okay what who how why when where there here then than have has had get got gets one ones like about from into out over today tonight morning later more less much much good bad little long whole always never ever really thing things someone somebody anyone everyone nobody".split(' '));
const words = (x: string): string[] => x.toLowerCase().replace(/[^a-z' ]/g, ' ').split(/\s+/).filter(Boolean);
const content = (x: string): string[] => words(x).map(w => w.replace(/'s$/, '').replace(/s$/, '')).filter(w => w.length > 3 && !STOP.has(w));
const FIG = /\b(bites?|biting|bit me|stings?|howls?|whispers?|screams?|groans?)\b/i;
const rows = units.map((u, n) => {
  const out = outs[n] ?? {}, c = checkReply(u.req, out), ex = (c.ok.speechExamples as string[] | undefined) ?? [], voice = (c.ok.voice as string) ?? '';
  const dealt = u.req.archetypes.find(a => a.name === voice)?.remark ?? '', second = ex[1] ?? '', d = new Set(content(dealt)), w = words(second), dw = new Set(words(dealt));
  return { n: u.i + 1, voice, ex, dealt, motif: content(second).filter(x => d.has(x)), copy: w.length ? w.filter(x => dw.has(x)).length / w.length : 0, fig: ex.some(x => FIG.test(x)) };
});
const ok = rows.filter(r => r.ex.length >= 2), pct = (k: number): string => `${k} of ${ok.length}`;
const summary = [`# E-0477 lab, ${PREFIX}: ${N} recruits on Haiku`, '',
  `- cards with two speech examples: ${ok.length} of ${N}`,
  `- the remark shares a content word with its voice's dealt remark (motif carried): ${pct(ok.filter(r => r.motif.length).length)}`,
  `- 70% or more of its words from the dealt remark: ${pct(ok.filter(r => r.copy >= 0.7).length)}`,
  `- a figurative word (bite, sting, howl, whisper...) in either line: ${pct(ok.filter(r => r.fig).length)}`, '',
  ...rows.map(r => `${r.n}. [${r.voice}]${r.motif.length ? ` MOTIF(${r.motif.join(',')})` : ''}${r.copy >= 0.7 ? ' COPY' : ''}${r.fig ? ' FIG' : ''} ${r.ex.map(x => `"${x}"`).join(' / ')}\n   dealt for ${r.voice}: "${r.dealt}"`)];
writeFileSync(new URL(`lab-${PREFIX}.md`, root), summary.join('\n') + '\n');
console.log(summary.join('\n'));
