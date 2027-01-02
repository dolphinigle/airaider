// The only place that writes the ledger and the balances.
import type { Work } from './database.ts';

type PackSource = 'with-the-game' | 'bought';
interface Row { readonly kind: 'grant' | 'purchase' | 'hold' | 'release' | 'charge'; readonly amount: number; readonly pack?: number; readonly request?: number; readonly priceList?: number }

/** Nobody else touches this player's credit until the work is done. */
export async function balanceOf(on: Work, player: number): Promise<number> {
  const { rows } = await on.query<{ balance: number }>('select balance from player where id = $1 for update', [player]);
  return rows[0]!.balance;
}

async function add(on: Work, player: number, rows: readonly Row[]): Promise<number> {
  for (const row of rows)
    await on.query('insert into ledger (player, pack, request, kind, amount, price_list) values ($1, $2, $3, $4, $5, $6)', [player, row.pack ?? null, row.request ?? null, row.kind, row.amount, row.priceList ?? null]);
  const { rows: [now] } = await on.query<{ balance: number }>('update player set balance = balance + $2 where id = $1 returning balance', [player, rows.reduce((sum, row) => sum + row.amount, 0)]);
  return now!.balance;
}

/** A new pack, and what is in it. What came with the game is given once, however often it is asked for. */
export async function give(on: Work, player: number, size: number, source: PackSource): Promise<void> {
  await balanceOf(on, player);
  const { rows: [pack] } = await on.query<{ id: number }>(`insert into pack (player, size, source) values ($1, $2, $3) on conflict (player) where source = 'with-the-game' do nothing returning id`, [player, size, source]);
  if (pack) await add(on, player, [{ kind: source === 'bought' ? 'purchase' : 'grant', amount: size, pack: pack.id }]);
}

/** Sets aside the most a request can cost. No: there isn't so much. */
export async function hold(on: Work, player: number, request: number, amount: number, priceList: number): Promise<boolean> {
  if (await balanceOf(on, player) < amount) return false;
  await add(on, player, [{ kind: 'hold', amount: -amount, request, priceList }]);
  return true;
}

/** Frees what was set aside and takes what it did cost: never more than was set aside, the rest we carry. */
export async function settle(on: Work, player: number, request: number, held: number, cost: number, priceList: number): Promise<{ charge: number; balance: number }> {
  await balanceOf(on, player);
  const charge = Math.min(held, cost);
  const rows: Row[] = [{ kind: 'release', amount: held, request, priceList }];
  let left = charge;
  for (const pack of charge > 0 ? await packsLeft(on, player) : []) {
    const from = Math.min(left, pack.left);
    rows.push({ kind: 'charge', amount: -from, pack: pack.id, request, priceList });
    left -= from;
    if (left === 0) break;
  }
  // Every hold is covered by packs, so this can't be. If it ever is, the sum is right all the same.
  if (left > 0) rows.push({ kind: 'charge', amount: -left, request, priceList });
  return { charge, balance: await add(on, player, rows) };
}

/** What came with the game goes first, then the oldest. */
async function packsLeft(on: Work, player: number): Promise<{ id: number; left: number }[]> {
  const { rows } = await on.query<{ id: number; left: number }>(
    `select pack.id, sum(ledger.amount) as left from pack join ledger on ledger.pack = pack.id where pack.player = $1
     group by pack.id having sum(ledger.amount) > 0 order by pack.source <> 'with-the-game', pack.id`, [player]);
  return rows;
}
