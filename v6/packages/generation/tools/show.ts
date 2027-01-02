// Shows a prompt whole, made from the kind's test answer: npm run show -- card
import { readFileSync } from 'node:fs';
import type { AiRequest } from '@misfits/contracts';
import { recipes, shapeOf } from '../src/index.ts';

for (const kind of process.argv.length > 2 ? process.argv.slice(2) : recipes.keys()) {
  const { request } = JSON.parse(readFileSync(new URL(`../../contracts/samples/${kind}.json`, import.meta.url), 'utf8')) as { request: AiRequest };
  const { system, user } = recipes.get(kind)!.write(request), words = (text: string): number => text.split(/\s+/).length;
  console.log(`===== ${kind}: ${words(system)} + ${words(user)} words, ${JSON.stringify(shapeOf(request.fields)).length} letters of form\n${system}\n-----\n${user}\n`);
}
