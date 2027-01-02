import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { badOnes, checked, formOf, kinds, mistakesIn, type AiRequest } from './index.ts';

interface Sample { request: AiRequest; answers: { about: string; answer: Record<string, string[]>; counts: Record<string, string[]>; bad: string[] }[] }
const folder = fileURLToPath(new URL('../samples/', import.meta.url));
const samples = new Map(readdirSync(folder).map(name => [name.replace('.json', ''), JSON.parse(readFileSync(folder + name, 'utf8')) as Sample]));

for (const [name, { request, answers }] of samples) {
  test(`${name}: the request is in its form`, () => {
    assert.equal(mistakesIn('AiRequest', request), undefined);
    if (name !== 'fields') assert.equal(mistakesIn(formOf(request.kind), request.dealt), undefined);
  });
  for (const one of answers) test(`${name}: ${one.about}`, () => {
    assert.deepEqual(badOnes(request.fields, one.answer), one.bad);
    const counts = Object.fromEntries(request.fields.flatMap(form => { const good = checked(form, one.answer[form.name] ?? []); return good ? [[form.name, good]] : []; }));
    assert.deepEqual(counts, one.counts);
  });
}

test('every kind has its samples', () => assert.deepEqual(kinds.filter(kind => !samples.has(kind)), []));

test('what is not in the form is named by its place, never by what it says', () => {
  const { request } = samples.get('event')!;
  const mistake = mistakesIn('EventDealt', { ...request.dealt, title: 7 });
  assert.equal(mistake, '/title type');
  assert.ok(mistakesIn('EventDealt', { ...request.dealt, secret: 'x' }));
  assert.ok(mistakesIn('AiRequest', { ...request, key: 'short' }));
});
