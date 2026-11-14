// E-0218 part E (D-0627): the report call's face field, before or after the text, on six varied weeks (Sonnet stand-in, never OpenAI).
// Each week: seed 1's report request with three or four speakers given notes of different kinds; one call per order, cached in raw/.
//   v5/node_modules/.bin/tsx experiments/E-0218-…/faces-lab.mts
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { callClaude } from '../../v5/src/ai/claude';
import { reportPrompt } from '../../v5/src/ai/prompts/report';
import type { AiPrompt } from '../../v5/src/ai/types';
import { checkReply, type ReportReq } from '../../v5/src/engine';
const root = new URL('./', import.meta.url);
const base = (JSON.parse(readFileSync(new URL('raw/requests.json', root), 'utf8')) as Record<string, ReportReq>)['report-s1']!;
const who = ['Ines Ashford (blunt, few words)', 'Yara Stone (cheerful, chatty)', 'Sela Thorne (quiet, unsure)', 'Brakka Vane (gruff, loud)'];
const WEEKS: string[][] = [
  ['lost Tess Moore on the job', 'came home hurt, a cracked rib', 'won the job: Ash Woods Ambush'],
  ['brought home a rich purse', 'levelled up', 'is new to the company this week'],
  ['failed the job: Old Mill Horrors', 'went without food', 'is in low spirits', 'had no Job this week'],
  ['saw the company reach a new Prestige rung', 'got better at Cooking', 'worked at the Farm'],
  ['saw Edda Ember leave the company', 'wanted to level up but Morale is too low', 'found a fine potential recruit'],
  ['came home hurt, a broken arm', 'saw the Smithy built', 'took a Lore lesson', 'rested in the sickbed'],
];
const reqs = WEEKS.map((w, i) => ({ ...base, id: `report:f${i + 1}`, speakers: w.map((about, j) => ({ unit: `m${j + 1}`, who: who[j]!, about })) }) as ReportReq);
const rows: unknown[] = [];
/** the face field moved before the text in each speaker's schema (the game keeps it after) */
const order = (p: AiPrompt, first: boolean): AiPrompt => { if (!first) return p; const sc = JSON.parse(JSON.stringify(p.schema)); for (const v of Object.values(sc.properties) as { properties: Record<string, unknown>; required: string[] }[]) { v.properties = { face: v.properties.face, text: v.properties.text }; v.required = ['face', 'text']; } return { ...p, schema: sc }; };
for (const first of [false, true]) {
  const outs = await Promise.all(reqs.map(async (r, i) => {
    const p = order(reportPrompt(r), first), path = new URL(`raw/faces-${first ? 'first' : 'after'}-f${i + 1}.json`, root);
    if (existsSync(path)) return JSON.parse(readFileSync(path, 'utf8')).out as Record<string, unknown>;
    const out = JSON.parse((await callClaude(p, 'sonnet', undefined, 180_000)).text) as Record<string, unknown>;
    writeFileSync(path, JSON.stringify({ out, prompt: p }, null, 2));
    return out;
  }));
  outs.forEach((o, i) => { const c = checkReply(reqs[i]!, o); rows.push({ order: first ? 'face first' : 'face after', week: i + 1, speakers: reqs[i]!.speakers.map((x, j) => ({ about: x.about, ...(c.ok[`n${j + 1}`] as object) })), bad: c.bad }); });
}
writeFileSync(new URL('samples/faces.json', root), JSON.stringify(rows, null, 2) + '\n');
const md = ['# E-0218 part E: the report call\'s face (Sonnet stand-in)', '', 'Six weeks with varied notes; the same requests with the face field after the text, then before it. Each line: what it speaks of, the face, the line.', '',
  ...(rows as { order: string; week: number; speakers: { about: string; face?: string; text?: string }[]; bad: string[] }[]).flatMap(r => [`## ${r.order}, week ${r.week}${r.bad.length ? ` (rejected: ${r.bad.join(', ')})` : ''}`, ...r.speakers.map(x => `- ${x.about} · **${x.face ?? '-'}** · “${x.text ?? '(rejected)'}”`), ''])];
writeFileSync(new URL('samples/faces.md', root), md.join('\n'));
console.log(md.join('\n'));
