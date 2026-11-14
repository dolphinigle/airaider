// E-0218 part H (D-0629, D-0630) with part E's faces: the report call on two big weeks, Sonnet as the stand-in (never OpenAI). A new
// standing with five speakers on it (and a held merc), and a shortage week with the week's event and a good about to run out. Each
// speaker's `about` in the engine's own wording (week/notes.ts); two calls each, cached in raw/.
//   v5/node_modules/.bin/tsx experiments/E-0218-…/report-weeks-lab.mts
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { callClaude } from '../../v5/src/ai/claude';
import { reportPrompt } from '../../v5/src/ai/prompts/report';
import { checkReply, standingAt, type ReportReq } from '../../v5/src/engine';
const root = new URL('./', import.meta.url);
const base = (JSON.parse(readFileSync(new URL('raw/requests.json', root), 'utf8')) as Record<string, ReportReq>)['report-s1']!;
const st = standingAt(6), rise = `saw the company rise to a new standing, ${st.name}, ${st.height}`;
const WEEKS: { id: string; note: string; speakers: [string, string][] }[] = [
  { id: 'standing', note: 'a new standing, five on it, and a held merc', speakers: [
    ['Sela Thorne (quiet, unsure)', 'wanted to level up but Morale is too low'],
    ['Ines Ashford (blunt, few words)', rise], ['Yara Stone (cheerful, chatty)', rise], ['Brakka Vane (gruff, loud; calls everyone "boss")', rise],
    ['Odile Reed (gentle, earnest)', rise], ['Tarn Holt (dry, slow)', rise]] },
  { id: 'shortage', note: 'a shortage, the week\'s event, a good about to run out', speakers: [
    ['Ines Ashford (blunt, few words)', 'lived through the week\'s event, Locust Summer: the farm makes far less this week'],
    ['Yara Stone (cheerful, chatty)', 'saw the company run out of flour'],
    ['Brakka Vane (gruff, loud)', 'saw the water will run out in a week or two']] },
];
const rows: unknown[] = [];
for (const w of WEEKS) for (const k of [1, 2]) {
  const r = { ...base, id: `report:${w.id}${k}`, speakers: w.speakers.map(([who, about], j) => ({ unit: `m${j + 1}`, who, about })) } as ReportReq, p = reportPrompt(r);
  const path = new URL(`raw/report-weeks-${w.id}-${k}.json`, root);
  const out = existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')).out : JSON.parse((await callClaude(p, 'sonnet', undefined, 180_000)).text);
  if (!existsSync(path)) writeFileSync(path, JSON.stringify({ out, prompt: p }, null, 2));
  const c = checkReply(r, out);
  rows.push({ week: w.id, call: k, note: w.note, prompt: p.user, lines: r.speakers.map((x, j) => ({ who: x.who.split(' (')[0], about: x.about, ...(c.ok[`n${j + 1}`] as object ?? {}) })), bad: c.bad });
}
writeFileSync(new URL('samples/report-weeks.json', root), JSON.stringify(rows, null, 2) + '\n');
const md = ['# E-0218 part H: the report on two big weeks (Sonnet stand-in, faces from part E)', '', `The prompt as sent for the first (its user text): see report-weeks.json \`prompt\`.`, '',
  ...(rows as { week: string; call: number; note: string; lines: { who: string; about: string; face?: string; text?: string }[]; bad: string[] }[]).flatMap(r => [`## ${r.note} (call ${r.call})${r.bad.length ? ` rejected: ${r.bad.join(', ')}` : ''}`, ...r.lines.map(x => `- ${x.who} · ${x.about} · **${x.face ?? '-'}** · “${x.text ?? '(rejected)'}”`), ''])];
writeFileSync(new URL('samples/report-weeks.md', root), md.join('\n'));
console.log(md.join('\n'));
