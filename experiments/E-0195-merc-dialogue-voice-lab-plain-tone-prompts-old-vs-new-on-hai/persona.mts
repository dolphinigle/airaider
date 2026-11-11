// E-0195 round 4 and 5 (and later persona rounds): the persona only. The same 20 recruits as lab2.mts (starters of seeds 101-107, quirks on
// r05, r12, r19), the current recruit prompt, Haiku and Sonnet, single-shot (cached in raw/<PREFIX>-*).
//   PREFIX=r5 v5/node_modules/.bin/tsx experiments/E-0195-…/persona.mts
// Automatic marks per card: follows the dealt shape (round 5: the openers and the sentence count), length (the 180-character check), words, sentences, a label ("Flaw:"),
// a "so she / so he / so they" clause. Whether it reads pleasant or harsh for its traits is read by hand (README).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { callClaude } from '../../v5/src/ai/claude';
import { personaShape, recruitPrompt } from '../../v5/src/ai/prompts/recruit';
import type { AiPrompt } from '../../v5/src/ai/types';
import { aiRequests, checkReply, newGame, type RecruitReq } from '../../v5/src/engine';
import { P } from '../../v5/src/engine/params';
import { QUIRKS } from '../../v5/src/engine/text/atoms';

const root = new URL('./', import.meta.url);
for (const d of ['raw/', 'samples/']) mkdirSync(new URL(d, root), { recursive: true });
const PREFIX = process.env.PREFIX ?? 'r5';
const MODELS = ['haiku', 'sonnet'] as const;
const NEGATIVE = new Set(['Craven', 'Wrathful', 'Proud', 'Reckless', 'Cruel', 'Fickle', 'Cynical', 'Lustful', 'Deceitful', 'Greedy', 'Lazy']);
const QUIRK_OF: Record<string, string> = { r05: QUIRKS[4]!, r12: QUIRKS[0]!, r19: QUIRKS[3]! };
const R = (i: number): string => `r${String(i + 1).padStart(2, '0')}`;

const recruits: { id: string; req: RecruitReq; personality: string[] }[] = [];
for (const seed of [101, 102, 103, 104, 105, 106, 107]) {
  const s = newGame({ seed });
  for (const r of aiRequests(s).filter((x): x is RecruitReq => x.kind === 'recruit')) {
    const m = s.roster.mercs.find(x => x.id === r.ref)!, id = R(recruits.length), { quirk: _dealt, ...rest } = r;
    recruits.push({ id, req: { ...rest, id: `recruit:s${seed}:${r.ref}`, ...(QUIRK_OF[id] ? { quirk: QUIRK_OF[id] } : {}) }, personality: m.traits.filter(t => t.kind === 'personality').map(t => t.name) });
  }
}
recruits.length = 20;

async function call(model: string, key: string, p: AiPrompt): Promise<Record<string, unknown> | null> {
  const path = new URL(`raw/${PREFIX}-${model}-${key}.json`, root);
  if (existsSync(path)) return (JSON.parse(readFileSync(path, 'utf8')) as { out: Record<string, unknown> | null }).out;
  try {
    const reply = await callClaude(p, model as 'haiku' | 'sonnet', undefined, 180_000), out = JSON.parse(reply.text) as Record<string, unknown>;
    writeFileSync(path, JSON.stringify({ out, prompt: p }, null, 2));
    return out;
  } catch (e) { writeFileSync(path, JSON.stringify({ out: null, error: String(e), prompt: p }, null, 2)); return null; }
}

const results: Record<string, unknown> = {}, cardsBy: Record<string, unknown[]> = {};
const all = await Promise.all(MODELS.map(model => Promise.all(recruits.map(x => call(model, `recruit-${x.id}`, recruitPrompt(x.req))))));
MODELS.forEach((model, mi) => {
  const cards = recruits.map((x, i) => {
    const out = all[mi]![i] ?? {}, ok = checkReply(x.req, out).ok, raw = typeof out.persona === 'string' ? out.persona : '', [open, second] = personaShape(x.req);
    const parts = raw.split(/(?<=[.!?])\s+/).filter(Boolean), sentences = parts.length;
    const followsShape = raw.startsWith(open) && (second ? sentences === 2 && parts[1]!.startsWith(second) : sentences === 1);
    return {
      id: x.id, name: (ok.name as string) ?? (x.req.fallback as { name: string }).name, traits: x.personality, harsh: x.personality.filter(t => NEGATIVE.has(t)),
      open, second, followsShape, secondSentence: parts[1] ?? '', persona: (ok.persona as string) ?? '', personaRaw: raw, speech: (ok.speech as string) ?? '', speechExamples: (ok.speechExamples as string[]) ?? [],
      startsDealt: raw.startsWith(open), chars: raw.length, words: raw.split(/\s+/).filter(Boolean).length, sentences,
      label: /(^|\.\s+)[A-Z][a-z]+:/.test(raw), soClause: /\bso (she|he|they)\b/i.test(raw),
    };
  });
  cardsBy[model] = cards;
  results[model] = {
    followsShape: cards.filter(c => c.followsShape).map(c => c.id).length, missedShape: cards.filter(c => !c.followsShape).map(c => c.id),
    startsDealt: cards.filter(c => c.startsDealt).length, threeOrMoreSentences: cards.filter(c => c.sentences > 2).map(c => c.id), within180: cards.filter(c => c.chars <= P.ai.personaChars).length,
    underWords25: cards.filter(c => c.words < 25).length, twoSentencesOrFewer: cards.filter(c => c.sentences <= 2).length,
    labels: cards.filter(c => c.label).map(c => c.id), soClauses: cards.filter(c => c.soClause).map(c => c.id),
    maxChars: Math.max(...cards.map(c => c.chars)), kept: cards.filter(c => c.persona).length,
    personas: cards.map(c => `${c.id} [${c.traits.join(', ')}]${c.harsh.length ? ` harsh: ${c.harsh.join(', ')}` : ' pleasant'} shape=${c.open}/${c.second || '-'}${c.followsShape ? '' : ' (MISSED)'} ${c.chars}c ${c.words}w ${c.sentences}s | ${c.personaRaw}`),
  };
});
writeFileSync(new URL(`samples/${PREFIX}-results.json`, root), JSON.stringify(results, null, 2) + '\n');
writeFileSync(new URL(`samples/${PREFIX}-cards.json`, root), JSON.stringify(cardsBy, null, 2) + '\n');
console.log(JSON.stringify(results, null, 2));
