import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [, , runtime, action, directory] = process.argv;
const renderer = resolve(runtime, 'v6/tools/thrall-looks/prepare.ts');
const { prepare, render, THRALL_GEAR } = await import(pathToFileURL(renderer).href);
const rows = JSON.parse(readFileSync(0, 'utf8'));

function geometry(prompt: string) {
  if (!prompt.includes('square 1024 × 1024 pixel canvas (1:1)')
    || !prompt.includes('768 × 1024 pixels (3:4)')) {
    throw new Error('The frozen renderer lost the approved square splash geometry');
  }
}

if (action === 'prepare' && Object.keys(rows).length === 1 && directory) {
  const [[id, row]] = Object.entries(rows);
  prepare(id, row, directory, THRALL_GEAR);
  geometry(readFileSync(resolve(directory, 'splash-prompt.txt'), 'utf8'));
} else if (action === 'check' && !directory) {
  const words = (prompt: string) => prompt.trim().split(/\s+/u).length;
  const counts = Object.values(rows).map(row => {
    const { splash, sheet } = render(row, THRALL_GEAR);
    geometry(splash);
    return [words(splash), words(sheet)];
  });
  const range = (index: number) => {
    const values = counts.map(count => count[index]);
    return values.length ? [Math.min(...values), Math.max(...values)] : [];
  };
  console.log(JSON.stringify({ rendered: counts.length, splash_words: range(0), sheet_words: range(1) }));
} else {
  throw new Error('Expected check or prepare for exactly one look');
}
