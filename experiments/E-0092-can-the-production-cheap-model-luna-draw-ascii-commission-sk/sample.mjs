// Follow-up sample (designer asked for Fire + Water, two themes): Luna writes only the client's voice and the result line.
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const call = (system, schema, user) => new Promise((ok, no) => {
  const dir = mkdtempSync(join(tmpdir(), 'e0092s-')), sp = join(dir,'s.json'), ip = join(dir,'i.txt');
  writeFileSync(sp, JSON.stringify(schema)); writeFileSync(ip, system);
  const env = { ...process.env }; delete env.OPENAI_API_KEY; delete env.CODEX_API_KEY; delete env.OPENAI_BASE_URL;
  const c = spawn('codex', ['exec','--ignore-user-config','--ignore-rules','--ephemeral','--skip-git-repo-check','--sandbox','read-only','--disable','shell_tool','--disable','multi_agent','--enable','skip_host_skill_discovery','-c','forced_login_method="chatgpt"','-c','model_provider="openai"','-c','web_search="disabled"','-c','model_reasoning_effort="low"','-c',`model_instructions_file=${JSON.stringify(ip)}`,'--model','gpt-6-luna','--output-schema',sp,'--json','-'], { cwd: dir, env, stdio:['pipe','pipe','pipe'] });
  let out=''; c.stdout.on('data', d => out += d);
  c.on('close', () => { rmSync(dir,{recursive:true,force:true}); try { let t=''; for (const l of out.split('\n').filter(x=>x.trim())) { const e=JSON.parse(l); if (e.type==='item.completed'&&e.item?.type==='agent_message') t=e.item.text; } ok(JSON.parse(t)); } catch(e) { no(e); } });
  c.stdin.end(user);
});
const NOTE_SYS = `You write the client's voice for a medieval-fantasy mercenary game. A client commissions a PAINTING and sends a rough sketch instead of saying what they want. The secret answer is two themes. Output JSON {"note": string}: one or two short sentences, at most 28 words, in the client's voice. Never use the theme words or direct synonyms (no fire, flame, burn, blaze, ember, water, river, sea, wave, lake, rain, flood, steam). Obey the difficulty: tier 1 gives concrete, easy imagery; tier 2 is oblique, about a place and a feeling; tier 3 is a short riddle.`;
const NOTE_SCHEMA = { type:'object', additionalProperties:false, required:['note'], properties:{ note:{type:'string'} } };
const RES_SYS = `You write a title and a client reaction for a painting in a medieval-fantasy mercenary game. Output JSON {"title": string, "reaction": string}. The title is at most 8 words. The reaction is the client's spoken line, at most 25 words, warm and specific. Use only the memories given.`;
const RES_SCHEMA = { type:'object', additionalProperties:false, required:['title','reaction'], properties:{ title:{type:'string'}, reaction:{type:'string'} } };
const out = { notes:{} };
for (const t of [1,2,3]) out.notes[t] = (await call(NOTE_SYS, NOTE_SCHEMA, `Secret themes: Fire, Water. Difficulty tier ${t}. Client: Dagny of Saltreeve, widow of a mill-owner.`)).note;
out.result = await call(RES_SYS, RES_SCHEMA, 'Painting made from two memories: "The Burning of Saltreeve Mill" (Fire, Ruin) and "The Flood at Saltreeve" (Water, Dread). Client: Dagny of Saltreeve. Result: Superb.');
console.log(JSON.stringify(out, null, 1));
