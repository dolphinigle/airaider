import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import { setTimeout as pause } from 'node:timers/promises';
import { recipes } from '@misfits/generation';
import type { Database } from '../src/database.ts';
import { tidyUp, wrongBalances } from '../src/keeper.ts';
import { ProviderDown } from '../src/writer.ts';
import { event, good, Other, ownDatabase, running, Said, type Running } from './server.ts';

const Begins = 2_000_000, Costs = 73;
let own: Awaited<ReturnType<typeof ownDatabase>>, database: Database, server: Running, pass: string;

before(async () => { own = await ownDatabase(); database = own.database; });
after(() => own.stop());
beforeEach(async () => {
  await database.query('alter table ledger disable trigger user; truncate player, pack, request, answer, ledger, switched_off, day_sum restart identity cascade; alter table ledger enable trigger user');
  server = await running(database);
  pass = await server.pass();
});
// Whatever was tried: every balance is the sum of its rows, and nothing is set aside any more.
const settled = async (): Promise<void> => {
  await server.stop();
  assert.equal(await wrongBalances(database), 0);
  const { rows } = await database.query(`select request from ledger where kind in ('hold', 'release') group by request having sum(amount) <> 0`);
  assert.deepEqual(rows, []);
};
const rowsOf = async (kind: string): Promise<number> => (await database.query<{ many: number }>('select count(*) as many from ledger where kind = $1', [kind])).rows[0]!.many;

test('a text: written, checked, charged', async () => {
  const { code, says } = await server.ask('POST /v1/text', event('one'), pass);
  assert.equal(code, 200);
  assert.deepEqual(says.answer, Object.fromEntries(Object.entries(Said).map(([name, text]) => [name, [text]])));
  assert.deepEqual([says.charge, says.balance, says.used], [Costs, Begins - Costs, { in: 419, remembered: 0, out: 61 }]);
  await settled();
});

test('the same key pays once: afterwards, at the same time, and with the server started anew', async () => {
  server.writer.writes = async () => { await pause(50); return good(); };
  const all = await Promise.all(Array.from({ length: 8 }, () => server.ask('POST /v1/text', event('one'), pass)));
  for (const one of all) assert.deepEqual(one, all[0]);
  const second = await running(database);
  assert.deepEqual((await second.ask('POST /v1/text', event('one'), pass)).says, all[0]!.says);
  assert.deepEqual([server.writer.orders.length, second.writer.orders.length, await rowsOf('charge')], [1, 0, 1]);
  await second.stop();
  await settled();
});

test('another server has it under way: it waits for nobody and pays nothing', async () => {
  const second = await running(database);
  let go = (): void => {};
  server.writer.writes = () => new Promise(done => { go = () => done(good()); });
  const first = server.ask('POST /v1/text', event('one'), pass);
  while (server.writer.orders.length === 0) await pause(5);
  const { code, says } = await second.ask('POST /v1/text', event('one'), pass);
  assert.deepEqual([code, says.refused], [429, 'slow']);
  go();
  assert.equal((await first).code, 200);
  await second.stop();
  await settled();
});

test('what one player asked is nothing to another', async () => {
  const bera = await server.pass(Other);
  await server.ask('POST /v1/text', event('one'), pass);
  assert.equal((await server.ask('POST /v1/text', event('one'), bera)).says.balance, Begins - Costs);
  assert.equal(server.writer.orders.length, 2);
  await settled();
});

test('refused by the provider, down, too late, no answer at all, or nothing good in it: free', async () => {
  const ways: [string, string, number, () => Promise<never> | ReturnType<typeof good>][] = [
    ['refused', 'refused', 200, () => ({ outcome: 'refused' })],
    ['down', 'failed', 502, () => Promise.reject(new ProviderDown('503'))],
    ['no json', 'failed', 502, () => ({ outcome: 'answered', text: 'Sure! Here', used: { in: 400, remembered: 0, out: 60 } })],
    ['nothing good', 'failed', 502, () => ({ outcome: 'answered', text: JSON.stringify({ title: 'x'.repeat(50), text: '', comment: '<b>', 'comment-sounds': 'singing' }), used: { in: 400, remembered: 0, out: 60 } })],
  ];
  for (const [name, refused, code, writes] of ways) {
    server.writer.writes = writes;
    const reply = await server.ask('POST /v1/text', event(name), pass);
    assert.deepEqual([reply.code, reply.says.refused, reply.says.balance], [code, refused, Begins], name);
  }
  // What the provider refused it isn't asked again; what failed may be tried again.
  server.writer.writes = () => good();
  assert.equal((await server.ask('POST /v1/text', event('refused'), pass)).says.refused, 'refused');
  assert.equal((await server.ask('POST /v1/text', event('down'), pass)).says.charge, Costs);
  await settled();
});

test('the provider is not waited for for ever', async () => {
  await server.stop();
  server = await running(database, { patienceMs: 40 });
  server.writer.writes = (_, stop) => new Promise((_, no) => { stop.addEventListener('abort', () => no(new ProviderDown('TimeoutError'))); });
  assert.equal((await server.ask('POST /v1/text', event('one'), pass)).says.refused, 'failed');
  await settled();
});

test('one field that is good is worth its price; the game sorts out the rest', async () => {
  server.writer.writes = () => ({ outcome: 'answered', text: JSON.stringify({ title: 'A Fuller Pot', text: 7 }), used: { in: 419, remembered: 0, out: 61 } });
  const { says } = await server.ask('POST /v1/text', event('one'), pass);
  assert.deepEqual([says.answer, says.charge], [{ title: ['A Fuller Pot'] }, Costs]);
  await settled();
});

test('never more than was set aside, and never more than there is', async () => {
  server.writer.writes = () => good({ in: 5_000_000, remembered: 0, out: 1_000_000 });
  const { says } = await server.ask('POST /v1/text', event('dear'), pass);
  const { rows: [held] } = await database.query<{ hold: number }>('select hold from request');
  assert.equal(says.charge, held!.hold);
  await database.query(`insert into ledger (player, kind, amount, reason) select id, 'correction', 100 - balance, 'for the test' from player`);
  await database.query('update player set balance = 100');
  const poor = await server.ask('POST /v1/text', event('another'), pass);
  assert.deepEqual([poor.code, poor.says.refused, poor.says.balance, server.writer.orders.length], [402, 'credit', 100, 1]);
  await settled();
});

test('an answer is kept for a day, then it is gone and not paid again', async () => {
  await server.ask('POST /v1/text', event('one'), pass);
  await database.query(`update answer set at = now() - interval '25 hours'`);
  await tidyUp(database, () => {});
  const { code, says } = await server.ask('POST /v1/text', event('one'), pass);
  assert.deepEqual([code, says.refused, says.balance], [410, 'gone', Begins - Costs]);
  await settled();
});

test('a server that died in the middle: the credit comes back, and the text can be asked for again', async () => {
  const second = await running(database);
  let go = (): void => {};
  second.writer.writes = () => new Promise(done => { go = () => done(good()); });
  const lost = second.ask('POST /v1/text', event('one'), pass);
  while (second.writer.orders.length === 0) await pause(5);
  assert.ok((await server.ask('GET /v1/me', undefined, pass)).says.balance as number < Begins);
  await tidyUp(database, () => {});
  assert.equal((await server.ask('POST /v1/text', event('one'), pass)).says.refused, 'slow', 'it may still come');
  await database.query(`update request set asked_at = now() - interval '6 minutes'`);
  await tidyUp(database, () => {});
  assert.equal((await server.ask('GET /v1/me', undefined, pass)).says.balance, Begins);
  // It wasn't dead after all, and comes too late.
  go();
  assert.equal((await lost).says.refused, 'failed');
  assert.equal((await server.ask('POST /v1/text', event('one'), pass)).says.balance, Begins - Costs);
  await second.stop();
  await settled();
});

test('old requests leave only their number', async () => {
  for (const name of ['one', 'two']) await server.ask('POST /v1/text', event(name), pass);
  await database.query(`update request set asked_at = now() - interval '91 days'`);
  await tidyUp(database, () => {});
  const { rows } = await database.query('select kind, answered, refused, failed, charge from day_sum');
  assert.deepEqual(rows, [{ kind: 'event', answered: 2, refused: 0, failed: 0, charge: 2 * Costs }]);
  assert.equal((await database.query('select from request')).rowCount, 0);
  await settled();
});

test('our ceiling, and a kind that is switched off: closed, and nobody is asked', async () => {
  await server.ask('POST /v1/text', event('one'), pass);
  const low = await running(database, { ceiling: Costs });
  assert.deepEqual((({ code, says }) => [code, says.refused])(await low.ask('POST /v1/text', event('two'), pass)), [503, 'closed']);
  assert.ok(low.log.some(entry => entry.isAlarm));
  await low.stop();
  await database.query(`insert into switched_off (kind) values ('event')`);
  assert.equal((await server.ask('POST /v1/text', event('two'), pass)).says.refused, 'closed');
  const open = async (): Promise<unknown[]> => { const { isOpen, kinds } = (await server.ask('GET /v1/me', undefined, pass)).says; return [isOpen, (kinds as { kind: string }[]).some(one => one.kind === 'event')]; };
  assert.deepEqual(await open(), [true, false]);
  await database.query(`insert into switched_off (kind) select unnest($1::text[]) on conflict do nothing`, [[...recipes.keys()]]);
  assert.deepEqual(await open(), [false, false]);
  assert.equal(server.writer.orders.length, 1);
  await settled();
});
