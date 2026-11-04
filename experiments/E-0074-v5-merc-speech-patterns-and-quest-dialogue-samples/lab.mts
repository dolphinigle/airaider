import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { aiRequests, checkReply, newGame } from '../../v5/src/engine';
import type { RecruitReq } from '../../v5/src/engine/types';
import type { AiPrompt } from '../../v5/src/ai/types';
import { recruitPrompt } from '../../v5/src/ai/prompts/recruit';
import { arr, obj, str, strEnum } from '../../v5/src/ai/prompts/common';
import { callCodex } from '../../v5/src/ai/codex';

const root = new URL('./', import.meta.url);
for (const folder of ['prompts/', 'samples/']) mkdirSync(new URL(folder, root), { recursive: true });
const state = newGame({ seed: 179772 });
const requests = aiRequests(state).filter((r): r is RecruitReq => r.kind === 'recruit');
const save = (name: string, value: unknown) => writeFileSync(new URL(name, root), JSON.stringify(value, null, 2) + '\n');
const jobs = requests.map(req => {
  const original = state.roster.mercs.find(m => m.id === req.ref)!;
  const p = recruitPrompt(req);
  p.user = p.user.split('\n').filter(line => !line.startsWith('Persona:') && !line.startsWith('Bio:'))
    .map(line => line.startsWith('Each fits') ? 'Persona and Bio each fit within a hundred forty characters.' : line).join('\n');
  p.user += '\nspeech: a distinctive habit in their phrasing or rhythm, if any; otherwise empty.\nspeechExample: one short remark in their voice.';
  const schema = structuredClone(p.schema) as { properties: Record<string, unknown>; required: string[] };
  schema.properties.speech = str; schema.properties.speechExample = str;
  schema.required.push('speech', 'speechExample'); p.schema = schema;
  const job = { id: req.ref, req, race: req.race, gender: req.gender, originalName: original.name, skills: Object.keys(original.skills), prompt: p };
  save(`prompts/profile-${req.ref}.json`, p);
  return job;
});
console.log(`Rendered ${jobs.length} complete example-free profile prompts.`);
if (process.argv.includes('--profiles')) {
  const path = new URL('samples/profiles.json', root);
  const results: any[] = existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : [];
  await Promise.all(jobs.map(async job => {
    if (results.some(r => r.id === job.id)) return;
    const reply = await callCodex(job.prompt, 'codex-luna');
    const out = JSON.parse(reply.text), checked = checkReply(job.req, out);
    assert.equal(typeof out.speech, 'string'); assert.equal(typeof out.speechExample, 'string');
    results.push({ ...job, out, bad: checked.bad, tokensIn: reply.tokensIn, tokensOut: reply.tokensOut });
    save('samples/profiles.json', results);
    console.log(`${out.name} (${job.race} ${job.gender}): ${JSON.stringify(out)}`);
  }));
}
if (process.argv.includes('--dialogue-render') || process.argv.includes('--dialogue')) {
  const profiles = JSON.parse(readFileSync(new URL('samples/profiles.json', root), 'utf8')) as any[];
  const cast = profiles.map(p => ({ id: p.id, name: p.out.name, persona: p.out.persona, speech: p.out.speech, skills: p.skills }));
  const events = [
    { id: 'arrival', scene: 'The company must reopen a river ford so nearby farms can get grain to town. Skeletons rise from the shallows and block the crossing.' },
    { id: 'crossing', scene: 'After the first fight, a rotten footbridge gives way over a fast channel. The squad has to get across to reach the source of the undead.' },
    { id: 'boss', scene: 'At the ruined toll shrine, an armored skeleton drags a chain of bones from the water. This is the undead leader holding the ford.' },
  ];
  const prompt: AiPrompt = {
    name: 'quest_dialogue_sample',
    system: 'You write character dialogue for a gritty fantasy mercenary game. Plain, concrete words.',
    user: [
      'Short quest dialogue shown in speech bubbles above the participating mercs.',
      'Quest: Reopen the river ford. Undead are stopping grain wagons from reaching town.',
      `Participating mercs: ${JSON.stringify(cast)}`,
      `Events in order: ${JSON.stringify(events)}`,
      'For each event, write a brief exchange from one or two participating mercs that makes the event clear. Let their voices come through naturally; each bubble is one short sentence.',
      'speech may be empty: ordinary natural speech is fine. Use the supplied speaker IDs.',
    ].join('\n'),
    schema: obj({ events: arr(obj({ event: strEnum(events.map(e => e.id)), lines: arr(obj({ speaker: strEnum(cast.map(p => p.id)), text: str }), 2, 1) }), events.length) }),
  };
  save('prompts/dialogue.json', prompt);
  save('samples/dialogue-input.json', { cast, events });
  console.log('Rendered complete dialogue prompt; character sample sentences are not passed into it.');
  if (process.argv.includes('--dialogue')) {
    const path = new URL('samples/dialogue.json', root);
    if (!existsSync(path)) {
      const reply = await callCodex(prompt, 'codex-luna');
      save('samples/dialogue.json', { out: JSON.parse(reply.text), tokensIn: reply.tokensIn, tokensOut: reply.tokensOut });
    }
    console.log(readFileSync(path, 'utf8'));
  }
}
