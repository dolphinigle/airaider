import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { callCodex } from '../../v5/src/ai/codex';
import { arr, obj, str, strEnum } from '../../v5/src/ai/prompts/common';
import type { AiPrompt } from '../../v5/src/ai/types';

const root = new URL('./', import.meta.url);
for (const folder of ['prompts/', 'samples/']) mkdirSync(new URL(folder, root), { recursive: true });
const save = (file: string, data: unknown) => writeFileSync(new URL(file, root), JSON.stringify(data, null, 2) + '\n');
const prior = JSON.parse(readFileSync(new URL('../E-0075-live-a-hero-and-nikke-dialogue-study-for-merc-voice-samples/samples/input.json', root), 'utf8'));
const cast = prior.cast.map(({ bio, ...voice }: any) => voice);
const system = [
  'Write brief mercenary dialogue in speech bubbles just before an encounter.',
  'A party has a little banter: two or three short bubbles, with one merc responding to another. A solo merc says one sentence.',
  'Let their personas and the immediate situation shape what they say. Use plain spoken words; a speech guide may be empty.',
  'Keep each bubble within twenty-four words. Speak from what they see now, with the encounter still ahead of them.',
  'Two examples from another quest, for the writing level:',
  'Skeletons rising at a ford:\nLior: Hold up. See those shapes under the water?\nIsolde: More of them?\nLior: Stay back from the edge.',
  "Before crossing a rotten bridge:\nUmber: Go on, then. I'll watch from here.\nIsolde: Until we're across, or until something goes wrong?\nUmber: Depends what goes wrong.",
].join('\n\n');
const fixtures = [
  { id: 'party', cast, quest: 'Recover grain wagons seized by bandits at an abandoned toll fort.', moments: [
    { id: 'gate', scene: 'Before the first fight. Bandits have overturned a grain wagon across the fort gate as a barricade. The mercs are outside on the road.' },
    { id: 'captain', scene: 'Before the final fight. The bandit captain waits in the toll hall behind two guards, crossbow loaded. The mercs have reached the doorway.' },
  ] },
  { id: 'solo', cast: [cast[2]], quest: 'Drive wild boars out of an orchard so the harvest can resume.', moments: [
    { id: 'orchard', scene: 'Before a fight. Umber is alone at the orchard gate. A large boar is rooting among fallen apples; it turns toward him.' },
    { id: 'brambles', scene: 'Before a traversal challenge. Umber is alone. Thick brambles block the narrow path to the rest of the orchard. The low stone wall beside the path is crumbling.' },
  ] },
];
for (const fixture of fixtures) {
  const solo = fixture.cast.length === 1;
  const prompt: AiPrompt = {
    name: 'pre_encounter_dialogue', system,
    user: [
      `Quest: ${fixture.quest}`,
      `Participating mercs: ${JSON.stringify(fixture.cast)}`,
      `Encounters in order: ${JSON.stringify(fixture.moments)}`,
      `For each encounter return its ID and the preceding dialogue, using only these speaker IDs. ${solo ? 'This merc is alone: one bubble containing one sentence per encounter.' : 'This is a party: two or three bubbles per encounter, with a reply from a different merc.'}`,
    ].join('\n'),
    schema: obj({ events: arr(obj({ event: strEnum(fixture.moments.map(m => m.id)), lines: arr(obj({ speaker: strEnum(fixture.cast.map((m: any) => m.id)), text: str }), solo ? 1 : 3, solo ? 1 : 2) }), fixture.moments.length) }),
  };
  save(`prompts/${fixture.id}.json`, prompt);
  save(`samples/input-${fixture.id}.json`, fixture);
  console.log(JSON.stringify({ fixture: fixture.id, prompt }, null, 2));
  if (!process.argv.includes('--live')) continue;
  const outputFile = `samples/${fixture.id}.json`;
  if (!existsSync(new URL(outputFile, root))) {
    const reply = await callCodex(prompt, 'codex-luna');
    save(outputFile, { out: JSON.parse(reply.text), tokensIn: reply.tokensIn, tokensOut: reply.tokensOut });
  }
  const reply = JSON.parse(readFileSync(new URL(outputFile, root), 'utf8'));
  assert.deepEqual(reply.out.events.map((e: any) => e.event), fixture.moments.map(m => m.id));
  const checks = [];
  for (const event of reply.out.events) {
    assert.ok(event.lines.length >= (solo ? 1 : 2) && event.lines.length <= (solo ? 1 : 3));
    if (!solo) assert.ok(new Set(event.lines.map((l: any) => l.speaker)).size >= 2);
    for (const line of event.lines) {
      assert.ok(fixture.cast.some((m: any) => m.id === line.speaker));
      const words = line.text.trim().split(/\s+/).length;
      assert.ok(words <= 24);
      const sentences = line.text.trim().split(/[.!?]+(?:["'”’]|\s|$)/u).filter((s: string) => s.trim()).length;
      if (solo) assert.equal(sentences, 1);
      checks.push({ event: event.event, speaker: line.speaker, words, ...(solo ? { sentences } : {}) });
    }
  }
  save(`samples/checks-${fixture.id}.json`, checks);
  console.log(JSON.stringify({ fixture: fixture.id, ...reply }, null, 2));
}
