// E-0093: two arms (A direct, B concept-first) x three drawing styles, two hidden themes, medium difficulty, 64x26 canvas.
// Luna via Codex subscription login (same flags as v5/src/ai/codex.ts, D-0336). No API key.
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
export const VOCAB = ['Fire','Frost','Lightning','Holy','Dark','Earth','Nature','Water','Sky','Ruin','Grief','Glory'];
export const PAIRS = [['Fire','Water'],['Frost','Ruin'],['Lightning','Sky'],['Holy','Nature'],['Dark','Earth'],['Glory','Fire'],['Earth','Grief'],['Water','Sky'],['Frost','Holy'],['Ruin','Dark'],['Lightning','Nature'],['Glory','Grief']];
export const STYLES = {
  outline: 'EDGE DRAWING: line art only. Use contour characters such as / \\ | _ - . \' ( ) and ~. No filled areas, no shading; objects are clean outlines.',
  shaded: 'TONAL SHADING: no outlines. Model forms with a density ramp of characters from light to dark (space . : - = + * # % @), so light and shadow carry the shapes.',
  woodcut: 'WOODCUT SILHOUETTE: bold solid dark shapes made of # and @ against an empty light ground, high contrast, few sparse highlights. Shapes read by their silhouette.',
};
const CANVAS = 'The canvas is at most 64 columns by 26 lines, plain ASCII (characters 32-126 and newlines), and you should use most of it.';
const SYS_DRAW = `You draw ASCII art for a medieval-fantasy mercenary game. Output JSON {"sketch": string}. ${CANVAS} Never write words or letters as labels inside the picture.`;
const SYS_CONCEPT = `You are a painter's assistant for a medieval-fantasy mercenary game. Output JSON {"scene": string}: ONE concrete scene in one or two sentences (a place with a few distinct objects) whose objects suggest the two secret themes without naming them. Medium difficulty: one theme is shown literally and the other is suggested by association (for example a lighthouse on a beach suggests Fire and Water). Do not name the themes.`;
const S_DRAW = { type:'object', additionalProperties:false, required:['sketch'], properties:{ sketch:{type:'string'} } };
const S_CONCEPT = { type:'object', additionalProperties:false, required:['scene'], properties:{ scene:{type:'string'} } };
function call(system, schema, user) {
  return new Promise((ok, no) => {
    const dir = mkdtempSync(join(tmpdir(), 'e0093-')), sp = join(dir,'s.json'), ip = join(dir,'i.txt');
    writeFileSync(sp, JSON.stringify(schema)); writeFileSync(ip, system);
    const env = { ...process.env }; delete env.OPENAI_API_KEY; delete env.CODEX_API_KEY; delete env.OPENAI_BASE_URL;
    const c = spawn('codex', ['exec','--ignore-user-config','--ignore-rules','--ephemeral','--skip-git-repo-check','--sandbox','read-only','--disable','shell_tool','--disable','multi_agent','--enable','skip_host_skill_discovery','-c','forced_login_method="chatgpt"','-c','model_provider="openai"','-c','web_search="disabled"','-c','model_reasoning_effort="low"','-c',`model_instructions_file=${JSON.stringify(ip)}`,'--model','gpt-6-luna','--output-schema',sp,'--json','-'], { cwd: dir, env, stdio:['pipe','pipe','pipe'] });
    let out='', err=''; const timer = setTimeout(()=>c.kill('SIGTERM'),180000);
    c.stdout.on('data', d => out += d); c.stderr.on('data', d => err=(err+d).slice(-500));
    c.on('close', () => { clearTimeout(timer); rmSync(dir,{recursive:true,force:true});
      try { let t='', tin=0, tout=0, done=false; for (const l of out.split('\n').filter(x=>x.trim())) { const e=JSON.parse(l);
        if (e.type==='item.completed'&&e.item?.type==='agent_message') t=e.item.text;
        if (e.type==='turn.completed') { done=true; tin=e.usage?.input_tokens??0; tout=e.usage?.output_tokens??0; } }
        if (!done) throw new Error('no turn'); ok({ ...JSON.parse(t), tin, tout }); } catch (e) { no(new Error(e.message+' | '+err.slice(-150))); } });
    c.stdin.end(user);
  });
}
if (process.argv[1].endsWith('lab2.mjs')) {
  const file = new URL('./raw/sketches.json', import.meta.url).pathname;
  const results = existsSync(file) ? JSON.parse(readFileSync(file,'utf8')) : [];
  const jobs = [];
  PAIRS.forEach((pair,pi) => ['A','B'].forEach(arm => Object.keys(STYLES).forEach(style => { if (!results.find(r=>r.pi===pi&&r.arm===arm&&r.style===style)) jobs.push({pi,pair,arm,style}); })));
  let next = 0;
  const worker = async () => { while (next < jobs.length) { const j = jobs[next++]; try {
    let scene = null, tin = 0, tout = 0;
    const drawUser = (subject) => `${subject}\nDrawing style — ${STYLES[j.style]}`;
    let r;
    if (j.arm === 'A') r = await call(SYS_DRAW, S_DRAW, drawUser(`Draw a single scene that hides the two secret themes ${j.pair.join(' and ')} at medium difficulty: one shown plainly, the other only suggested.`));
    else { const c = await call(SYS_CONCEPT, S_CONCEPT, `Secret themes: ${j.pair.join(' and ')}.`); scene = c.scene; tin += c.tin; tout += c.tout;
      r = await call(SYS_DRAW, S_DRAW, drawUser(`Draw this scene: ${scene}`)); }
    results.push({ pi:j.pi, pair:j.pair, arm:j.arm, style:j.style, scene, sketch:r.sketch, tin:tin+r.tin, tout:tout+r.tout });
    writeFileSync(file, JSON.stringify(results,null,1)); console.log('ok', j.pi, j.arm, j.style);
  } catch (e) { console.log('FAIL', j.pi, j.arm, j.style, e.message.slice(0,150)); } } };
  await Promise.all([worker(), worker(), worker()]);
  console.log('done', results.length);
}
