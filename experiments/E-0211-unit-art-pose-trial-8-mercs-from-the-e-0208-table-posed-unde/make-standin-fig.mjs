// E-0211 unarmed stand-in figures (designer: "having sword is bad. lets use the non sword version of the guy because the sword appears on the
// girl"): node make-standin-fig.mjs <name> <WxH> "<what to draw>"  -> raw/lib-v1/<name>-1.png, -2.png (high, n=2), checked by eye at full size.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const KEY = fs.readFileSync(path.resolve(here, '../../.env'), 'utf8').match(/^OPENAI_API_KEY=(.*)$/m)[1].trim();
const [name, size, body] = process.argv.slice(2);
const prompt = [
  `The input image is a sprite sheet of a plain unarmed stand-in person. Draw this same person, in exactly the same art style, proportions and size as in the sheet, nothing in his hands, two arms and two legs, the whole of every figure inside the image with clear empty space all around it: ${body}`,
  'Background: plain flat solid magenta (#FF00FF); only the figures asked for, no boxes, no text, no speed lines or effects.',
].join('\n');
for (let t = 0; t < 3; t++) {
  try {
    const fd = new FormData();
    fd.append('model', 'gpt-image-2.5-sunburst'); fd.append('prompt', prompt); fd.append('size', size); fd.append('quality', process.env.Q || 'high'); fd.append('n', '2');
    fd.append('image[]', new Blob([fs.readFileSync(path.join(here, 'raw/lib-v1/sheet-A.png'))], { type: 'image/png' }), 'sheet-A.png');
    const j = await (await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: 'Bearer ' + KEY }, body: fd })).json();
    if (!j.data) { console.log(name, JSON.stringify(j).slice(0, 300)); process.exit(1); }
    j.data.forEach((d, i) => fs.writeFileSync(path.join(here, 'raw/lib-v1', `${name}-${i + 1}.png`), Buffer.from(d.b64_json, 'base64')));
    fs.writeFileSync(path.join(here, 'raw/lib-v1', `${name}-prompt.txt`), prompt);
    console.log('ok', name, j.usage.output_tokens); break;
  } catch (e) { console.log('retry', name, String(e).slice(0, 80)); }
}
