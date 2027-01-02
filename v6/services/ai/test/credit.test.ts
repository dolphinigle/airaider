import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { give, hold, settle } from '../src/credit.ts';
import { together, type Database } from '../src/database.ts';
import { wrongBalances } from '../src/keeper.ts';
import { enter } from '../src/players.ts';
import { costOf, mostTokensIn } from '../src/prices.ts';
import { ownDatabase } from './server.ts';

const WithTheGame = 2_000_000;
let own: Awaited<ReturnType<typeof ownDatabase>>, database: Database;
before(async () => { own = await ownDatabase(); database = own.database; });
after(() => own.stop());
const player = async (name: string): Promise<number> => (await enter(database, name))!.player;
const balance = async (id: number): Promise<number> => (await database.query<{ balance: number }>('select balance from player where id = $1', [id])).rows[0]!.balance;
const packs = async (id: number): Promise<number[]> => (await database.query<{ left: number }>('select sum(amount) as left from ledger where player = $1 and pack is not null group by pack order by pack', [id])).rows.map(row => row.left);

test('what comes with the game comes once, however often and however quickly somebody signs in', async () => {
  const all = await Promise.all(Array.from({ length: 6 }, () => enter(database, 'again')));
  assert.deepEqual(new Set(all.map(one => one!.balance)), new Set([WithTheGame]));
  assert.equal(new Set(all.map(one => one!.player)).size, 1);
});

test('what came with the game goes first, then the oldest pack; one charge may take from two', async () => {
  const who = await player('packs');
  for (const size of [400_000, 800_000]) await together(database, on => give(on, who, size, 'bought'));
  await together(database, async on => { await hold(on, who, 1, 1_900_000, 1); await settle(on, who, 1, 1_900_000, 1_900_000, 1); });
  assert.deepEqual(await packs(who), [100_000, 400_000, 800_000]);
  await together(database, async on => { await hold(on, who, 2, 600_000, 1); await settle(on, who, 2, 600_000, 550_000, 1); });
  assert.deepEqual(await packs(who), [0, 0, 750_000]);
  assert.equal(await balance(who), 750_000);
});

test('a thousand holds, charges and failures in any order, many at once, add up', async () => {
  const Players = 4, Each = 250;
  // Dice that fall the same way each time.
  let seed = 4634;
  const dice = (sides: number): number => { seed = (seed * 1_103_515_245 + 12_345) % 2_147_483_648; return Math.floor(seed / 2_147_483_648 * sides); };
  const all = await Promise.all(Array.from({ length: Players }, (_, at) => player(`many ${at}`)));
  const expected = new Map(all.map(who => [who, WithTheGame]));
  const deeds = all.flatMap(who => Array.from({ length: Each }, (_, at) => ({ who, request: who * 10_000 + at, held: 1 + dice(30_000), cost: dice(40_000), way: dice(10), order: dice(1e6) }))).sort((a, b) => a.order - b.order);
  const work = async (): Promise<void> => {
    for (let deed = deeds.pop(); deed; deed = deeds.pop()) {
      const { who, request, held, cost, way } = deed;
      if (way === 0) { await together(database, on => give(on, who, 400_000, 'bought')); expected.set(who, expected.get(who)! + 400_000); }
      if (!await together(database, on => hold(on, who, request, held, 1))) continue;
      // Something breaks in the middle: all of that step is as if it had never been.
      if (way === 1) await assert.rejects(together(database, async on => { await settle(on, who, request, held, cost, 1); throw new Error('broken'); }));
      const paid = way < 4 ? 0 : cost, { charge } = await together(database, on => settle(on, who, request, held, paid, 1));
      assert.equal(charge, Math.min(held, paid));
      expected.set(who, expected.get(who)! - charge);
    }
  };
  await Promise.all(Array.from({ length: 8 }, work));
  for (const who of all) {
    assert.equal(await balance(who), expected.get(who));
    assert.ok(await balance(who) >= 0);
    assert.equal((await packs(who)).reduce((sum, left) => sum + left, 0), expected.get(who), 'the packs hold what the balance says');
    assert.ok((await packs(who)).every(left => left >= 0));
  }
  assert.equal(await wrongBalances(database), 0);
});

test('the last credit can be set aside only once', async () => {
  const who = await player('last');
  const got = await Promise.all([1, 2, 3, 4].map(request => together(database, on => hold(on, who, 900_000 + request, 1_500_000, 1))));
  assert.equal(got.filter(Boolean).length, 1);
  assert.equal(await balance(who), 500_000);
});

test('no row of the ledger is ever changed or taken away', async () => {
  for (const what of ['update ledger set amount = 0', 'delete from ledger', 'truncate ledger']) await assert.rejects(database.query(what), /only added to/);
});

test('a price is rounded up to a whole millionth of a dollar', () => {
  const luna = { in: 100_000, remembered: 10_000, out: 500_000 };
  assert.equal(costOf(luna, { in: 419, remembered: 0, out: 61 }), 73);
  assert.equal(costOf(luna, { in: 100, remembered: 1000, out: 0 }), 20);
  assert.equal(costOf(luna, { in: 0, remembered: 0, out: 0 }), 0);
  assert.ok(mostTokensIn('Plain words.'.length) >= 3);
});
