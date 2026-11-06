// E-0094: same scenes (E-0093 arm B, outline and woodcut) rendered by Sol (ASCII, Codex subscription) and two OpenAI image models (API key, tiny spend).
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir, homedir } from 'node:os';
import { join } from 'node:path';
const E93 = JSON.parse(readFileSync(new URL('../E-0093-concept-first-ascii-sketches-does-luna-draw-better-when-it-f/raw/sketches.json', import.meta.url).pathname,'utf8'));
const STYLES = { outline:'EDGE DRAWING: line art only. Use contour characters such as / \\ | _ - . \' ( ) and ~. No filled areas, no shading; objects are clean outlines.', woodcut:'WOODCUT SILHOUETTE: bold solid dark shapes made of # and @ against an empty light ground, high contrast, few sparse highlights. Shapes read by their silhouette.' };
const IMG = { outline:'A rough hand-drawn ink and pencil line sketch with clean contours, monochrome on white paper, a client\'s quick sketch for a painter.', woodcut:'A bold black and white woodcut linocut style sketch with solid dark silhouettes and high contrast, monochrome, a client\'s quick sketch for a painter.' };
const SYS = 'You draw ASCII art for a medieval-fantasy mercenary game. Output JSON {"sketch": string}. The canvas is at most 64 columns by 26 lines, plain ASCII (characters 32-126 and newlines), and you should use most of it. Never write words or letters as labels inside the picture.';
const SCHEMA = { type:'object', additionalProperties:false, required:['sketch'], properties:{ sketch:{type:'string'} } };
function codex(model, user) { return new Promise((ok,no)=>{ const dir=mkdtempSync(join(tmpdir(),'e0094-')),sp=join(dir,'s.json'),ip=join(dir,'i.txt'); writeFileSync(sp,JSON.stringify(SCHEMA)); writeFileSync(ip,SYS);
  const env={...process.env}; delete env.OPENAI_API_KEY; delete env.CODEX_API_KEY; delete env.OPENAI_BASE_URL;
  const c=spawn('codex',['exec','--ignore-user-config','--ignore-rules','--ephemeral','--skip-git-repo-check','--sandbox','read-only','--disable','shell_tool','--disable','multi_agent','--enable','skip_host_skill_discovery','-c','forced_login_method="chatgpt"','-c','model_provider="openai"','-c','web_search="disabled"','-c','model_reasoning_effort="low"','-c',`model_instructions_file=${JSON.stringify(ip)}`,'--model',model,'--output-schema',sp,'--json','-'],{cwd:dir,env,stdio:['pipe','pipe','pipe']});
  let out='',err=''; const t=setTimeout(()=>c.kill('SIGTERM'),240000); const t0=Date.now();
  c.stdout.on('data',d=>out+=d); c.stderr.on('data',d=>err=(err+d).slice(-400));
  c.on('close',()=>{clearTimeout(t); rmSync(dir,{recursive:true,force:true}); try{ let tx='',tin=0,tout=0,done=false; for(const l of out.split('\n').filter(x=>x.trim())){const e=JSON.parse(l); if(e.type==='item.completed'&&e.item?.type==='agent_message')tx=e.item.text; if(e.type==='turn.completed'){done=true;tin=e.usage?.input_tokens??0;tout=e.usage?.output_tokens??0;}} if(!done)throw new Error('no turn'); ok({...JSON.parse(tx),tin,tout,ms:Date.now()-t0}); }catch(e){no(new Error(e.message+' | '+err.slice(-120)));}});
  c.stdin.end(user); }); }
const KEY = readFileSync(join(homedir(),'.airaider','openai.env'),'utf8').match(/OPENAI_API_KEY=(.+)/)[1].trim();
async function image(model, size, prompt) {
  const r = await fetch('https://api.openai.com/v1/images/generations',{method:'POST',headers:{Authorization:'Bearer '+KEY,'Content-Type':'application/json'},body:JSON.stringify({model,prompt,size,quality:'low',n:1,output_format:'jpeg',output_compression:50})});
  const d = await r.json(); if (d.error) throw new Error(d.error.message.slice(0,150));
  return { b64:d.data[0].b64_json, tin:d.usage?.input_tokens??0, tout:d.usage?.output_tokens??0 };
}
const jobs = [];
for (const style of ['outline','woodcut']) for (let pi=0;pi<12;pi++) { const s = E93.find(x=>x.pi===pi&&x.arm==='B'&&x.style===style); jobs.push({pi,style,pair:s.pair,scene:s.scene}); }
const file = new URL('./raw/results.json', import.meta.url).pathname;
const res = existsSync(file) ? JSON.parse(readFileSync(file,'utf8')) : [];
const todo = []; for (const j of jobs) for (const kind of ['sol','mini','img2']) if (!res.find(r=>r.pi===j.pi&&r.style===j.style&&r.kind===kind)) todo.push({...j,kind});
let n=0; const worker = async () => { while (n<todo.length) { const j=todo[n++]; try {
  let rec = { pi:j.pi, style:j.style, kind:j.kind, pair:j.pair, scene:j.scene };
  if (j.kind==='sol') { const r = await codex('gpt-6.1-sol', `Draw this scene: ${j.scene}\nDrawing style — ${STYLES[j.style]}`); Object.assign(rec,{sketch:r.sketch,tin:r.tin,tout:r.tout,ms:r.ms}); }
  else { const prompt = `${IMG[j.style]} Subject: ${j.scene} No text, no letters, no labels, no captions.`; const model = j.kind==='mini'?'gpt-image-1-mini':'gpt-image-2'; const size = j.kind==='mini'?'1024x1024':'1024x768';
    const r = await image(model,size,prompt); const f=`raw/images/${j.kind}-${j.style}-${j.pi}.jpg`; writeFileSync(new URL('./'+f, import.meta.url).pathname, Buffer.from(r.b64,'base64')); Object.assign(rec,{file:f,tin:r.tin,tout:r.tout}); }
  res.push(rec); writeFileSync(file, JSON.stringify(res,null,1)); console.log('ok',j.kind,j.style,j.pi);
} catch(e){ console.log('FAIL',j.kind,j.style,j.pi,e.message.slice(0,120)); } } };
await Promise.all([worker(),worker(),worker()]);
console.log('done',res.length);
