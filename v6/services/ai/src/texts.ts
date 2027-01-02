// One text: hold, ask, check, charge, answer. Whatever happens, the credit that was set aside is settled, here or by the keeper.
import { badOnes, type AiAnswer, type AiRefusal, type AiRequest, type Used } from '@misfits/contracts';
import { readAnswer, recipes, shapeOf, type Recipe } from '@misfits/generation';
import { hold, settle } from './credit.ts';
import { together, type Database, type Work } from './database.ts';
import type { Log } from './log.ts';
import { costOf, mostTokensIn, priceListNow, type PriceList } from './prices.ts';
import { ProviderDown, type Order, type Writer, type Written } from './writer.ts';

export interface TextsNeed {
  readonly database: Database;
  readonly writer: Writer;
  readonly log: Log;
  /** After this the provider is not waited for any more. */
  readonly patienceMs: number;
  /** The most all players together may spend in an hour, in millionths of a dollar. */
  readonly ceiling: number;
}

interface Begun { readonly id: number; readonly held: number; readonly list: PriceList }
interface Known { readonly id: number; readonly state: string; readonly charge: number; readonly used_in: number; readonly used_remembered: number; readonly used_out: number; readonly says: Record<string, string[]> | null }
type Outcome = { readonly state: 'answered'; readonly answer: Record<string, string[]>; readonly used: Used } | { readonly state: 'refused' | 'failed'; readonly used?: Used };

const Nothing: Used = { in: 0, remembered: 0, out: 0 };

export class Texts {
  private readonly need: TextsNeed;
  /** Asked twice at the same time it is written once. */
  private readonly underWay = new Map<string, Promise<AiAnswer | AiRefusal>>();

  constructor(need: TextsNeed) { this.need = need; }

  answer(player: number, request: AiRequest): Promise<AiAnswer | AiRefusal> {
    const mine = `${player} ${request.key}`, already = this.underWay.get(mine);
    if (already) return already;
    const now = this.write(player, request).finally(() => this.underWay.delete(mine));
    this.underWay.set(mine, now);
    return now;
  }

  /** Everything that has been begun, before the program ends. */
  async finish(): Promise<void> { await Promise.allSettled(this.underWay.values()); }

  private async write(player: number, request: AiRequest): Promise<AiAnswer | AiRefusal> {
    const { database, writer, log } = this.need, recipe = recipes.get(request.kind), { key, kind, form } = request;
    if (!recipe) return { key, refused: 'bad' };
    if (!recipe.forms.includes(form)) return { key, refused: 'update' };
    const order: Order = { ...recipe.write(request), kind, shape: shapeOf(request.fields), mostOut: recipe.mostOut };
    const begun = await together(database, on => this.begin(on, player, request, recipe, order));
    if (!('held' in begun)) return begun;

    const from = performance.now(), outcome = await this.ask(order, request), ms = Math.round(performance.now() - from);
    const isPaid = outcome.state === 'answered', used = outcome.used ?? Nothing;
    const done = await together(database, on => this.end(on, player, begun, outcome, isPaid ? costOf(begun.list.prices[writer.model]!, used) : 0));
    log({ what: 'text', player, kind, form, recipe: recipe.version, outcome: done ? outcome.state : 'too late', ...used, charge: done?.charge ?? 0, ms });
    if (!done) return { key, refused: 'failed' };
    return outcome.state === 'answered' ? { key, answer: outcome.answer, used, ...done } : { key, refused: outcome.state, balance: done.balance };
  }

  /** What is known of it already, or the credit set aside for it. */
  private async begin(on: Work, player: number, { key, kind, form }: AiRequest, recipe: Recipe, order: Order): Promise<Begun | AiAnswer | AiRefusal> {
    // Whoever else asks for this player waits here.
    const { rows: [who] } = await on.query<{ balance: number }>('select balance from player where id = $1 for update', [player]);
    const balance = who!.balance;
    const { rows: [known] } = await on.query<Known>(
      'select id, state, charge, used_in, used_remembered, used_out, says from request left join answer on answer.request = request.id where player = $1 and key = $2', [player, key]);
    switch (known?.state) {
      case 'answered': return known.says ? { key, answer: known.says, used: { in: known.used_in, remembered: known.used_remembered, out: known.used_out }, charge: known.charge, balance } : { key, refused: 'gone', balance };
      case 'refused': return { key, refused: 'refused', balance };
      case 'running': return { key, refused: 'slow', balance };
    }
    if (await this.isClosed(on, kind)) return { key, refused: 'closed', balance };
    const list = await priceListNow(on), letters = order.system.length + order.user.length + JSON.stringify(order.shape).length;
    const held = costOf(list.prices[this.need.writer.model]!, { in: mostTokensIn(letters), remembered: 0, out: order.mostOut });
    if (balance < held) return { key, refused: 'credit', balance };
    // One that failed cost nothing and may be tried again under its key.
    const { rows: [row] } = await on.query<{ id: number }>(
      `insert into request (player, key, kind, form, recipe, state, hold) values ($1, $2, $3, $4, $5, 'running', $6)
       on conflict (player, key) do update set form = $4, recipe = $5, state = 'running', hold = $6, asked_at = now(), done_at = null returning id`, [player, key, kind, form, recipe.version, held]);
    await hold(on, player, row!.id, held, list.version);
    return { id: row!.id, held, list };
  }

  private async isClosed(on: Work, kind: string): Promise<boolean> {
    const { rows: [now] } = await on.query<{ off: boolean; spent: number }>(
      `select exists (select from switched_off where kind = $1) as off,
        (select coalesce(-sum(amount), 0) from ledger where kind = 'charge' and at > now() - interval '1 hour') as spent`, [kind]);
    if (now!.spent >= this.need.ceiling) this.need.log({ what: 'fault', note: 'our ceiling for an hour is reached', isAlarm: true });
    return now!.off || now!.spent >= this.need.ceiling;
  }

  private async ask(order: Order, request: AiRequest): Promise<Outcome> {
    let written: Written;
    try { written = await this.need.writer.write(order, AbortSignal.timeout(this.need.patienceMs)); }
    catch (fault) {
      this.need.log({ what: 'fault', kind: request.kind, note: fault instanceof Error ? fault.message : 'unknown', isAlarm: fault instanceof ProviderDown && fault.isOurs });
      return { state: 'failed' };
    }
    if (written.outcome === 'refused') return { state: 'refused' };
    // The game checks each field for itself. Here it only counts whether there is anything to pay for.
    const answer = readAnswer(request.fields, written.text);
    return answer && badOnes(request.fields, answer).length < request.fields.length ? { state: 'answered', answer, used: written.used } : { state: 'failed', used: written.used };
  }

  /** None: the keeper has given it up meanwhile, and its credit is free again. */
  private async end(on: Work, player: number, { id, held, list }: Begun, outcome: Outcome, cost: number): Promise<{ charge: number; balance: number } | undefined> {
    // In the same order as everywhere: first the player, then what is theirs.
    await on.query('select from player where id = $1 for update', [player]);
    const { rowCount } = await on.query(`select from request where id = $1 and state = 'running' for update`, [id]);
    if (rowCount === 0) return undefined;
    const settled = await settle(on, player, id, held, cost, list.version), used = outcome.used ?? Nothing;
    await on.query('update request set state = $2, used_in = $3, used_remembered = $4, used_out = $5, charge = $6, done_at = now() where id = $1', [id, outcome.state, used.in, used.remembered, used.out, settled.charge]);
    if (outcome.state === 'answered') await on.query('insert into answer (request, says) values ($1, $2)', [id, JSON.stringify(outcome.answer)]);
    return settled;
  }
}
