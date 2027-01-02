// Real answers to a small fixed set of cases, to be read: after a recipe changes, old beside new. It costs money, so it says how much at most and asks nobody
// before --spend is there. It goes round the server: nobody's credit is touched.
//   npm run samples -- <folder>            what it would cost at most
//   npm run samples -- <folder> --spend    asks for what isn't answered yet, and writes <folder>/answers.json and answers.md
// The key: OPENAI_API_KEY in the environment.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { badOnes, formOf, mistakesIn, type AiRequest, type Used } from '@misfits/contracts';
import { readAnswer, recipes, shapeOf } from '@misfits/generation';
import { openAi } from '../src/openai.ts';
import { costOf, mostTokensIn, type Price } from '../src/prices.ts';
import type { Order } from '../src/writer.ts';

interface Case { readonly name: string; readonly kind: string; readonly dealt: Record<string, unknown>; readonly fields: AiRequest['fields'] }
interface Answer { readonly name: string; readonly recipe: number; readonly outcome: string; readonly answer?: Record<string, string[]>; readonly bad?: string[]; readonly used?: Used; readonly cost: number; readonly ms: number }

/** The first price list (migrations/001-begin.sql). */
const Luna: Price = { in: 100_000, remembered: 10_000, out: 500_000 };
const AtOnce = 4, Patience = 55_000;

const [folder = '.', spend] = process.argv.slice(2), file = join(folder, 'answers.json');
const cases = JSON.parse(readFileSync(join(folder, 'cases.json'), 'utf8')) as Case[];
const answers = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) as Answer[] : [];
const open = cases.filter(one => !answers.some(answer => answer.name === one.name)).map(one => {
  const request: AiRequest = { kind: one.kind, form: 1, key: createHash('sha256').update(one.name).digest('hex'), dealt: one.dealt, fields: one.fields }, recipe = recipes.get(one.kind)!;
  const mistake = mistakesIn('AiRequest', request) ?? mistakesIn(formOf(one.kind), one.dealt);
  if (mistake) throw new Error(`${one.name}: ${mistake}`);
  const order: Order = { ...recipe.write(request), kind: one.kind, shape: shapeOf(one.fields), mostOut: recipe.mostOut };
  return { one, recipe, order, most: costOf(Luna, { in: mostTokensIn(order.system.length + order.user.length + JSON.stringify(order.shape).length), remembered: 0, out: order.mostOut }) };
});
const dollars = (millionths: number): string => `$${(millionths / 1e6).toFixed(4)}`;
console.log(`${open.length} of ${cases.length} cases to ask; at most ${dollars(open.reduce((sum, { most }) => sum + most, 0))}`);

if (spend === '--spend') {
  const writer = openAi(process.env.OPENAI_API_KEY ?? ''), todo = [...open];
  await Promise.all(Array.from({ length: AtOnce }, async () => {
    for (let next = todo.shift(); next; next = todo.shift()) {
      const { one, recipe, order } = next, from = performance.now(), base = { name: one.name, recipe: recipe.version };
      try {
        const written = await writer.write(order, AbortSignal.timeout(Patience)), ms = Math.round(performance.now() - from);
        if (written.outcome === 'refused') { answers.push({ ...base, outcome: 'refused', cost: 0, ms }); continue; }
        const answer = readAnswer(one.fields, written.text) ?? {};
        answers.push({ ...base, outcome: 'answered', answer, bad: badOnes(one.fields, answer), used: written.used, cost: costOf(Luna, written.used), ms });
      }
      catch (fault) { console.error(`${one.name}: ${fault instanceof Error ? fault.message : 'failed'}`); }
    }
  }));
  const at = (name: string): number => cases.findIndex(one => one.name === name);
  answers.sort((a, b) => at(a.name) - at(b.name));
  writeFileSync(file, JSON.stringify(answers, undefined, 1) + '\n');
  writeFileSync(join(folder, 'answers.md'), answers.map(one => `## ${one.name}\n\n${one.outcome}, ${dollars(one.cost)}, ${(one.ms / 1000).toFixed(1)} s${one.bad?.length ? `, not taken: ${one.bad.join(', ')}` : ''}\n\n${Object.entries(one.answer ?? {}).map(([name, texts]) => `- **${name}:** ${texts.join(' / ')}`).join('\n')}\n`).join('\n'));
  console.log(`${answers.length} answers, ${dollars(answers.reduce((sum, one) => sum + one.cost, 0))} in all`);
}
