// E-0095: one gpt-image-2 call draws FOUR client hint sketches (2x2): sculpture, painting, book, counterfeit.
// Each panel hides a relic Element (6) and Style (11) from D-0299. 66 combos + 2 repeats = 68 panels = 17 calls.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
const KEY = readFileSync(join(homedir(),'.airaider','openai.env'),'utf8').match(/OPENAI_API_KEY=(.+)/)[1].trim();
export const ELEMENTS = ['Fire','Ice','Thunder','Holy','Dark','Physical'];
export const STYLES = ['Elven','Tribal','Arabesque','Ancient','Martial','Rustic','Medieval','Japanese','Tropical','Classical','Gothic'];
export const TYPES = ['sculpture','painting','book','counterfeit'];
const EL = { Fire:'flames, embers and a warm glow', Ice:'frost crystals, icicles and snowflakes', Thunder:'lightning bolts, storm clouds and sparks', Holy:'a halo, rays of light and feathered wings', Dark:'shadows, a crescent moon, ravens and curling smoke', Physical:'nothing magical at all: plain, solid, mundane, with no effects' };
const ST = { Elven:'graceful curving wooden forms, leaves and vines', Tribal:'bone, hide, feathers and bold painted patterns', Arabesque:'domes, horseshoe arches and interlaced geometric patterns', Ancient:'weathered carved stone, glyphs and ruins', Martial:'heavy plain steel, rivets, spikes and shields', Rustic:'rough hand-hewn simple craftsmanship, wood grain and rope', Medieval:'timber, heraldry, banners and stone keeps', Japanese:'pagoda roofs, cherry blossoms and calligraphic brushwork', Tropical:'palm fronds, shells, bright flowers and bamboo', Classical:'marble columns, laurel wreaths and symmetry', Gothic:'pointed arches, gargoyles, rose windows and tall spires' };
const TY = { sculpture:'a SCULPTURE commission (a statue or carved figure standing on a base; a stick-figure doodle of it is fine)', painting:'a PAINTING commission (a framed picture: draw a rough thumbnail of the scene inside a frame)', book:'a BOOK commission (a bound volume or an open book with an illuminated cover or page)', counterfeit:'a COUNTERFEIT commission (a forged copy of a precious relic or sealed document: show the original pinned up as a reference, with tracing lines or a magnifier)' };
function combos() {
  const all = []; for (const e of ELEMENTS) for (const s of STYLES) all.push([e,s]);
  let seed = 321; const rnd = () => (seed = (seed*1103515245+12345) & 0x7fffffff)/0x7fffffff;
  all.sort(()=>rnd()-0.5); all.push(all[0], all[1]); return all;
}
export function plan() { const c = combos(); return Array.from({length:17},(_,i)=>({ call:i, panels: TYPES.map((t,k)=>({ type:t, element:c[i*4+k][0], style:c[i*4+k][1] })) })); }
function prompt(p) {
  const spec = p.panels.map((x,k)=>`${['Top-left','Top-right','Bottom-left','Bottom-right'][k]} panel: a client's hint for ${TY[x.type]}. Carry the element only through imagery of ${EL[x.element]}. Carry the style only through imagery of ${ST[x.style]}.`).join('\n');
  return `A single image showing exactly four separate hand-drawn client sketches arranged in a clean 2x2 grid, each on its own square sheet with a thin dark border and white gutters between the sheets. Each sketch is a client's rough hint for a commission, drawn on parchment with ink and a little colour pencil; it can be a stick-figure doodle, a rough thumbnail or a pinned reference drawing. Use imagery only: no words, no letters, no numbers, no labels anywhere in the image.\n${spec}\nEach panel must make its object type clear, and must differ clearly from the other three.`;
}
function promptOne(x) {
  return `A single hand-drawn client sketch on parchment, drawn with ink and a little colour pencil: the client's rough hint for ${TY[x.type]}. It can be a stick-figure doodle, a rough thumbnail or a pinned reference drawing. Carry the element only through imagery of ${EL[x.element]}. Carry the style only through imagery of ${ST[x.style]}. Use imagery only: no words, no letters, no numbers, no labels anywhere. The object type must be clear.`;
}
async function imageOne(x) {
  const r = await fetch('https://api.openai.com/v1/images/generations',{method:'POST',headers:{Authorization:'Bearer '+KEY,'Content-Type':'application/json'},body:JSON.stringify({model:'gpt-image-2',prompt:promptOne(x),size:'1024x768',quality:'low',n:1,output_format:'jpeg',output_compression:70})});
  const d = await r.json(); if (d.error) throw new Error(d.error.message.slice(0,150));
  return { b64:d.data[0].b64_json, tin:d.usage?.input_tokens??0, tout:d.usage?.output_tokens??0 };
}
async function image(p) {
  const r = await fetch('https://api.openai.com/v1/images/generations',{method:'POST',headers:{Authorization:'Bearer '+KEY,'Content-Type':'application/json'},body:JSON.stringify({model:'gpt-image-2',prompt:prompt(p),size:'1024x1024',quality:'low',n:1,output_format:'jpeg',output_compression:70})});
  const d = await r.json(); if (d.error) throw new Error(d.error.message.slice(0,150));
  return { b64:d.data[0].b64_json, tin:d.usage?.input_tokens??0, tout:d.usage?.output_tokens??0 };
}
if (process.argv[1]?.endsWith('lab4.mjs')) {
  const file = new URL('./raw/sheets.json', import.meta.url).pathname;
  const res = existsSync(file) ? JSON.parse(readFileSync(file,'utf8')) : [];
  const todo = plan().filter(p=>!res.find(r=>r.call===p.call));
  let n = 0; const worker = async () => { while (n<todo.length) { const p=todo[n++]; try {
    const r = await image(p); writeFileSync(new URL(`./raw/sheets/sheet-${p.call}.jpg`, import.meta.url).pathname, Buffer.from(r.b64,'base64'));
    res.push({ call:p.call, panels:p.panels, tin:r.tin, tout:r.tout }); writeFileSync(file, JSON.stringify(res,null,1)); console.log('ok',p.call,r.tout);
  } catch(e){ console.log('FAIL',p.call,e.message); } } };
  await Promise.all([worker(),worker(),worker()]); console.log('done',res.length);
  // single-panel arm: the same combos for the first 8 sheets, one call per panel (1024x768, the cheapest size)
  const f2 = new URL('./raw/singles.json', import.meta.url).pathname;
  const sres = existsSync(f2) ? JSON.parse(readFileSync(f2,'utf8')) : [];
  const jobs = []; for (const p of plan().slice(0,8)) p.panels.forEach((x,k)=>{ if(!sres.find(r=>r.call===p.call&&r.k===k)) jobs.push({call:p.call,k,x}); });
  let m = 0; const w2 = async () => { while (m<jobs.length) { const j=jobs[m++]; try { const r = await imageOne(j.x);
    writeFileSync(new URL(`./raw/singles/single-${j.call}-${j.k}.jpg`, import.meta.url).pathname, Buffer.from(r.b64,'base64'));
    sres.push({ call:j.call, k:j.k, ...j.x, tin:r.tin, tout:r.tout }); writeFileSync(f2, JSON.stringify(sres,null,1)); console.log('ok single',j.call,j.k,r.tout);
  } catch(e){ console.log('FAIL single',j.call,j.k,e.message); } } };
  await Promise.all([w2(),w2(),w2()]); console.log('done singles',sres.length);
}
