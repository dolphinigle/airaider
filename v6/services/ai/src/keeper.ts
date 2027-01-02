// What has to be tidied up: once as the program starts, then every hour.
import { settle } from './credit.ts';
import { together, type Database } from './database.ts';
import type { Log } from './log.ts';

/** A text that has been under way so long was left behind by a program that ended: its credit is free again. */
const GivenUpAfter = '5 minutes', AnswersKept = '1 day', RequestsKept = '90 days';

export async function tidyUp(database: Database, log: Log): Promise<void> {
  const left = await giveUp(database);
  const { rowCount: answers } = await database.query('delete from answer where at < now() - $1::interval', [AnswersKept]);
  await sumUp(database);
  const wrong = await wrongBalances(database);
  log({ what: 'keeper', note: `${left} given up, ${answers ?? 0} answers deleted, ${wrong} balances wrong`, ...(wrong > 0 ? { isAlarm: true } : {}) });
}

async function giveUp(database: Database): Promise<number> {
  const { rows } = await database.query<{ id: number; player: number }>(`select id, player from request where state = 'running' and asked_at < now() - $1::interval`, [GivenUpAfter]);
  let many = 0;
  for (const { id, player } of rows) await together(database, async on => {
    await on.query('select from player where id = $1 for update', [player]);
    const { rows: [still] } = await on.query<{ hold: number }>(`select hold from request where id = $1 and state = 'running' and asked_at < now() - $2::interval for update`, [id, GivenUpAfter]);
    if (!still) return;
    const { rows: [list] } = await on.query<{ price_list: number }>(`select price_list from ledger where request = $1 and kind = 'hold' order by id desc limit 1`, [id]);
    await settle(on, player, id, still.hold, 0, list!.price_list);
    await on.query(`update request set state = 'failed', done_at = now() where id = $1`, [id]);
    many++;
  });
  return many;
}

/** Of old requests only how many there were is kept. */
const sumUp = (database: Database): Promise<unknown> => database.query(
  `with old as (delete from request where asked_at < now() - $1::interval and state <> 'running' returning asked_at::date as day, kind, state, charge)
   insert into day_sum (day, kind, answered, refused, failed, charge)
   select day, kind, count(*) filter (where state = 'answered'), count(*) filter (where state = 'refused'), count(*) filter (where state = 'failed'), sum(charge) from old group by day, kind
   on conflict (day, kind) do update set answered = day_sum.answered + excluded.answered, refused = day_sum.refused + excluded.refused, failed = day_sum.failed + excluded.failed, charge = day_sum.charge + excluded.charge`, [RequestsKept]);

/** How many players whose balance isn't the sum of their rows. */
export async function wrongBalances(database: Database): Promise<number> {
  const { rows } = await database.query<{ many: number }>('select count(*) as many from player where balance <> (select coalesce(sum(amount), 0) from ledger where ledger.player = player.id)');
  return rows[0]!.many;
}
