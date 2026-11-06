// E-0095 part 3: four-up at 1024x768 (landscape panels 512x384), plain tier for sheets 0-7 and cryptic tier for sheets 0-3.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { plan } from './lab4.mjs';
const KEY = readFileSync(join(homedir(),'.airaider','openai.env'),'utf8').match(/OPENAI_API_KEY=(.+)/)[1].trim();
const EL = { Fire:'flames, embers and a warm glow', Ice:'frost crystals, icicles and snowflakes', Thunder:'lightning bolts, storm clouds and sparks', Holy:'a halo, rays of light and feathered wings', Dark:'shadows, a crescent moon, ravens and curling smoke', Physical:'nothing magical at all: plain, solid, mundane, with no effects' };
const ST = { Elven:'graceful curving wooden forms, leaves and vines', Tribal:'bone, hide, feathers and bold painted patterns', Arabesque:'domes, horseshoe arches and interlaced geometric patterns', Ancient:'weathered carved stone, glyphs and ruins', Martial:'heavy plain steel, rivets, spikes and shields', Rustic:'rough hand-hewn simple craftsmanship, wood grain and rope', Medieval:'timber, heraldry, banners and stone keeps', Japanese:'pagoda roofs, cherry blossoms and calligraphic brushwork', Tropical:'palm fronds, shells, bright flowers and bamboo', Classical:'marble columns, laurel wreaths and symmetry', Gothic:'pointed arches, gargoyles, rose windows and tall spires' };
const TY = { sculpture:'a SCULPTURE commission (a statue or carved figure standing on a base; a stick-figure doodle of it is fine)', painting:'a PAINTING commission (a framed picture: draw a rough thumbnail of the scene inside a frame)', book:'a BOOK commission (a bound volume or an open book with an illuminated cover or page)', counterfeit:'a COUNTERFEIT commission (a forged copy of a precious relic or sealed document: show the original pinned up as a reference, with tracing lines or a magnifier)' };
const T3 = 'Draw it as a messy scribble by a client who cannot draw: a stick figure or a crude outline of the object, nothing more. The only clues about the element and the style are a couple of small marginal doodles, a colour swatch, or a scrap of pattern in a corner. Keep every clue oblique and easy to miss.';
const POS = ['Top-left','Top-right','Bottom-left','Bottom-right'];
function prompt(p, tier) {
  const head = `A single wide image showing exactly four separate hand-drawn client sketches arranged in a clean 2x2 grid, each on its own landscape-shaped sheet with a thin dark border and white gutters between the sheets. Each sketch is a client's rough hint for a commission. Use imagery only: no words, no letters, no numbers, no labels anywhere in the image.\n`;
  if (tier===1) return head + `Draw them on parchment with ink and a little colour pencil; a stick-figure doodle, a rough thumbnail or a pinned reference drawing is fine.\n` + p.panels.map((x,k)=>`${POS[k]} panel: a client's hint for ${TY[x.type]}. Carry the element only through imagery of ${EL[x.element]}. Carry the style only through imagery of ${ST[x.style]}.`).join('\n') + `\nEach panel must make its object type clear, and must differ clearly from the other three.`;
  const T = { sculpture:'a SCULPTURE', painting:'a PAINTING', book:'a BOOK', counterfeit:'a COUNTERFEIT of a precious relic or sealed document' };
  return head + p.panels.map((x,k)=>`${POS[k]} panel: a hint for ${T[x.type]} whose hidden element is "${x.element}" (${x.element==='Physical'?'no magic at all':'magical'}) and whose hidden style is "${x.style}". ${T3}`).join('\n') + `\nThe four panels must differ from each other.`;
}
async function image(p, tier) {
  const r = await fetch('https://api.openai.com/v1/images/generations',{method:'POST',headers:{Authorization:'Bearer '+KEY,'Content-Type':'application/json'},body:JSON.stringify({model:'gpt-image-2',prompt:prompt(p,tier),size:'1024x768',quality:'low',n:1,output_format:'jpeg',output_compression:70})});
  const d = await r.json(); if (d.error) throw new Error(d.error.message.slice(0,150));
  return { b64:d.data[0].b64_json, tin:d.usage?.input_tokens??0, tout:d.usage?.output_tokens??0 };
}
const file = new URL('./raw/wide.json', import.meta.url).pathname;
const res = existsSync(file) ? JSON.parse(readFileSync(file,'utf8')) : [];
const todo = []; plan().slice(0,8).forEach(p=>{ if(!res.find(r=>r.call===p.call&&r.tier===1)) todo.push({p,tier:1}); }); plan().slice(0,4).forEach(p=>{ if(!res.find(r=>r.call===p.call&&r.tier===3)) todo.push({p,tier:3}); });
let n=0; const w = async () => { while (n<todo.length) { const {p,tier}=todo[n++]; try { const r=await image(p,tier);
  writeFileSync(new URL(`./raw/wide/w${tier}-${p.call}.jpg`, import.meta.url).pathname, Buffer.from(r.b64,'base64')); res.push({call:p.call,tier,panels:p.panels,tin:r.tin,tout:r.tout}); writeFileSync(file,JSON.stringify(res,null,1)); console.log('ok',tier,p.call,r.tout,r.tin);
} catch(e){ console.log('FAIL',tier,p.call,e.message); } } };
await Promise.all([w(),w(),w()]); console.log('done',res.length);
