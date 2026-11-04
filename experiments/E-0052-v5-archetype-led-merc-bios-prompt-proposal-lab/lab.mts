// Offline prompt comparison. --render writes all prompts without calling a model.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { aiRequests, checkReply, newGame } from '../../v5/src/engine/index';
import { recruitPrompt } from '../../v5/src/ai/prompts/recruit';
import { callCodex } from '../../v5/src/ai/codex';
import type { RecruitReq } from '../../v5/src/engine/types';

const fixtures = [
  { id: 'ryekie', gender: 'man', race: 'wolfkin', background: 'Mercenary', traits: ['Strong', 'Brave', 'Generous'], persona: 'loud, sunny musclehead', twist: 'acts dense, but is actually sharp and reads people well' },
  { id: 'akashi', gender: 'man', race: 'human', background: 'Sailor', traits: ['Brave', 'Proud', 'Shy'], persona: 'brash, tough young adult', twist: 'sincere praise flusters him more than a fight' },
  { id: 'anis', gender: 'woman', race: 'human', background: 'Hunter', traits: ['Cheerful', 'Cynical', 'Sociable'], persona: 'lively, sarcastic jokester', twist: 'keeps others laughing, but quietly draws a line when they get close' },
  { id: 'rapi', gender: 'woman', race: 'elf', background: 'Soldier', traits: ['Quiet', 'Dutiful', 'Reserved'], persona: 'aloof, reliable soldier', twist: 'cold to strangers, quietly kind to the few who have earned her trust' },
  { id: 'lazy-genius', gender: 'man', race: 'catfolk', background: 'Apprentice', traits: ['Clever', 'Lazy', 'Patient'], persona: 'lazy, reclusive alchemist', twist: 'a brilliant brewer who works only when bribed with honey cakes' },
  { id: 'cynic', gender: 'man', race: 'human', background: 'Mercenary', traits: ['Greedy', 'Cruel', 'Loner'], persona: 'bitter, selfish sellsword', twist: 'sneers at every noble cause; his loyalty lasts exactly as long as the pay' },
];
const raw = new URL('./raw/', import.meta.url), prompts = new URL('./prompts/', import.meta.url), samples = new URL('./samples/', import.meta.url);
for (const dir of [raw, prompts, samples]) mkdirSync(dir, { recursive: true });
const jobs = fixtures.flatMap((f, i) => {
  const original = aiRequests(newGame({ seed: 7 + i })).find(r => r.kind === 'recruit') as RecruitReq;
  const req = { ...original, id: `bio-lab-${f.id}`, captive: false, fixed: true, race: f.race, gender: f.gender, background: f.background, traits: f.traits, found: 'a wandering mercenary', initial: f.id[0]!.toUpperCase() };
  const base = recruitPrompt(req);
  return (process.argv.includes('--round-two') ? ['D'] : ['A', 'B', 'C']).map(variant => {
    const p = { ...base };
    if (variant !== 'A') p.user = p.user.replace(/^backstory:.*$/m,
      `backstory: a short character bio under one hundred forty characters: their outward manner and a specific personal twist, told plainly about ${f.gender === 'man' ? 'him (he)' : 'her (she)'}.`);
    if (variant === 'C' || variant === 'D') p.user = p.user.replace(/^First seen as:.*$/m, `Persona: ${f.persona}; ${f.twist}.`);
    if (variant === 'D') {
      p.system = 'You write character cards for a gritty fantasy mercenary game. Plain, concrete words. Copy choice labels exactly. Keep numbers out of prose.';
      p.user = p.user.replace(/^backstory:.*$/m, `bio: introduce who ${f.gender === 'man' ? 'he is' : 'she is'} now in a sentence under one hundred forty characters. Make the supplied persona and its twist clear through everyday behaviour.`);
      const schema = JSON.parse(JSON.stringify(p.schema));
      schema.properties.bio = schema.properties.backstory; delete schema.properties.backstory;
      schema.required = schema.required.map((k: string) => k === 'backstory' ? 'bio' : k);
      p.schema = schema;
    }
    writeFileSync(new URL(`${f.id}-${variant}.json`, prompts), JSON.stringify(p, null, 2) + '\n');
    return { fixture: f.id, variant, req, prompt: p, intended: { persona: f.persona, twist: f.twist } };
  });
});
writeFileSync(new URL('fixtures.json', samples), JSON.stringify(fixtures, null, 2) + '\n');
if (process.argv.includes('--render')) { console.log(`Rendered ${jobs.length} full prompts and schemas; no calls.`); process.exit(0); }
const results = await Promise.all(jobs.map(async job => {
  const file = new URL(`${job.fixture}-${job.variant}.json`, raw);
  if (process.argv.includes('--resume') && (() => { try { readFileSync(file); return true; } catch { return false; } })()) return JSON.parse(readFileSync(file, 'utf8'));
  const start = Date.now();
  let result;
  try {
    const reply = await callCodex(job.prompt, 'codex-luna');
    const out = JSON.parse(reply.text), checked = checkReply(job.req, job.variant === 'D' ? { ...out, backstory: out.bio } : out);
    result = { fixture: job.fixture, variant: job.variant, intended: job.intended, bio: job.variant === 'D' ? out.bio : out.backstory, bad: checked.bad, ms: Date.now() - start, tokensIn: reply.tokensIn, tokensOut: reply.tokensOut, out };
  } catch (e) { result = { fixture: job.fixture, variant: job.variant, error: String(e), ms: Date.now() - start }; }
  writeFileSync(file, JSON.stringify(result, null, 2) + '\n');
  console.log(`${job.fixture} ${job.variant}: ${result.bio ?? result.error}${result.bad?.length ? ` [rejected: ${result.bad}]` : ''}`);
  return result;
}));
writeFileSync(new URL(process.argv.includes('--round-two') ? 'round-two.json' : 'results.json', samples), JSON.stringify(results, null, 2) + '\n');
