// E-0215: the recruit call's new greeting and card line (D-0594, D-0598) on Sonnet as the game-AI stand-in (never OpenAI).
// 12 recruits and 4 captives, each with a different most telling personality trait, met from hand-written ticket lines; one call
// each with the game's own prompt and check, single-shot, cached in raw/ (gitignored).
//   PREFIX=r2 v5/node_modules/.bin/tsx experiments/E-0215-…/lab.mts         (--dry: render the prompts only)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { callClaude } from '../../v5/src/ai/claude';
import { recruitPrompt } from '../../v5/src/ai/prompts/recruit';
import type { AiPrompt } from '../../v5/src/ai/types';
import { checkReply, greetingOf, mercCardLine, newGame, type RecruitReq } from '../../v5/src/engine';
import { newMerc } from '../../v5/src/engine/roster';
import { recruitRequest } from '../../v5/src/engine/text';

const root = new URL('./', import.meta.url), DRY = process.argv.includes('--dry'), PREFIX = process.env.PREFIX ?? 'r2';
for (const d of ['raw/', 'samples/']) mkdirSync(new URL(d, root), { recursive: true });

// hard-coded: the trait each sample leads with, and how it was met (a ticket's own words)
const RECRUITS: [string, string][] = [
  ['Lustful', 'a traveller with a knowing smile'], ['Proud', 'a fighter pulled from a burning wagon'], ['Cruel', 'a scarred raider drinking alone'],
  ['Greedy', 'a sellsword counting coins by the fire'], ['Craven', 'a deserter hiding in the hay loft'], ['Zealous', 'a pilgrim with a sun-mark on the brow'],
  ['Cynical', 'a drifter at the back table'], ['Gregarious', 'a wanderer who bought the whole room a round'], ['Quiet', 'a hunter who barely looked up'],
  ['Kind', 'a newcomer tending the wounded after the fight'], ['Lazy', 'a drifter asleep in the stable straw'], ['Reckless', 'a duelist with fresh cuts on both arms'],
];
const CAPTIVES: [string, string][] = [
  ['Wrathful', 'a bound bandit spitting curses'], ['Craven', 'a trembling cutpurse in chains'], ['Deceitful', 'a smiling smuggler in irons'], ['Lazy', 'a sullen poacher tied to a post'],
];
const PAIRS: Record<string, string> = { Brave: 'Craven', Craven: 'Brave', Calm: 'Wrathful', Wrathful: 'Calm', Humble: 'Proud', Proud: 'Humble', Patient: 'Reckless', Reckless: 'Patient',
  Gregarious: 'Quiet', Quiet: 'Gregarious', Kind: 'Cruel', Cruel: 'Kind', Stubborn: 'Fickle', Fickle: 'Stubborn', Zealous: 'Cynical', Cynical: 'Zealous', Chaste: 'Lustful', Lustful: 'Chaste',
  Honest: 'Deceitful', Deceitful: 'Honest', Temperate: 'Greedy', Greedy: 'Temperate', Diligent: 'Lazy', Lazy: 'Diligent' };

const s0 = newGame({ seed: 2151 });
const units = [...RECRUITS.map(([t, f]) => ({ t, f, captive: false })), ...CAPTIVES.map(([t, f]) => ({ t, f, captive: true }))].map((u, i) => {
  const id = `${u.captive ? 'c' : 'r'}${String(i + 1).padStart(2, '0')}`;
  const m = newMerc(s0, { captive: u.captive, battle: i % 3 ? 1 : 0, ticket: `Stranger (${u.captive ? 'captive' : 'recruit'}) ★★: ${u.f}`, dropLevel: 3 });
  // the lead trait first; the merc's other rolled personality traits stay unless they are its opposite
  const others = m.traits.filter(t => t.kind === 'personality' && t.name !== u.t && t.name !== PAIRS[u.t]).slice(0, 1);
  m.traits = [...m.traits.filter(t => t.kind !== 'personality'), { kind: 'personality', name: u.t }, ...others];
  s0.roster.met.push(m);
  s0.ai.requests = [];
  recruitRequest(s0, m, false);
  const req = s0.ai.requests.find(r => r.kind === 'recruit') as RecruitReq;
  return { id, m, req, traits: req.traits }; // every trait the prompt shows (body, mark, mood, personality)
});

async function call(key: string, p: AiPrompt): Promise<Record<string, unknown> | null> {
  const path = new URL(`raw/${PREFIX}-sonnet-${key}.json`, root);
  if (existsSync(path)) return (JSON.parse(readFileSync(path, 'utf8')) as { out: Record<string, unknown> | null }).out;
  try {
    const reply = await callClaude(p, 'sonnet', undefined, 180_000), out = JSON.parse(reply.text) as Record<string, unknown>;
    writeFileSync(path, JSON.stringify({ out, prompt: p }, null, 2));
    return out;
  } catch (e) { writeFileSync(path, JSON.stringify({ out: null, error: String(e), prompt: p }, null, 2)); return null; }
}

if (DRY) { for (const u of units) console.log(`--- ${u.id}\n${recruitPrompt(u.req).user}\n`); process.exit(0); }
const outs = await Promise.all(units.map(u => call(u.id, recruitPrompt(u.req))));
const cards = units.map((u, i) => {
  const out = outs[i] ?? {}, c = checkReply(u.req, out), ex = (c.ok.speechExamples as string[] | undefined) ?? [];
  return {
    id: u.id, captive: u.m.captive ?? false, traits: u.traits, found: u.req.found, name: (c.ok.name as string) ?? u.m.name, speech: (c.ok.speech as string) ?? '',
    greeting: (c.ok.greeting as string) ?? null, greetingRaw: out.greeting ?? null, cardLine: ex[0] ?? null, remark: ex[1] ?? null, bad: c.bad,
    stockGreeting: greetingOf(s0, u.m), stockCard: mercCardLine(s0, u.m), persona: (c.ok.persona as string) ?? '', bio: (c.ok.bio as string) ?? '',
    greetingWords: typeof out.greeting === 'string' ? out.greeting.split(/\s+/).length : 0,
  };
});
writeFileSync(new URL('samples/cards.json', root), JSON.stringify(cards, null, 2) + '\n');
const q = (x: string | null): string => (x ? `“${x}”` : '(rejected)');
const sheet = [
  '# E-0215 sample sheet: greetings and card lines (Sonnet stand-in)', '',
  `Round ${PREFIX.slice(1)} (${PREFIX === 'r3' ? 'the shipped prompt' : 'an earlier prompt'}). Each unit: the traits its prompt shows (body, mark, mood and personality; the first personality trait is the one it was built to lead with), how it was met, its tone words, then the greeting (first words on meeting, D-0594), the card line (what it says to you when you look in on it, D-0598) and the second, everyday remark. The stock line the game shows with the AI off is under each.`, '',
  ...cards.flatMap(c => [
    `## ${c.id} ${c.name}${c.captive ? ' (captive)' : ''}: ${c.traits.join(', ')}`,
    `Met as: ${c.found} · Tone: ${c.speech || '-'}`, '',
    `- Greeting: ${q(c.greeting)}`, `- Card line: ${q(c.cardLine)}`, `- Remark: ${q(c.remark)}`,
    `- Stock (AI off): greeting “${c.stockGreeting}” · card “${c.stockCard}”`, '',
  ]),
  'The stock tables (AI off, every personality trait, the captives\' defiant, pleading and sullen lines): GREET, CARD, DEFIANT, PLEADING, SULLEN in v5/src/engine/quest/dialogue.ts. Round 1 (the first prompt, one card-line example): samples/r1-sheet.md; round 2 (three card-line examples, the earlier greeting wording): samples/r2-sheet.md.', '',
];
writeFileSync(new URL('sheet.md', root), sheet.join('\n'));
console.log(JSON.stringify(cards.map(c => ({ id: c.id, traits: c.traits, greeting: c.greeting, raw: c.greeting ? undefined : c.greetingRaw, card: c.cardLine, remark: c.remark, bad: c.bad, words: c.greetingWords })), null, 1));
