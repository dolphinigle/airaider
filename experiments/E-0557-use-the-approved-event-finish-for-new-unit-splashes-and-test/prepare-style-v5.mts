import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [, , runtime, helper, expectedDigest, finish, finishDigest, style, styleDigest, mode, action, directory] = process.argv;
const digest = (data: Buffer | string) => createHash('sha256').update(data).digest('hex');
const helperSource = readFileSync(helper);
if (digest(helperSource) !== expectedDigest) throw new Error('Splash direction helper differs from the sealed policy');
const { directSplash } = await import('data:text/javascript;base64,' + helperSource.toString('base64'));
const finishSource = readFileSync(finish);
if (digest(finishSource) !== finishDigest) throw new Error('Event finish helper differs from the sealed policy');
// A data URL has no directory to resolve the relative style import. Bind both verified files.
const styleSource = readFileSync(style);
if (digest(styleSource) !== styleDigest) throw new Error('Illustration style differs from the sealed policy');
const bound = finishSource.toString('utf8').replace(/^import illustrationStyle from .*;$/m,
  () => 'const illustrationStyle = ' + JSON.stringify(JSON.parse(styleSource.toString('utf8'))) + ';');
const { eventFinish } = await import('data:text/javascript;base64,' + Buffer.from(bound).toString('base64'));
if (mode !== 'opaque' && mode !== 'alpha') throw new Error('Expected opaque or alpha splash transport');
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
  const replacement = eventFinish(result, mode).trimEnd();
  const background = replacement.split('\n').at(-1)!;
  if (replacement === result || !background.startsWith('Background:')
    || (mode === 'opaque') !== background.includes('#FF00FF')
    || !replacement.includes('square 1024 × 1024 pixel canvas (1:1)')
    || !replacement.includes('768 × 1024 pixels (3:4)')) {
    throw new Error('Event finish changed the required splash layout or transport');
  }
  return replacement;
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
  const prompts = Object.entries(rows).map(([id, row]) => {
    const { splash, sheet } = render(row, THRALL_GEAR);
    const replacement = directed(row, splash) + '\n';
    return {
      id,
      words: [words(replacement), words(sheet)],
      hashes: { 'splash-prompt.txt': digest(replacement), 'sheet-prompt.txt': digest(sheet + '\n') },
    };
  });
  const range = (index: number) => {
    const values = prompts.map(prompt => prompt.words[index]);
    return values.length ? [Math.min(...values), Math.max(...values)] : [];
  };
  console.log(JSON.stringify({ rendered: prompts.length, prompts: Object.fromEntries(prompts.map(prompt => [prompt.id, prompt.hashes])), splash_words: range(0), sheet_words: range(1) }));
} else {
  throw new Error('Expected check or prepare for exactly one look');
}
