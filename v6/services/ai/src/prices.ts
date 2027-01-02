import type { Used } from '@misfits/contracts';
import type { Database, Work } from './database.ts';

/** In millionths of a dollar for a million tokens. */
export interface Price { readonly in: number; readonly remembered: number; readonly out: number }
export interface PriceList { readonly version: number; readonly prices: Readonly<Record<string, Price>> }

export async function priceListNow(on: Database | Work): Promise<PriceList> {
  const { rows } = await on.query<PriceList>('select version, prices from price_list where since <= now() order by version desc limit 1');
  return rows[0]!;
}

const Million = 1_000_000;

/** Rounded up to a whole millionth of a dollar. */
export const costOf = (price: Price, used: Used): number => Math.ceil((used.in * price.in + used.remembered * price.remembered + used.out * price.out) / Million);

/** More tokens than a text can have: even in the worst one a token has two letters. */
export const mostTokensIn = (letters: number): number => Math.ceil(letters / 2);
