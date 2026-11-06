// E-0092: Luna (via Codex subscription login, same flags as v5/src/ai/codex.ts, D-0336) draws ASCII commission sketches.
// Usage: node lab.mjs   -> writes raw/sketches.json. No API key is read or used.
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export const VOCAB = ['Fire','Frost','Lightning','Holy','Dark','Earth','Nature','Water','Sky','Ruin','Grief','Glory'];
// 12 fixed answers (3 tags each), chosen so every tag appears 3 times, mixing families.
export const ANSWERS = [
  ['Fire','Nature','Earth'], ['Frost','Ruin','Grief'], ['Lightning','Sky','Glory'], ['Holy','Water','Nature'],
  ['Dark','Earth','Ruin'], ['Fire','Water','Glory'], ['Frost','Sky','Holy'], ['Lightning','Nature','Grief'],
  ['Dark','Fire','Sky'], ['Holy','Earth','Glory'], ['Water','Ruin','Dark'], ['Lightning','Frost','Grief'],
];
const TIERS = {
  1: 'PLAIN: draw each of the three themes as a clear, recognisable object or feature in the scene. A careful viewer should name all three.',
  2: 'SKETCH: draw the three themes, but as simple, partial or slightly ambiguous shapes. Never label anything. A careful viewer should be able to guess most of them.',
  3: 'VAGUE: do not draw objects for the themes. Use only abstract texture, rhythm and density, plus the note. The note is a short riddle that points at the themes without naming them. Hard but fair.',
};
const SYSTEM = `You draw ASCII sketches for a medieval-fantasy mercenary game. A client commissions a PAINTING and shows a rough sketch instead of saying what they want. The sketch hides a secret answer made of exactly three themes. The player must guess the themes from the sketch.
Rules: output JSON {"sketch": string, "note": string}. The sketch is plain ASCII only (printable characters 32-126, newlines), at most 14 lines and 44 columns. Never write any theme word, or a synonym, as text inside the sketch. The note is the client's voice, one or two short sentences, at most 25 words, and must not name any theme directly. Make the picture a single coherent scene when possible.`;
const SCHEMA = { type:'object', additionalProperties:false, required:['sketch','note'], properties:{ sketch:{type:'string'}, note:{type:'string'} } };

function callLuna(user) {
  return new Promise((ok, no) => {
    const dir = mkdtempSync(join(tmpdir(), 'e0092-'));
    const schema = join(dir, 'schema.json'), instr = join(dir, 'instructions.txt');
    writeFileSync(schema, JSON.stringify(SCHEMA)); writeFileSync(instr, SYSTEM);
    const env = { ...process.env }; delete env.OPENAI_API_KEY; delete env.CODEX_API_KEY; delete env.OPENAI_BASE_URL;
    const args = ['exec','--ignore-user-config','--ignore-rules','--ephemeral','--skip-git-repo-check','--sandbox','read-only',
      '--disable','shell_tool','--disable','multi_agent','--enable','skip_host_skill_discovery',
      '-c','forced_login_method="chatgpt"','-c','model_provider="openai"','-c','web_search="disabled"',
      '-c','model_reasoning_effort="low"','-c',`model_instructions_file=${JSON.stringify(instr)}`,
      '--model','gpt-6-luna','--output-schema',schema,'--json','-'];
    const t0 = Date.now();
    const child = spawn('codex', args, { cwd: dir, env, stdio:['pipe','pipe','pipe'] });
    let out='', err='';
    const timer = setTimeout(()=>child.kill('SIGTERM'), 180000);
    child.stdout.on('data', c => out += c); child.stderr.on('data', c => err = (err+c).slice(-1000));
    child.on('close', () => { clearTimeout(timer); rmSync(dir,{recursive:true,force:true});
      try {
        let text='', tin=0, tout=0, done=false;
        for (const l of out.split('\n').filter(x=>x.trim())) { const e=JSON.parse(l);
          if (e.type==='item.completed' && e.item?.type==='agent_message') text=e.item.text;
          if (e.type==='turn.completed') { done=true; tin=e.usage?.input_tokens??0; tout=e.usage?.output_tokens??0; } }
        if (!done) throw new Error('no completed turn');
        ok({ ...JSON.parse(text), tokensIn:tin, tokensOut:tout, ms:Date.now()-t0 });
      } catch (e) { no(new Error(String(e.message)+' | '+err.slice(-200))); } });
    child.stdin.end(user);
  });
}

if (process.argv[1].endsWith('lab.mjs')) {
  const file = new URL('./raw/sketches.json', import.meta.url).pathname;
  const results = existsSync(file) ? JSON.parse(readFileSync(file,'utf8')) : [];
  const jobs = [];
  ANSWERS.forEach((ans, ai) => [1,2,3].forEach(tier => { if (!results.find(r=>r.ai===ai&&r.tier===tier)) jobs.push({ai,tier,ans}); }));
  let next = 0;
  const worker = async () => { while (next < jobs.length) { const j = jobs[next++];
    const user = `Secret themes: ${j.ans.join(', ')}.\nDifficulty tier ${j.tier}. ${TIERS[j.tier]}\nDraw the sketch and write the note.`;
    try { const r = await callLuna(user); results.push({ ai:j.ai, tier:j.tier, ans:j.ans, ...r });
      writeFileSync(file, JSON.stringify(results,null,1)); console.log('ok', j.ai, j.tier, r.ms+'ms', r.tokensOut+'tok');
    } catch (e) { console.log('FAIL', j.ai, j.tier, e.message.slice(0,200)); } } };
  await Promise.all([worker(), worker()]);
  console.log('done', results.length);
}
