import { readFileSync, readdirSync } from 'node:fs';
import pg from 'pg';

// Amounts are far below 2^53; the driver would give them as texts.
const OfInt8 = 20, OfNumeric = 1700;
for (const type of [OfInt8, OfNumeric]) pg.types.setTypeParser(type, Number);

export type Database = pg.Pool;
export type Work = pg.PoolClient;

export const open = (address: string): Database => new pg.Pool({ connectionString: address, max: 10 });

/** All of it, or nothing. */
export async function together<T>(database: Database, work: (on: Work) => Promise<T>): Promise<T> {
  const on = await database.connect();
  let broken: Error | undefined;
  try {
    await on.query('begin');
    const done = await work(on);
    await on.query('commit');
    return done;
  }
  catch (fault) {
    await on.query('rollback').catch((lost: unknown) => { broken = lost as Error; });
    throw fault;
  }
  finally { on.release(broken); }
}

/** Brings the tables to what this program needs, each step once. Two servers starting at the same time wait for each other. */
export async function bringUpToDate(database: Database): Promise<void> {
  const folder = new URL('../migrations/', import.meta.url), OurLock = 6_001;
  await together(database, async on => {
    await on.query('select pg_advisory_xact_lock($1)', [OurLock]);
    await on.query('create table if not exists migration (name text primary key, at timestamptz not null default now())');
    const done = new Set((await on.query<{ name: string }>('select name from migration')).rows.map(row => row.name));
    for (const name of readdirSync(folder).filter(name => name.endsWith('.sql') && !done.has(name)).sort()) {
      await on.query(readFileSync(new URL(name, folder), 'utf8'));
      await on.query('insert into migration (name) values ($1)', [name]);
    }
  });
}
