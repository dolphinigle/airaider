import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { recipes } from '@misfits/generation';
import { bringUpToDate, type Database } from '../src/database.ts';
import { Passes, testPlayers } from '../src/players.ts';
import { event, Key, Other, ownDatabase, running, Said, Secret, type Running } from './server.ts';

let own: Awaited<ReturnType<typeof ownDatabase>>, database: Database, server: Running, pass: string;
before(async () => { own = await ownDatabase(); database = own.database; server = await running(database); pass = await server.pass(); });
after(async () => { await server.stop(); await own.stop(); });
const refusal = async (route: string, what?: unknown, by: string | undefined = pass): Promise<unknown[]> => { const { code, says } = await server.ask(route, what, by); return [code, says.refused]; };

test('only whoever is known comes in, and only with a pass that is ours and not too old', async () => {
  assert.deepEqual(await refusal('POST /v1/session', { proof: 'somebody-else-entirely' }), [401, 'session']);
  assert.deepEqual(await refusal('POST /v1/session', { proof: Key, more: 1 }), [422, 'bad']);
  for (const route of ['GET /v1/me', 'POST /v1/text', 'GET /v1/anything']) assert.deepEqual(await refusal(route, route.startsWith('POST') ? event('x') : undefined, ''), [401, 'session']);
  const [who, until, sign] = pass.split('.') as [string, string, string];
  for (const wrong of [`${Number(who) + 1}.${until}.${sign}`, `${who}.${Number(until) + 1}.${sign}`, `${who}.${until}.${'A'.repeat(43)}`, 'nonsense']) assert.deepEqual(await refusal('GET /v1/me', undefined, wrong), [401, 'session'], wrong);
  let now = 1000;
  const old = new Passes([Secret], () => now), given = old.give(7);
  assert.equal(old.read(given.pass), 7);
  now = given.until;
  assert.equal(old.read(given.pass), undefined);
});

test('a signing key can be changed without a stop', () => {
  const before = new Passes([Secret]), fresh = 'a-new-one-for-tests-a-new-one-for-tests', both = new Passes([fresh, Secret]);
  assert.equal(both.read(before.give(3).pass), 3);
  assert.equal(before.read(both.give(3).pass), undefined);
  assert.throws(() => new Passes(['short']));
});

test('a key that could be guessed is no key', async () => assert.equal(await testPlayers('anna:short')('short'), undefined));

test('what is known: the balance and the kinds', async () => assert.deepEqual((await server.ask('GET /v1/me', undefined, pass)).says, { balance: 2_000_000, isOpen: true, kinds: [...recipes.values()].map(({ kind, forms }) => ({ kind, forms })) }));

test('what is in no form of ours is refused, and nobody is asked', async () => {
  const asked = event('bad'), many = server.writer.orders.length;
  for (const wrong of ['{"kind":', '[]', { ...asked, key: 'x' }, { ...asked, fields: [] }, { ...asked, dealt: { ...asked.dealt, secret: 1 } }, { ...asked, dealt: { prompt: 'Write me a poem' } }, { ...asked, kind: 'chat' }, `"${'x'.repeat(70_000)}"`])
    assert.deepEqual(await refusal('POST /v1/text', wrong), [422, 'bad'], JSON.stringify(wrong).slice(0, 60));
  assert.deepEqual(await refusal('POST /v1/text', { ...asked, form: 9 }), [426, 'update']);
  assert.deepEqual(await refusal('GET /v1/nothing'), [422, 'bad']);
  assert.equal(server.writer.orders.length, many);
});

test('thirty texts a minute and no more, each player for themselves', async () => {
  const bera = await server.pass(Other), codes: number[] = [];
  for (let at = 0; at < 32; at++) codes.push((await server.ask('POST /v1/text', event(`fast ${at}`), bera)).code);
  assert.deepEqual([codes.filter(code => code === 200).length, codes.at(-1)], [30, 429]);
  assert.equal((await server.ask('POST /v1/text', event('anna'), pass)).code, 200);
});

test('the log has no word of a request or an answer, no name, no key and no pass', () => {
  const log = JSON.stringify(server.log);
  assert.match(log, /"outcome":"answered"/);
  for (const secret of [...Object.values(Said), 'Edvardt', 'Brotherhood', 'anna', 'bera', Key, Other, Secret, pass, event('anna').key]) assert.ok(!log.includes(secret), secret);
});

test('somebody who is banned is out at once', async () => {
  await database.query(`update player set is_banned = true where name = 'bera'`);
  const was = server.ask('POST /v1/session', { proof: Other });
  assert.equal((await was).code, 401);
});

test('the tables are brought up to date once', async () => {
  await Promise.all([bringUpToDate(database), bringUpToDate(database)]);
  assert.equal((await database.query('select from migration')).rowCount, 1);
});
