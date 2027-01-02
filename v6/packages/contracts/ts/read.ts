// What came over the wire, held against its schema.
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Ajv2020, type ValidateFunction } from 'ajv/dist/2020.js';

/** The name of a form in the schemas: "AiRequest", "EventDealt". */
export type Form = string;

const folder = fileURLToPath(new URL('../schemas/', import.meta.url));
const ajv = new Ajv2020({ allErrors: false, strict: true });
const places = new Map<Form, string>();
for (const file of readdirSync(folder).filter(name => name.endsWith('.json'))) {
  const schema = JSON.parse(readFileSync(folder + file, 'utf8')) as { $id: string; $defs: Record<string, unknown> };
  ajv.addSchema(schema);
  for (const name of Object.keys(schema.$defs)) places.set(name, `${schema.$id}#/$defs/${name}`);
}
const known = new Map<Form, ValidateFunction>();

/** What is dealt for a kind: "event" has EventDealt. */
export const formOf = (kind: string): Form => kind.split('-').map(part => part.charAt(0).toUpperCase() + part.slice(1)).join('') + 'Dealt';

export const kinds: readonly string[] = [...places.keys()].filter(name => name.endsWith('Dealt')).map(name => name.slice(0, -'Dealt'.length).replace(/(?<!^)([A-Z])/g, '-$1').toLowerCase());

/** None: it is as the form says. The text names the place and never what stands there. */
export function mistakesIn(form: Form, what: unknown): string | undefined {
  const place = places.get(form);
  if (!place) return `no form ${form}`;
  let check = known.get(form);
  if (!check) known.set(form, check = ajv.compile({ $ref: place }));
  if (check(what)) return undefined;
  const first = check.errors?.[0];
  return `${first?.instancePath || '/'} ${first?.keyword ?? ''}`.trim();
}
