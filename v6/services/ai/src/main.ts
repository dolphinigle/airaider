// The AI server. It always uses the real writer (D-1103 point 3943); only tests put another in its place.
import { bringUpToDate, open } from './database.ts';
import { door } from './door.ts';
import { tidyUp } from './keeper.ts';
import { toTheConsole as log } from './log.ts';
import { openAi } from './openai.ts';
import { Passes, testPlayers } from './players.ts';
import { Texts } from './texts.ts';

const Hour = 3_600_000, Patience = 55_000;

/** Where nothing is said about it the program doesn't start. */
function needed(name: string): string {
  const says = process.env[name];
  if (!says) throw new Error(`${name} is not set`);
  return says;
}

const database = open(needed('AI_DATABASE'));
database.on('error', () => log({ what: 'fault', note: 'the database let go of a connection' }));
await bringUpToDate(database);
const texts = new Texts({ database, log, writer: openAi(needed('OPENAI_API_KEY')), patienceMs: Patience, ceiling: Number(needed('AI_CEILING_AN_HOUR')) });
const server = door({ database, texts, log, passes: new Passes(needed('AI_SIGNING_KEYS').split(',')), whoIs: testPlayers(needed('AI_TEST_PLAYERS')) });

const tidy = (): void => void tidyUp(database, log).catch((fault: unknown) => log({ what: 'fault', note: `the keeper: ${fault instanceof Error ? fault.name : 'unknown'}`, isAlarm: true }));
tidy();
const hourly = setInterval(tidy, Hour);

const port = Number(process.env.AI_PORT ?? 8710);
server.listen(port, process.env.AI_ADDRESS ?? '127.0.0.1', () => log({ what: 'start', note: `listening on ${port}` }));

for (const end of ['SIGTERM', 'SIGINT'] as const) process.once(end, () => {
  clearInterval(hourly);
  // What has been begun is finished: it is being paid for.
  server.close(() => void texts.finish().then(() => database.end()));
  server.closeIdleConnections();
});
