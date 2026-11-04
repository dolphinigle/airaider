import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { callCodex } from '../../v5/src/ai/codex';
import { arr, obj, str, strEnum } from '../../v5/src/ai/prompts/common';
import type { AiPrompt } from '../../v5/src/ai/types';

const root = new URL('./', import.meta.url);
for (const folder of ['prompts/', 'samples/']) mkdirSync(new URL(folder, root), { recursive: true });
const save = (name: string, data: unknown) => writeFileSync(new URL(name, root), JSON.stringify(data, null, 2) + '\n');
// Authored style fixtures, not regenerated profiles or live save edits. Same former trades as E-0074.
const cast = [
  { id: 'm1', name: 'Lior', bio: 'A hill farmer who defended the upland settlements during years of raids.', persona: 'Plays the good-natured lout and lets people underestimate how much he notices.', speech: 'Loud and familiar; turns brief and precise when danger is close.' },
  { id: 'm2', name: 'Isolde', bio: 'A silversmith who supplied the town workshops and took commissions from passing merchants.', persona: 'Takes charge by correcting people, then gets flustered when they thank her.', speech: '' },
  { id: 'm3', name: 'Umber', bio: 'A whaler who worked the northern coast before a run of poor catches drove him inland.', persona: 'Openly looks after his own interests and assumes everyone else is doing the same.', speech: 'Says plainly what he stands to gain or lose.' },
];
const events = [
  { id: 'arrival', moment: 'Before the first fight. Skeletons are rising from the shallows, blocking the ford. The squad is on the bank.' },
  { id: 'crossing', moment: 'After the first fight, before attempting the crossing. A rotten footbridge spans a fast channel on the way to the toll shrine. The supporting rope is fraying. Getting across is still unresolved.' },
  { id: 'boss', moment: 'Before the final fight. An armored skeleton stands at the ruined toll shrine, dragging a chain of bones from the water. It is the leader holding the crossing. The squad has just seen it.' },
];
const variant = process.argv.includes('--variant-b') ? 'B' : 'A';
const prompt: AiPrompt = {
  name: 'quest_voice_proposal',
  system: 'You write brief character dialogue for a fantasy mercenary game. The world is dangerous; the people speak conversationally.',
  user: [
    'Dialogue appears in speech bubbles above the mercs.',
    'Quest: Reopen the river ford so grain wagons can reach town. The undead hold the crossing from a ruined toll shrine.',
    `Mercs: ${JSON.stringify(cast)}`,
    `Moments in order: ${JSON.stringify(events)}`,
    'At each moment, write one to three short bubbles. A merc addresses a companion about the immediate problem; a reply responds to what that person said. Let their different wants and reactions carry the news.',
    'Use everyday spoken phrasing. Let the situation set the mood, and each persona shape what the speaker cares about. An empty speech guide means ordinary speech.',
    'Stay within what the squad can see and knows at that moment. Leave upcoming actions and outcomes open.',
    'Each bubble fits within twenty-four words. Return each moment once, in order, using the supplied IDs. Across this sample set, let all three mercs speak.',
  ].join('\n'),
  schema: obj({ events: arr(obj({ event: strEnum(events.map(e => e.id)), lines: arr(obj({ speaker: strEnum(cast.map(m => m.id)), text: str }), 3, 1) }), events.length) }),
};
if (variant === 'B') {
  prompt.system = 'You write plain, direct conversation between mercenaries on a dangerous job.';
  prompt.user = [
    'Short dialogue in speech bubbles above the mercs.',
    'Quest: Reopen the river ford so grain wagons can reach town. The undead hold the crossing from a ruined toll shrine.',
    `Mercs: ${JSON.stringify(cast.map(({ bio, ...voice }) => voice))}`,
    `Moments in order: ${JSON.stringify(events)}`,
    'At each moment, one merc asks, warns, suggests or complains to a companion; that companion replies. Both are dealing with what to do now. Let personality show in how they handle each other.',
    'Use plain spoken English. Very short replies are welcome. An empty speech guide means ordinary speech.',
    'Stay within what the squad can see and knows at that moment. Leave upcoming actions and outcomes open.',
    'Return each moment once, in order: two or three bubbles, each at most twenty-four words, using the supplied IDs. Across this sample set, let all three mercs speak.',
  ].join('\n');
  const lineSchema = (prompt.schema as any).properties.events.items.properties.lines;
  lineSchema.minItems = 2;
}
save('samples/input.json', { provenance: 'Authored fixtures; no live save changes. Not a test of recruit profile generation.', cast, events });
save(`prompts/dialogue-${variant}.json`, prompt);
console.log(JSON.stringify(prompt, null, 2));
if (process.argv.includes('--live')) {
  const path = new URL(`samples/dialogue-${variant}.json`, root);
  if (!existsSync(path)) {
    const reply = await callCodex(prompt, 'codex-luna');
    save(`samples/dialogue-${variant}.json`, { out: JSON.parse(reply.text), tokensIn: reply.tokensIn, tokensOut: reply.tokensOut });
  }
  const result = JSON.parse(readFileSync(path, 'utf8'));
  assert.deepEqual(result.out.events.map((e: any) => e.event), events.map(e => e.id));
  const spoken = new Set<string>();
  for (const event of result.out.events) {
    assert.ok(event.lines.length >= (variant === 'B' ? 2 : 1) && event.lines.length <= 3);
    assert.ok(new Set(event.lines.map((line: any) => line.speaker)).size >= 2);
    for (const line of event.lines) {
      assert.ok(cast.some(m => m.id === line.speaker));
      spoken.add(line.speaker);
      assert.ok(line.text.trim().split(/\s+/).length <= 24);
    }
  }
  assert.equal(spoken.size, 3);
  save(`samples/checks-${variant}.json`, { events: events.length, speakers: spoken.size, ordered: true, bubbleWordLimit: 24 });
  console.log(JSON.stringify(result, null, 2));
}
