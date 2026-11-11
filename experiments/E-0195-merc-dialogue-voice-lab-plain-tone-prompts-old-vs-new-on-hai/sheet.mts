// E-0195: the designer's blind sheet from samples/lines.json and samples/cards.json (lab.mts). Picks are hashed (fixed salt), never
// hand-chosen: 20 new-prompt lines per model (at most 2 per situation), 8 old-prompt lines (4 per model, from those failing the new
// shortUtterance), 6 stock lines; shuffled
// together, numbered with no source. Personas: recruits r01-r10 from Haiku's new cards, r11-r20 from Sonnet's. key.md maps it back.
//   v5/node_modules/.bin/tsx experiments/E-0195-…/sheet.mts
import { readFileSync, writeFileSync } from 'node:fs';
import { shortUtterance } from '../../v5/src/engine/quest/dialogue';
import { hash } from '../../v5/src/engine/util';

const root = new URL('./', import.meta.url);
type Line = { text: string; where: string; speaker: string; situation: string; multi: boolean; model: string; ver: string };
const lines = JSON.parse(readFileSync(new URL('samples/lines.json', root), 'utf8')) as Line[];
const cards = JSON.parse(readFileSync(new URL('samples/cards.json', root), 'utf8')) as Record<string, { id: string; name: string; persona: string; speech: string; speechExamples: string[] }[]>;
const SALT = 'E-0195';
const order = <T>(xs: T[], key: (x: T) => string): T[] => [...xs].sort((a, b) => hash(`${SALT}:${key(a)}`) - hash(`${SALT}:${key(b)}`));
const lineKey = (l: Line): string => `${l.model}:${l.ver}:${l.situation}:${l.where}:${l.speaker}:${l.text}`;

// old lines: only those the new check rejects (the long, quippy class the designer called cheesy), still hashed, not hand-picked
function pick(model: string, ver: string, n: number, perSituation: number): Line[] {
  const out: Line[] = [], seen: Record<string, number> = {};
  for (const l of order(lines.filter(x => x.model === model && x.ver === ver && (ver === 'new' || shortUtterance(x.text) === null)), lineKey)) {
    if ((seen[l.situation] ?? 0) >= perSituation) continue;
    seen[l.situation] = (seen[l.situation] ?? 0) + 1; out.push(l);
    if (out.length === n) break;
  }
  return out;
}
// the context a reader sees: what the moment is, never which prompt or model
const context = (l: Line): string => {
  if (l.where.startsWith('report')) return 'end-of-week report';
  if (l.where === 'reward win') return 'on the way home, quest won';
  if (l.where === 'reward loss') return 'on the way home, quest lost';
  const phase = l.where.split(' ')[1];
  return ({ before: 'before an encounter', win: 'after a won fight', pass: 'after a passed check', fail: 'after a failed check' } as Record<string, string>)[phase!] ?? 'on a quest';
};
const STOCK: { text: string; context: string }[] = [
  { text: 'We earned this one.', context: 'on the way home, quest won' },
  { text: 'At least we got out.', context: 'on the way home, quest lost' },
  { text: 'Is everyone still standing?', context: 'after a won fight' },
  { text: 'It only hurts when I breathe.', context: 'end-of-week report' },
  { text: 'Nothing to do again.', context: 'end-of-week report' },
  { text: 'Watch the flank.', context: 'before an encounter' },
];
const items = [
  ...pick('haiku', 'new', 20, 2).map(l => ({ text: l.text, context: context(l), source: `new prompt, Haiku (${l.situation}, ${l.where}, ${l.speaker})${shortUtterance(l.text) ? '' : ', FAILS shortUtterance'}` })),
  ...pick('sonnet', 'new', 20, 2).map(l => ({ text: l.text, context: context(l), source: `new prompt, Sonnet (${l.situation}, ${l.where}, ${l.speaker})${shortUtterance(l.text) ? '' : ', FAILS shortUtterance'}` })),
  ...pick('haiku', 'old', 4, 1).map(l => ({ text: l.text, context: context(l), source: `OLD prompt, Haiku (${l.situation}, ${l.where}, ${l.speaker})` })),
  ...pick('sonnet', 'old', 4, 1).map(l => ({ text: l.text, context: context(l), source: `OLD prompt, Sonnet (${l.situation}, ${l.where}, ${l.speaker})` })),
  ...STOCK.map(x => ({ ...x, source: 'stock line (engine/quest/dialogue.ts)' })),
];
const shuffled = order(items, x => `${x.source}:${x.text}`);
// personas: the fix round's cards (the final prompts, D-0548 items 8 and 9; the model's own persona text, also when the 140-character
// check rejected it, which key.md marks), r01-r10 from Haiku and r11-r20 from Sonnet, with their traits
const r2 = JSON.parse(readFileSync(new URL('samples/r2fix-cards.json', root), 'utf8')) as Record<string, { id: string; name: string; persona: string; personaRaw: string; speech: string; speechExamples: string[]; traits: string[] }[]>;
const personas = [...r2.haiku!.slice(0, 10).map(c => ({ c, src: 'Haiku' })), ...r2.sonnet!.slice(10, 20).map(c => ({ c, src: 'Sonnet' }))];

const sheet = [
  '# Merc speech: blind read (E-0195)',
  '',
  'Mark each line **fine** or **cheesy** (a word of why helps). The bracket says the moment, nothing else. Then the same for each persona (the traits it was written from are in brackets) and its tone words.',
  '',
  '## Lines',
  '',
  ...shuffled.map((x, i) => `${i + 1}. "${x.text}" _(${x.context})_`),
  '',
  '## Personas and tone words',
  '',
  ...personas.map(({ c }, i) => `P${i + 1}. **${c.name}** (${c.traits.join(', ') || 'no personality trait'}): ${c.personaRaw || '(none)'} Tone: ${c.speech || '(none)'}. Examples: ${c.speechExamples.length ? c.speechExamples.map(e => `"${e}"`).join(' ') : '(none)'}`),
  '',
].join('\n');
const key = [
  '# E-0195 answer key (do not show the designer before the marks)',
  '',
  ...shuffled.map((x, i) => `${i + 1}. ${x.source}`),
  '',
  ...personas.map(({ c, src }, i) => `P${i + 1}. ${src}, final prompt, ${c.id}${c.persona ? '' : `, persona REJECTED by the 140-character check (${c.personaRaw.length})`}`),
  '',
].join('\n');
writeFileSync(new URL('sheet.md', root), sheet);
writeFileSync(new URL('key.md', root), key);
console.log(`${shuffled.length} lines, ${personas.length} personas`);
