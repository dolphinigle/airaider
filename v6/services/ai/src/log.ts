/** What may stand in our log: never a word of a request or an answer, a player's name, a pass or a key. */
export interface Entry {
  readonly what: 'text' | 'session' | 'keeper' | 'start' | 'fault';
  readonly player?: number;
  readonly kind?: string;
  readonly form?: number;
  readonly recipe?: number;
  readonly outcome?: string;
  readonly in?: number; readonly remembered?: number; readonly out?: number;
  readonly charge?: number;
  readonly ms?: number;
  readonly note?: string;
  /** Somebody has to look at it. */
  readonly isAlarm?: boolean;
}
export type Log = (entry: Entry) => void;

export const toTheConsole: Log = entry => console.log(JSON.stringify({ at: new Date().toISOString(), ...entry }));
