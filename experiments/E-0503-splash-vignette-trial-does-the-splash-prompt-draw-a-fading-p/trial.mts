// E-0503: Mara Pinc's (c554) logged splash prompts from the play folder's call log, with the D-1103 point 1400 lines put in as
// prompts.ts now renders them (the Vignette line before Background, Background naming the vignette); one image each, quality medium.
// a: the designer's own mid-work pose (the rack named); b: the AI's first combat pose (no place named).
import { readFileSync, writeFileSync } from 'node:fs';
import { generateImage } from '../../v5/src/ai/images';
const LOG = '/home/irvan/airaider/1/v5/saves/ai-calls.jsonl', OUT = new URL('./raw/', import.meta.url);
const key = readFileSync('/home/irvan/airaider/1/.env', 'utf8').match(/^OPENAI_API_KEY=(.*)$/m)![1]!.trim().replace(/^["']|["']$/g, '');
const recs = readFileSync(LOG, 'utf8').split('\n').filter(l => l.includes('"art-splash"') && l.includes('c554')).map(l => JSON.parse(l));
const OLD = 'Background: fully transparent everywhere; the image holds only the separator line, the character, what they hold, their effects and the four portraits.';
const NEW = 'Vignette: behind the splash character, a partial background of where they are (the place the pose names, else a place that fits them), up to the room they are in, that fades out to transparent well before the edges of the splash part, never a full rectangle; the faces have none.\nBackground: fully transparent everywhere; the image holds only the separator line, the character, what they hold, their effects, the splash\'s vignette and the four portraits.';
const cases = { a: recs.find(r => r.id === 'c554-mxiya7b8'), b: recs.find(r => r.id === 'c554-mxixxer3') };
await Promise.all(Object.entries(cases).map(async ([k, r]) => {
  const u: string = r.prompt.user;
  if (!u.includes(OLD)) throw new Error(`${k}: the old Background line is not in the logged prompt`);
  const p = u.replace(OLD, NEW);
  writeFileSync(new URL(`${k}-prompt.txt`, OUT), p);
  const img = await generateImage(key, p);
  writeFileSync(new URL(`${k}.png`, OUT), img.png);
  console.log(k, 'ok', `$${img.usd.toFixed(3)}`);
}));
