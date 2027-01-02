import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { kinds, type AiRequest, type FieldForm, type Person } from '@misfits/contracts';
import { readAnswer, recipes, shapeOf } from './index.ts';
import { voiceOf } from './people.ts';
import { told } from './recipe.ts';
import { storiesFor } from './stories.ts';

const sampleOf = (kind: string): AiRequest => (JSON.parse(readFileSync(new URL(`../../contracts/samples/${kind}.json`, import.meta.url), 'utf8')) as { request: AiRequest }).request;

test('every kind of the contracts has its recipe', () => assert.deepEqual([...recipes.keys()].sort(), [...kinds].sort()));

for (const [kind, recipe] of recipes) test(`${kind}: every name that was dealt is in the prompt, and nothing that isn't there`, () => {
  const request = sampleOf(kind), { system, user } = recipe.write(request);
  for (const [, name] of JSON.stringify(request.dealt).matchAll(/"name":"([^"]+)"/g)) assert.ok(user.includes(name!), name);
  for (const field of request.fields) assert.ok(isAskedFor(field.name, system + '\n' + user), `${field.name} is asked for`);
  assert.doesNotMatch(system + user, /undefined|\[object|null|NaN/);
});

/** By its name; how a line is said, by the one sentence for all of them. */
const isAskedFor = (name: string, prompt: string): boolean => prompt.includes(`${told(name)}:`) || name.endsWith('-sounds') && prompt.includes('-sounds" is how');

test('a life story shows others for each person, and the same for one', () => {
  const ten = Array.from({ length: 10 }, (_, at) => storiesFor(at.toString(16).padStart(8, '0') + '0'.repeat(56), false, 2));
  assert.equal(new Set(ten.map(two => two[0])).size, 10);
  for (const two of ten) assert.notEqual(two[0], two[1]);
  assert.deepEqual(storiesFor('ffffffff', true, 2), storiesFor('ffffffff', true, 2));
});

test('whoever is held talks by how they bear it, and a captive\'s life ends as a captive\'s', () => {
  const thrall = recipes.get('thrall-words')!.write(sampleOf('thrall-words')).user;
  assert.match(thrall, /a thrall: owned/);
  assert.notEqual(voiceOf({ ...mira, standing: 'mercenary' }), voiceOf(mira));
});
const mira = (sampleOf('thrall-words').dealt as unknown as { who: Person }).who;

test('the player\'s own person is told of as "you"', () => {
  const request = sampleOf('event'), dealt = structuredClone(request.dealt) as { people: { isYou?: boolean }[] };
  assert.doesNotMatch(recipes.get('event')!.write(request).user, /is the reader/);
  dealt.people[0]!.isYou = true;
  assert.match(recipes.get('event')!.write({ ...request, dealt: dealt as unknown as Record<string, unknown> }).user, /Edvardt Garnas is the reader/);
});

test('the answer has the shape of its fields', () => {
  const fields: FieldForm[] = [{ name: 'title', sort: 'text' }, { name: 'some', sort: 'some-of', of: ['a', 'b'], least: 1, most: 2 }];
  assert.deepEqual(shapeOf(fields), { type: 'object', additionalProperties: false, required: ['title', 'some'], properties: { title: { type: 'string' }, some: { type: 'array', items: { type: 'string', enum: ['a', 'b'] } } } });
  assert.deepEqual(readAnswer(fields, '{"title":"T","some":["a",3],"more":"x"}'), { title: ['T'], some: ['a'] });
  const slashed: FieldForm[] = [{ name: 'skill/greeting', sort: 'texts', most: 1 }];
  assert.deepEqual(readAnswer(slashed, JSON.stringify({ 'skill-greeting': ['Hello.'] })), { 'skill/greeting': ['Hello.'] });
  assert.equal(readAnswer(fields, 'not at all'), undefined);
  assert.deepEqual(readAnswer(fields, '{}'), {});
});

test('the server knows the voice of everybody the game has', () => {
  const keysOf = (path: string): string[] => Object.keys(JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8')) as object).sort();
  const voices = JSON.parse(readFileSync(new URL('../texts/voices.json', import.meta.url), 'utf8')) as Record<string, object>;
  for (const kind of ['archetypes', 'dispositions']) assert.deepEqual(Object.keys(voices[kind]!).sort(), keysOf(`../../../content/text/en/units/${kind}.json`), kind);
});
