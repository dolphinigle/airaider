// E-0291: a second transcription (gpt-4o-transcribe, text only) of the clips the word-timing pass disagreed on.  node ear2.mjs <route/id>...
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const KEY = fs.readFileSync(path.resolve(here, '../../.env'), 'utf8').match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim();
for (const id of process.argv.slice(2)) {
  const fd = new FormData(); fd.append('file', new Blob([fs.readFileSync(path.join(here, 'raw', `${id}.wav`))], { type: 'audio/wav' }), 'a.wav'); fd.append('model', 'gpt-4o-transcribe');
  const r = await fetch('https://api.openai.com/v1/audio/transcriptions', { method: 'POST', headers: { Authorization: `Bearer ${KEY}` }, body: fd });
  console.log(id, r.ok ? JSON.stringify((await r.json()).text) : r.status + ' ' + (await r.text()).slice(0, 200));
}
