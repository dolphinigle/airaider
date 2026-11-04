import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { callCodex } from '../../v5/src/ai/codex';
import { arr, obj, str, strEnum } from '../../v5/src/ai/prompts/common';
import type { AiPrompt } from '../../v5/src/ai/types';
const root = new URL('./', import.meta.url);
for (const dir of ['prompts/', 'samples/']) mkdirSync(new URL(dir, root), { recursive: true });
const save = (file: string, value: unknown) => writeFileSync(new URL(file, root), JSON.stringify(value, null, 2) + '\n');
const prior = JSON.parse(readFileSync(new URL('../E-0075-live-a-hero-and-nikke-dialogue-study-for-merc-voice-samples/samples/input.json', root), 'utf8'));
const cast = prior.cast.map(({ bio, ...voice }: any) => voice);
const variant = process.argv.includes('--strict') ? 'strict' : 'initial';
const system = [
  'Write short mercenary speech bubbles before an encounter and after its result.',
  'Each bubble is one short sentence or interjection, at most twelve words. Let personas shape ordinary reactions and replies.',
  'before: one bubble. After combat or a check: one or two bubbles for a party; one for a solo merc.',
  'Write the supplied result alternatives separately; the engine shows only the actual outcome. After a check, its performer speaks first.',
  'Two examples from another quest, for the writing level:',
  "Combat: bandit captain. Before: Lior: I'll get his attention.\nAfter a win: Isolde: You actually thought that through? / Lior: You sound surprised.",
  "Crafting check: jammed winch, performed by Isolde. Before: Isolde: Give me a moment with this winch.\nAfter success: Isolde: There, try it now. / Umber: You make that look easy.\nAfter nonterminal failure: Isolde: The teeth are stripped. / Lior: We'll find another way in.",
].join('\n\n');
const fixtures = [
  { id: 'party', cast, quest: 'Clear a flooded quarry so the town can collect its stone.',
    fight: 'Before: skeletons in old quarry armor climb from the flooded pit, blocking the squad. Win: the squad defeats them and the path is clear.',
    check: { performer: 'm2', skill: 'Crafting', before: 'A jammed drainage sluice prevents the squad reaching the lower quarry.', pass: 'Isolde repairs the mechanism and the water begins draining.', fail: 'Isolde cannot get the mechanism working; the quest continues with a reduced reward.' } },
  { id: 'solo', cast: [cast[1]], quest: 'Clear a neglected orchard so the harvest can resume.',
    fight: 'Before: Isolde is alone; a wild boar charges out of the orchard toward her. Win: Isolde defeats it and is still standing.',
    check: { performer: 'm2', skill: 'Crafting', before: 'Isolde is alone; the orchard gate hangs crooked, its hinge jammed.', pass: 'Isolde repairs the hinge and opens the gate.', fail: 'Isolde cannot repair the hinge; the quest continues with a reduced reward.' } },
];
const countSentences = (text: string) => text.trim().split(/[.!?]+(?:["'”’]|\s|$)/u).filter(s => s.trim()).length;
assert.equal(countSentences('Ouch!'), 1); // An interjection is a valid complete bubble.
assert.equal(countSentences('Ouch! That hurt.'), 2);
for (const fixture of fixtures) {
  const solo = fixture.cast.length === 1;
  const bubbleText = variant === 'strict' ? { type: 'string', pattern: '^[^.!?]+[.!?]*$' } : str;
  if (variant === 'strict') {
    const pattern = new RegExp((bubbleText as any).pattern);
    assert.ok(pattern.test('Ouch!'));
    assert.ok(pattern.test('You sound surprised.'));
    assert.ok(pattern.test('Ow...'));
    assert.ok(!pattern.test('Ouch! That hurt.'));
  }
  const lines = (max: number) => arr(obj({ speaker: strEnum(fixture.cast.map((m: any) => m.id)), text: bubbleText }), max, 1);
  const prompt: AiPrompt = { name: 'encounter_dialogue_trial', system,
    user: [
      `Quest: ${fixture.quest}`,
      `Participating mercs: ${JSON.stringify(fixture.cast)}`,
      `Combat: ${fixture.fight}`,
      `Skill check: ${JSON.stringify(fixture.check)}`,
      `This is ${solo ? 'a solo merc' : 'a party'}. Use the supplied speaker IDs. before happens before the attempt; result lines react to the stated outcome.`,
    ].join('\n'),
    schema: obj({ fight: obj({ before: lines(1), win: lines(solo ? 1 : 2) }), check: obj({ before: lines(1), pass: lines(solo ? 1 : 2), fail: lines(solo ? 1 : 2) }) }),
  };
  save(`prompts/${fixture.id}-${variant}.json`, prompt);
  save(`samples/input-${fixture.id}.json`, fixture);
  console.log(JSON.stringify({ fixture: fixture.id, prompt }, null, 2));
  if (!process.argv.includes('--live')) continue;
  const file = `samples/${fixture.id}-${variant}.json`;
  if (!existsSync(new URL(file, root))) {
    const reply = await callCodex(prompt, 'codex-luna');
    save(file, { out: JSON.parse(reply.text), tokensIn: reply.tokensIn, tokensOut: reply.tokensOut });
  }
  const result = JSON.parse(readFileSync(new URL(file, root), 'utf8'));
  const checks = [];
  for (const [kind, phases] of Object.entries(result.out) as [string, Record<string, any[]>][]) {
    for (const [phase, bubbles] of Object.entries(phases)) {
      assert.ok(bubbles.length >= 1 && bubbles.length <= (phase === 'before' || solo ? 1 : 2));
      if (kind === 'check' && phase !== 'before') assert.equal(bubbles[0].speaker, fixture.check.performer);
      for (const bubble of bubbles) {
        assert.ok(fixture.cast.some((m: any) => m.id === bubble.speaker));
        const words = bubble.text.trim().split(/\s+/).length, sentences = countSentences(bubble.text);
        const issues = [...(words > 12 ? ['word limit'] : []), ...(sentences !== 1 ? ['utterance count'] : [])];
        checks.push({ kind, phase, speaker: bubble.speaker, words, sentences, issues });
      }
    }
  }
  save(`samples/checks-${fixture.id}-${variant}.json`, checks);
  console.log(JSON.stringify({ fixture: fixture.id, ...result }, null, 2));
}
