// E-0402 follow-up (D-1103 point 283): does the transparent background carry real partial transparency inside a subject? Four
// see-through subjects in a 2x2 sheet, gpt-image-2.5-sunburst low, transparent background.   node semi.mjs
import fs from 'node:fs';
const KEY = fs.readFileSync('/home/irvan/airaider/.env', 'utf8').match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim().replace(/^["']|["']$/g, '');
const prompt = [
  'Use: four separate game props for a fantasy game, in a 2 x 2 grid, each centred in its quarter of the picture with wide empty gaps between them.',
  'Top left: a ghost, a floating spirit in a tattered shroud, semi-transparent, so whatever is behind it would show through its body.',
  'Top right: a clear glass potion bottle half full of glowing blue liquid; the empty glass is see-through, the liquid partly see-through.',
  'Bottom left: a round jelly slime of translucent green jelly, see-through like gelatin, with a darker core.',
  'Bottom right: a soft puff of grey smoke, thick in the middle and fading to nothing at its edges.',
  'Style: clean modern anime game art with crisp lineart and soft cel shading.',
  'Background: transparent everywhere around and between the props; each prop keeps its own see-through parts see-through.',
].join('\n');
const r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' },
  body: JSON.stringify({ model: 'gpt-image-2.5-sunburst', prompt, size: '1024x1024', quality: 'low', n: 1, background: 'transparent', output_format: 'png' }) });
const j = await r.json();
if (!j.data) { console.log('failed', JSON.stringify(j.error ?? j).slice(0, 300)); process.exit(1); }
fs.writeFileSync('out/semi.png', Buffer.from(j.data[0].b64_json, 'base64')); fs.writeFileSync('out/semi-prompt.txt', prompt);
console.log('saved', JSON.stringify(j.usage));
