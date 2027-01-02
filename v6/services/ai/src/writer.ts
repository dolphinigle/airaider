import type { Used } from '@misfits/contracts';
import type { Prompt } from '@misfits/generation';

export interface Order extends Prompt {
  readonly kind: string;
  /** The answer's JSON schema. */
  readonly shape: Record<string, unknown>;
  readonly mostOut: number;
}

export type Written = { readonly outcome: 'answered'; readonly text: string; readonly used: Used } | { readonly outcome: 'refused' };

/** The provider can't be reached, is overrun, or doesn't let us in. */
export class ProviderDown extends Error {
  /** Our account there is empty or the key is wrong: nobody but us can mend it. */
  readonly isOurs: boolean;
  constructor(message: string, isOurs = false) {
    super(message);
    this.isOurs = isOurs;
  }
}

/** Whoever writes the texts. */
export interface Writer {
  readonly model: string;
  write(order: Order, stop: AbortSignal): Promise<Written>;
}
