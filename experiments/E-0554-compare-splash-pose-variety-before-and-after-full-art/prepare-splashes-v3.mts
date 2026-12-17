import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [, , runtime, helper, expectedDigest, action, directory] = process.argv;
const digest = (data: Buffer | string) => createHash('sha256').update(data).digest('hex');
const helperSource = readFileSync(helper);
if (digest(helperSource) !== expectedDigest) throw new Error('Splash direction helper differs from the sealed policy');
const { directSplash } = await import('data:text/javascript;base64,' + helperSource.toString('base64'));
const renderer = resolve(runtime, 'v6/tools/thrall-looks/prepare.ts');
const { prepare, render, THRALL_GEAR } = await import(pathToFileURL(renderer).href);
const rows = JSON.parse(readFileSync(0, 'utf8'));

function directed(row: unknown, prompt: string) {
  const result = directSplash(row, prompt).trimEnd();
  if (result === prompt
    || result.split('\n').at(-1) !== prompt.trimEnd().split('\n').at(-1)
    || !result.includes('square 1024 × 1024 pixel canvas (1:1)')
    || !result.includes('768 × 1024 pixels (3:4)')) {
    throw new Error('Expected new splash direction and the approved square geometry');
  }
  return result;
}

const words = (prompt: string) => prompt.trim().split(/\s+/u).length;
if (action === 'prepare' && Object.keys(rows).length === 1 && directory) {
  const [[id, row]] = Object.entries(rows);
  const log = console.log;
  try {
    console.log = console.error;
    prepare(id, row, directory, THRALL_GEAR);
  } finally {
    console.log = log;
  }
  const promptPath = resolve(directory, 'splash-prompt.txt');
  const markerPath = resolve(directory, 'prepared.json');
  const manifest = JSON.parse(readFileSync(markerPath, 'utf8'));
  const prompt = readFileSync(promptPath, 'utf8');
  if (digest(prompt) !== manifest.sha256['splash-prompt.txt']) {
    throw new Error('Frozen preparation has an invalid splash checksum');
  }
  const replacement = directed(row, prompt.trimEnd()) + '\n';
  manifest.sha256['splash-prompt.txt'] = digest(replacement);
  manifest.words.splash = words(replacement);
  writeFileSync(promptPath, replacement);
  writeFileSync(markerPath, JSON.stringify(manifest, null, 2) + '\n');
  console.log(JSON.stringify(manifest));
} else if (action === 'check' && !directory) {
  const counts = Object.values(rows).map(row => {
    const { splash, sheet } = render(row, THRALL_GEAR);
    return [words(directed(row, splash)), words(sheet)];
  });
  const range = (index: number) => {
    const values = counts.map(count => count[index]);
    return values.length ? [Math.min(...values), Math.max(...values)] : [];
  };
  console.log(JSON.stringify({ rendered: counts.length, splash_words: range(0), sheet_words: range(1) }));
} else {
  throw new Error('Expected check or prepare for exactly one look');
}
