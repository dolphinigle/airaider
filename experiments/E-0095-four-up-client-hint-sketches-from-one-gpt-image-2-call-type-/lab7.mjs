// E-0095 part 4: four-up at 1024x768 with a different art style in each quadrant (plain-tier imagery), sheets 0-7.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { plan } from './lab4.mjs';
const KEY = readFileSync(join(homedir(),'.airaider','openai.env'),'utf8').match(/OPENAI_API_KEY=(.+)/)[1].trim();
const EL = { Fire:'flames, embers and a warm glow', Ice:'frost crystals, icicles and snowflakes', Thunder:'lightning bolts, storm clouds and sparks', Holy:'a halo, rays of light and feathered wings', Dark:'shadows, a crescent moon, ravens and curling smoke', Physical:'nothing magical at all: plain, solid, mundane, with no effects' };
const ST = { Elven:'graceful curving wooden forms, leaves and vines', Tribal:'bone, hide, feathers and bold painted patterns', Arabesque:'domes, horseshoe arches and interlaced geometric patterns', Ancient:'weathered carved stone, glyphs and ruins', Martial:'heavy plain steel, rivets, spikes and shields', Rustic:'rough hand-hewn simple craftsmanship, wood grain and rope', Medieval:'timber, heraldry, banners and stone keeps', Japanese:'pagoda roofs, cherry blossoms and calligraphic brushwork', Tropical:'palm fronds, shells, bright flowers and bamboo', Classical:'marble columns, laurel wreaths and symmetry', Gothic:'pointed arches, gargoyles, rose windows and tall spires' };
const TY = { sculpture:'a SCULPTURE commission (a statue or carved figure standing on a base)', painting:'a PAINTING commission (show the scene it should depict, framed)', book:'a BOOK commission (a bound volume or an open book with an illuminated cover or page)', counterfeit:'a COUNTERFEIT commission (a forged copy of a precious relic or sealed document: show the original as a reference, with tracing lines or a magnifier)' };
const MEDIA = ['a real photograph of a reference object on a workbench','a crayon stick-figure doodle by a child-like client','a quick ballpoint pen sketch','a loose watercolour wash','a charcoal smudge drawing','a blueprint-style technical line drawing with measurement marks'];
const POS = ['Top-left','Top-right','Bottom-left','Bottom-right'];
const assign = c => [0,1,2,3].map(k=>MEDIA[(c*2+k*3+ (k>1?1:0)) % MEDIA.length]);
function prompt(p) { const a = assign(p.call);
  return `A single wide image showing exactly four separate client hints arranged in a clean 2x2 grid, each on its own landscape-shaped sheet with a thin dark border and white gutters between the sheets. Each sheet is in a DIFFERENT art medium, as specified. Use imagery only: no words, no letters, no numbers, no labels anywhere in the image.\n` +
  p.panels.map((x,k)=>`${POS[k]} panel, drawn as ${a[k]}: a client's hint for ${TY[x.type]}. Carry the element only through imagery of ${EL[x.element]}. Carry the style only through imagery of ${ST[x.style]}.`).join('\n') + `\nEach panel must make its object type clear.`; }
async function image(p) {
  const r = await fetch('https://api.openai.com/v1/images/generations',{method:'POST',headers:{Authorization:'Bearer '+KEY,'Content-Type':'application/json'},body:JSON.stringify({model:'gpt-image-2',prompt:prompt(p),size:'1024x768',quality:'low',n:1,output_format:'jpeg',output_compression:70})});
  const d = await r.json(); if (d.error) throw new Error(d.error.message.slice(0,150));
  return { b64:d.data[0].b64_json, tin:d.usage?.input_tokens??0, tout:d.usage?.output_tokens??0 };
}
const file = new URL('./raw/multi.json', import.meta.url).pathname;
const res = existsSync(file) ? JSON.parse(readFileSync(file,'utf8')) : [];
const todo = plan().slice(0,8).filter(p=>!res.find(r=>r.call===p.call));
let n=0; const w = async () => { while (n<todo.length) { const p=todo[n++]; try { const r=await image(p);
  writeFileSync(new URL(`./raw/multi/m-${p.call}.jpg`, import.meta.url).pathname, Buffer.from(r.b64,'base64')); res.push({call:p.call,panels:p.panels,media:assign(p.call),tin:r.tin,tout:r.tout}); writeFileSync(file,JSON.stringify(res,null,1)); console.log('ok',p.call,r.tout,r.tin);
} catch(e){ console.log('FAIL',p.call,e.message); } } };
await Promise.all([w(),w(),w()]); console.log('done',res.length);
