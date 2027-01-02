// Who somebody is. At home a key of the test build says it; later a ticket from Steam does.
import { createHmac, timingSafeEqual } from 'node:crypto';
import { give } from './credit.ts';
import { together, type Database } from './database.ts';

/** Who a proof is for. None: nobody we know. */
export type WhoIs = (proof: string) => Promise<string | undefined>;

/** @param all "anna:her-key,bera:another" */
export function testPlayers(all: string): WhoIs {
  const names = new Map(all.split(',').map(one => one.trim().split(':')).filter(parts => parts.length === 2 && parts[1]!.length >= LeastKey).map(([name, key]) => [key!, name!]));
  return proof => Promise.resolve(names.get(proof));
}
const LeastKey = 16;

/** What comes with the game: $2 of our spend (D-1103 points 896, 897). */
const WithTheGame = 2_000_000, PassLasts = 3600;

/** None: they are banned. */
export const enter = (database: Database, name: string): Promise<{ player: number; balance: number } | undefined> => together(database, async on => {
  await on.query('insert into player (name) values ($1) on conflict (name) do nothing', [name]);
  const { rows: [who] } = await on.query<{ id: number; is_banned: boolean }>('select id, is_banned from player where name = $1 for update', [name]);
  if (who!.is_banned) return undefined;
  await give(on, who!.id, WithTheGame, 'with-the-game');
  const { rows: [now] } = await on.query<{ balance: number }>('select balance from player where id = $1', [who!.id]);
  return { player: who!.id, balance: now!.balance };
});

/** A pass says only our own number for the player and until when it is good. */
export class Passes {
  private readonly secrets: readonly string[];
  private readonly now: () => number;

  /** @param secrets The first signs; all are good, so that one can be changed without a stop. */
  constructor(secrets: readonly string[], now: () => number = () => Math.floor(Date.now() / 1000)) {
    if (secrets.length === 0 || secrets.some(secret => secret.length < 32)) throw new Error('a signing key needs 32 letters at least');
    (this.secrets = secrets, this.now = now);
  }

  give(player: number): { pass: string; until: number } {
    const until = this.now() + PassLasts, says = `${player}.${until}`;
    return { pass: `${says}.${sign(says, this.secrets[0]!).toString('base64url')}`, until };
  }

  /** None: it isn't ours, or too old. */
  read(pass: string): number | undefined {
    const parts = /^(\d{1,15})\.(\d{1,12})\.([\w-]{43})$/.exec(pass);
    if (!parts || Number(parts[2]) <= this.now()) return undefined;
    const signed = Buffer.from(parts[3]!, 'base64url');
    return this.secrets.some(secret => timingSafeEqual(signed, sign(`${parts[1]}.${parts[2]}`, secret))) ? Number(parts[1]) : undefined;
  }
}

const sign = (says: string, secret: string): Buffer => createHmac('sha256', secret).update(says).digest();
