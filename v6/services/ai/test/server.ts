// A server for the tests: a real Postgres of its own, and a writer that answers what it is told to.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { setTimeout as pause } from 'node:timers/promises';
import type { AiRequest } from '@misfits/contracts';
import { bringUpToDate, open, type Database } from '../src/database.ts';
import { door } from '../src/door.ts';
import type { Entry } from '../src/log.ts';
import { Passes, testPlayers } from '../src/players.ts';
import { Texts } from '../src/texts.ts';
import type { Order, Writer, Written } from '../src/writer.ts';

/** The same as the real server's (compose.yaml). */
const Postgres = 'postgres:17';
const docker = (...what: string[]): string => execFileSync('docker', what, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();

/** Only this test has it: it lies in memory, can be reached only from this PC, and is gone afterwards. */
export async function ownDatabase(): Promise<{ database: Database; stop(): Promise<void> }> {
  const container = docker('run', '--rm', '--detach', '--tmpfs', '/var/lib/postgresql/data', '--publish', '127.0.0.1::5432', '--env', 'POSTGRES_HOST_AUTH_METHOD=trust', '--label', 'misfits=ai-tests', Postgres, '-c', 'fsync=off', '-c', 'synchronous_commit=off');
  try {
    const database = open(`postgresql://postgres@${docker('port', container, '5432/tcp').split('\n')[0]}/postgres`);
    // A connection that is cut as it stops is no fault of the test.
    database.on('error', () => {});
    await ready(database);
    await bringUpToDate(database);
    return { database, async stop() { await database.end(); docker('rm', '--force', container); } };
  }
  catch (fault) {
    docker('rm', '--force', container);
    throw fault;
  }
}

/** As it starts for the first time it listens, stops, and starts again: only over the network it is there for good. */
async function ready(database: Database): Promise<void> {
  const Tries = 150, Pause = 100;
  for (let tried = 1; ; tried++) {
    try { await database.query('select 1'); return; }
    catch (fault) { if (tried === Tries) throw fault; }
    await pause(Pause);
  }
}

type Writes = (order: Order, stop: AbortSignal) => Promise<Written> | Written;

export class StandInWriter implements Writer {
  readonly model = 'gpt-6-luna';
  readonly orders: Order[] = [];
  writes: Writes = () => good();

  async write(order: Order, stop: AbortSignal): Promise<Written> {
    this.orders.push(order);
    return this.writes(order, stop);
  }
}

const sample = JSON.parse(readFileSync(new URL('../../../packages/contracts/samples/event.json', import.meta.url), 'utf8')) as { request: AiRequest };
export const Said = { 'title': 'A Fuller Pot', 'text': 'Edvardt Garnas stretched the food, and the thralls ate better.', 'comment': 'Glad the pots held more.', 'comment-sounds': 'pleased' };
export const good = (used = { in: 419, remembered: 0, out: 61 }): Written => ({ outcome: 'answered', text: JSON.stringify(Said), used });
/** An event, another one for each name. */
export const event = (name: string): AiRequest => ({ ...structuredClone(sample.request), key: createHash('sha256').update(name).digest('hex') });

export const Key = 'a-key-for-anna-in-tests', Other = 'a-key-for-bera-in-tests', Secret = 'only-for-tests-only-for-tests-only-for-tests';

export interface Running { readonly writer: StandInWriter; readonly log: Entry[]; readonly texts: Texts; readonly address: string; pass(key?: string): Promise<string>; ask(route: string, what?: unknown, pass?: string): Promise<{ code: number; says: Record<string, unknown> }>; stop(): Promise<void> }

export async function running(database: Database, { patienceMs = 2000, ceiling = 1e9 } = {}): Promise<Running> {
  const writer = new StandInWriter(), log: Entry[] = [], note = (entry: Entry): void => void log.push(entry);
  const texts = new Texts({ database, writer, log: note, patienceMs, ceiling });
  const server = door({ database, texts, log: note, passes: new Passes([Secret]), whoIs: testPlayers(`anna:${Key},bera:${Other}`) });
  await new Promise<void>(done => server.listen(0, '127.0.0.1', done));
  const address = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  const ask: Running['ask'] = async (route, what, pass) => {
    const [method, path] = route.split(' '), body = what === undefined ? null : typeof what === 'string' ? what : JSON.stringify(what);
    const reply = await fetch(address + path, { method: method!, body, headers: pass ? { authorization: `Bearer ${pass}` } : {} });
    return { code: reply.status, says: await reply.json() as Record<string, unknown> };
  };
  return {
    writer, log, texts, address, ask,
    async pass(key = Key) { return (await ask('POST /v1/session', { proof: key })).says.pass as string; },
    async stop() { await new Promise(done => { server.close(done); server.closeAllConnections(); }); await texts.finish(); },
  };
}
