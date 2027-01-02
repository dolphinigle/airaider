import type { AiRequest, FieldForm } from '@misfits/contracts';

/** What a writer gets. What never changes stands in `system`, so that the provider remembers it. */
export interface Prompt {
  readonly system: string;
  readonly user: string;
}

/** How one kind of text is written. A change that matters is a new version; a changed form is a new number, and the last two stay known. */
export interface Recipe {
  readonly kind: string;
  readonly forms: readonly number[];
  readonly version: number;
  /** The most tokens it may write, thinking included. The hold is reckoned with them. */
  readonly mostOut: number;
  write(request: AiRequest): Prompt;
}

/** A field as the writer is told of it: a slash in a name isn't sure to be taken. */
export const told = (name: string): string => name.replaceAll('/', '-');

/** The answer as the writer has to give it, field after field in the order of the form: what follows from another comes after it. */
export function shapeOf(fields: readonly FieldForm[]): Record<string, unknown> {
  return {
    type: 'object',
    additionalProperties: false,
    required: fields.map(field => told(field.name)),
    properties: Object.fromEntries(fields.map(field => [told(field.name), shape(field)])),
  };
}

const isList = (field: FieldForm): boolean => field.sort === 'texts' || field.sort === 'names' || field.sort === 'some-of' || (field.sort === 'other' && field.most !== undefined);

function shape(field: FieldForm): Record<string, unknown> {
  const one = (field.sort === 'one-of' || field.sort === 'some-of' || field.sort === 'nearest') && field.of ? { type: 'string', enum: field.of } : { type: 'string' };
  return isList(field) ? { type: 'array', items: one } : one;
}

/** What the writer gave, as an answer goes out: each field a list. Nothing of it: it wasn't an answer at all. */
export function readAnswer(fields: readonly FieldForm[], text: string): Record<string, string[]> | undefined {
  let said: unknown;
  try { said = JSON.parse(text); }
  catch { return undefined; }
  if (typeof said !== 'object' || said === null || Array.isArray(said)) return undefined;
  const answer: Record<string, string[]> = {};
  for (const { name } of fields) {
    const own = (said as Record<string, unknown>)[told(name)];
    const texts = typeof own === 'string' ? [own] : Array.isArray(own) ? own.filter(one => typeof one === 'string') : [];
    if (texts.length > 0) answer[name] = texts;
  }
  return answer;
}
