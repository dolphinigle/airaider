// The routes, and who may come in. What is refused here costs nothing and asks nobody.
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import { formOf, mistakesIn, type AiAnswer, type AiRefusal, type AiRequest, type MeAnswer, type RefusedBecause, type SessionAnswer, type SessionRequest } from '@misfits/contracts';
import { recipes } from '@misfits/generation';
import type { Database } from './database.ts';
import type { Log } from './log.ts';
import { enter, type Passes, type WhoIs } from './players.ts';
import type { Texts } from './texts.ts';

const Codes: Record<RefusedBecause, number> = { credit: 402, price: 409, bad: 422, update: 426, slow: 429, refused: 200, gone: 410, failed: 502, closed: 503, session: 401 };
const MostBytes = 64 * 1024, MostInAMinute = 30, Minute = 60_000;

export interface DoorNeeds { readonly database: Database; readonly texts: Texts; readonly passes: Passes; readonly whoIs: WhoIs; readonly log: Log }
type Said = AiAnswer | AiRefusal | SessionAnswer | MeAnswer;

export function door(needs: DoorNeeds): Server {
  const pace = new Pace();
  return createServer((asked, reply) => {
    void answer(needs, pace, asked).catch((fault: unknown): AiRefusal => {
      needs.log({ what: 'fault', note: fault instanceof Error ? fault.name : 'unknown', isAlarm: true });
      return { refused: 'closed' };
    }).then(said => send(reply, said));
  });
}

async function answer(needs: DoorNeeds, pace: Pace, asked: IncomingMessage): Promise<Said> {
  const route = `${asked.method} ${asked.url?.split('?')[0]}`;
  if (route === 'POST /v1/session') return session(needs, await read(asked));
  const player = needs.passes.read(/^Bearer (.+)$/.exec(asked.headers.authorization ?? '')?.[1] ?? '');
  if (player === undefined) return { refused: 'session' };
  const { rows: [who] } = await needs.database.query<{ balance: number; is_banned: boolean }>('select balance, is_banned from player where id = $1', [player]);
  if (!who || who.is_banned) return { refused: 'session' };
  switch (route) {
    case 'GET /v1/me': return me(needs, who.balance);
    case 'POST /v1/text': {
      const request = await read(asked);
      if (!isRequest(request)) return { refused: 'bad' };
      if (!pace.allows(player)) return { key: request.key, refused: 'slow' };
      return needs.texts.answer(player, request);
    }
    default: return { refused: 'bad' };
  }
}

async function session({ database, passes, whoIs, log }: DoorNeeds, asked: unknown): Promise<Said> {
  if (mistakesIn('SessionRequest', asked) !== undefined) return { refused: 'bad' };
  const name = await whoIs((asked as SessionRequest).proof), who = name === undefined ? undefined : await enter(database, name);
  log({ what: 'session', outcome: who ? 'in' : 'not in', ...(who ? { player: who.player } : {}) });
  return who ? { ...passes.give(who.player), balance: who.balance } : { refused: 'session' };
}

async function me({ database }: DoorNeeds, balance: number): Promise<MeAnswer> {
  const { rows } = await database.query<{ kind: string }>('select kind from switched_off');
  const off = new Set(rows.map(row => row.kind)), kinds = [...recipes.values()].filter(recipe => !off.has(recipe.kind)).map(({ kind, forms }) => ({ kind, forms }));
  return { balance, isOpen: kinds.length > 0, kinds };
}

/** In the form of every request, and what is dealt in that of its kind. A kind or form we don't know is for whoever writes it to refuse. */
const isRequest = (asked: unknown): asked is AiRequest => mistakesIn('AiRequest', asked) === undefined
  && (!recipes.get((asked as AiRequest).kind)?.forms.includes((asked as AiRequest).form) || mistakesIn(formOf((asked as AiRequest).kind), (asked as AiRequest).dealt) === undefined);

/** Nothing: it is too large, or no JSON. */
async function read(asked: IncomingMessage): Promise<unknown> {
  const parts: Buffer[] = [];
  let size = 0;
  for await (const part of asked as AsyncIterable<Buffer>) {
    size += part.length;
    if (size <= MostBytes) parts.push(part);
  }
  if (size > MostBytes) return undefined;
  try { return JSON.parse(Buffer.concat(parts).toString('utf8')) as unknown; }
  catch { return undefined; }
}

function send(reply: ServerResponse, said: Said): void {
  reply.writeHead('refused' in said ? Codes[said.refused] : 200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
  reply.end(JSON.stringify(said));
}

/** So many texts in a minute, and not more. */
class Pace {
  private readonly asked = new Map<number, number[]>();

  allows(player: number): boolean {
    const now = Date.now(), lately = (this.asked.get(player) ?? []).filter(at => at > now - Minute);
    const isOne = lately.length < MostInAMinute;
    if (isOne) lately.push(now);
    this.asked.set(player, lately);
    if (this.asked.size > MostRemembered) for (const [who, times] of this.asked) if (times.every(at => at <= now - Minute)) this.asked.delete(who);
    return isOne;
  }
}
const MostRemembered = 1000;
