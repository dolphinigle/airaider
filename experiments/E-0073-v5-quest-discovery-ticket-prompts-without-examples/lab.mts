import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { aiRequests, checkReply, newGame } from '../../v5/src/engine';
import type { QuestReq } from '../../v5/src/engine/types';
import type { AiPrompt } from '../../v5/src/ai/types';
import { questPrompt } from '../../v5/src/ai/prompts/quest';
import { callCodex } from '../../v5/src/ai/codex';

const root = new URL('./', import.meta.url);
for (const folder of ['prompts/', 'samples/']) mkdirSync(new URL(folder, root), { recursive: true });
const selected = new Map<string, QuestReq>();
for (const seed of [179772, ...Array.from({ length: 60 }, (_, i) => i + 1)]) {
  for (const req of aiRequests(newGame({ seed }))) {
    if (req.kind !== 'quest' || !['Humanoid', 'Beast', 'Undead', 'Unknown'].includes(req.family) || selected.has(req.family)) continue;
    const placeFor: Record<string, string> = { Humanoid: 'fort', Undead: 'ford', Beast: 'woods', Unknown: 'woods' };
    if (!req.place.includes(placeFor[req.family]!)) continue;
    // A controlled four-kind drop fixture inside a real engine-dealt quest request.
    selected.set(req.family, { ...req, drops: ['recruit', 'captive', 'material', 'relic'].map(kind => ({ kind, star: 'plain' })) });
  }
  if (selected.size === 4) break;
}
assert.equal(selected.size, 4);
const instructions = {
  A: 'under ten words about how each person or item turns up during this quest. Their identity comes with the reveal.',
  B: 'under ten words describing the circumstances of finding, meeting or capturing each in this quest. Each is still unidentified.',
  C: 'under ten words on the place and circumstances of discovery. These follow the kind labels on unopened tickets; descriptions belong to the reveal.',
  D: 'Report only the circumstances in which the squad finds or meets each during this quest, under ten words apiece. The people and contents are revealed later.',
  E: "the text after each unopened ticket's kind label: how or where the squad encounters the find in this quest, under ten words each. The find itself is revealed later.",
};
function candidate(req: QuestReq, variant: keyof typeof instructions): AiPrompt {
  const p = questPrompt(req);
  p.user = p.user.split('\n').filter(line => !line.startsWith('"Bandits infest'))
    .map(line => line.startsWith('Voice:') ? 'Voice: a plain notice a town crier shouts, one breath.' : line)
    .join('\n').replace(', as "Bone Hound"', '');
  p.user = p.user.replace(/^(drops:.*?: )under ten words.*$/m, `$1${instructions[variant]}`);
  if (variant === 'D') p.user = p.user.replace(/^drops:.*$/m, `drops: discovery notes for unopened tickets, in order: ${req.drops.map(d => d.kind).join(', ')}. ${instructions.D}`);
  if (variant === 'E') p.user = p.user.replace(/^drops:.*$/m, `drops: ${instructions.E} Labels in order: ${req.drops.map(d => d.kind).join(', ')}.`);
  assert(!p.user.includes('Call a person by their trade'));
  assert(!p.user.includes('[look]') && !p.user.includes('Bone Hound') && !p.user.includes('Lines from other quests'));
  return p;
}
const flag = process.argv.indexOf('--variant');
const variants = (flag >= 0 ? [process.argv[flag + 1]!] : Object.keys(instructions)) as (keyof typeof instructions)[];
const jobs = [...selected].flatMap(([name, req]) => variants.map(variant => {
  const prompt = candidate(req, variant);
  writeFileSync(new URL(`prompts/${name}-${variant}.json`, root), JSON.stringify(prompt, null, 2) + '\n');
  return { name, variant, req, prompt };
}));
writeFileSync(new URL('samples/fixtures.json', root), JSON.stringify([...selected], null, 2) + '\n');
writeFileSync(new URL('samples/instructions.json', root), JSON.stringify(instructions, null, 2) + '\n');
console.log(`Rendered ${jobs.length} complete example-free prompts: ${jobs.map(j => `${j.name}/${j.variant} (${j.req.place})`).join('; ')}`);
if (process.argv.includes('--live')) {
  const output = new URL('samples/results.json', root);
  const results: any[] = existsSync(output) ? JSON.parse(readFileSync(output, 'utf8')) : [];
  await Promise.all(jobs.map(async job => {
    if (results.some(r => r.name === job.name && r.variant === job.variant)) { console.log(`Using recorded ${job.name}/${job.variant}`); return; }
    const reply = await callCodex(job.prompt, 'codex-luna');
    const out = JSON.parse(reply.text), checked = checkReply(job.req, out);
    results.push({ name: job.name, variant: job.variant, req: job.req, out, bad: checked.bad, tokensIn: reply.tokensIn, tokensOut: reply.tokensOut });
    writeFileSync(new URL('samples/results.json', root), JSON.stringify(results, null, 2) + '\n');
    console.log(`${job.name}/${job.variant} — ${out.title}: ${JSON.stringify(out.drops)}; rejected ${JSON.stringify(checked.bad)}`);
  }));
}
