// E-0095 part 2: difficulty tiers on the four-up call. Tier 2 oblique, tier 3 cryptic. Same combos as sheets 0-3.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { plan } from './lab4.mjs';
const KEY = readFileSync(join(homedir(),'.airaider','openai.env'),'utf8').match(/OPENAI_API_KEY=(.+)/)[1].trim();
const TY = { sculpture:'a SCULPTURE', painting:'a PAINTING', book:'a BOOK', counterfeit:'a COUNTERFEIT of a precious relic or sealed document' };
const T2 = 'Draw the object itself as a plain rough doodle or stick figure. Convey the element and the style only subtly: through colour palette, material and texture, and one or two small background motifs. Do not use obvious symbols such as flames, snowflakes, lightning bolts, halos, domes or columns.';
const T3 = 'Draw it as a messy scribble by a client who cannot draw: a stick figure or a crude outline of the object, nothing more. The only clues about the element and the style are a couple of small marginal doodles, a colour swatch, or a scrap of pattern in a corner. Keep every clue oblique and easy to miss.';
const prompt = (p, tier) => `A single image showing exactly four separate hand-drawn client sketches arranged in a clean 2x2 grid, each on its own square sheet with a thin dark border and white gutters between the sheets. Each sketch is a client's rough hint for a commission. Use imagery only: no words, no letters, no numbers, no labels anywhere in the image.\n` +
  p.panels.map((x,k)=>`${['Top-left','Top-right','Bottom-left','Bottom-right'][k]} panel: a hint for ${TY[x.type]} whose hidden element is "${x.element}" (${x.element==='Physical'?'no magic at all':'magical'}) and whose hidden style is "${x.style}". ${tier===2?T2:T3}`).join('\n') + `\nThe four panels must differ from each other.`;
async function image(p, tier) {
  const r = await fetch('https://api.openai.com/v1/images/generations',{method:'POST',headers:{Authorization:'Bearer '+KEY,'Content-Type':'application/json'},body:JSON.stringify({model:'gpt-image-2',prompt:prompt(p,tier),size:'1024x1024',quality:'low',n:1,output_format:'jpeg',output_compression:70})});
  const d = await r.json(); if (d.error) throw new Error(d.error.message.slice(0,150));
  return { b64:d.data[0].b64_json, tin:d.usage?.input_tokens??0, tout:d.usage?.output_tokens??0 };
}
const file = new URL('./raw/tiers.json', import.meta.url).pathname;
const res = existsSync(file) ? JSON.parse(readFileSync(file,'utf8')) : [];
const todo = []; for (const p of plan().slice(0,4)) for (const tier of [2,3]) if (!res.find(r=>r.call===p.call&&r.tier===tier)) todo.push({p,tier});
let n=0; const w = async () => { while (n<todo.length) { const {p,tier}=todo[n++]; try { const r=await image(p,tier);
  writeFileSync(new URL(`./raw/tiers/t${tier}-${p.call}.jpg`, import.meta.url).pathname, Buffer.from(r.b64,'base64')); res.push({call:p.call,tier,panels:p.panels,tin:r.tin,tout:r.tout}); writeFileSync(file,JSON.stringify(res,null,1)); console.log('ok',tier,p.call,r.tout);
} catch(e){ console.log('FAIL',tier,p.call,e.message); } } };
await Promise.all([w(),w(),w()]); console.log('done',res.length);
