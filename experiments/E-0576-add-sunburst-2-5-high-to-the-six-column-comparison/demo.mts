import {readFileSync as read, writeFileSync as write, readdirSync, mkdirSync, existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {generateImage,editImage,IMAGE_MODEL} from '../../v5/src/ai/images.ts';
const src=(n:number)=>'../'+readdirSync('..').find(s=>s.startsWith('E-0'+n+'-'))+'/';
const key=process.env.OPENAI_API_KEY;
if(!key || !process.argv.includes('--paid-five') || IMAGE_MODEL!=='gpt-image-2.5-sunburst') throw Error('Explicit 2.5 High comparison only');
const hash=(s:Buffer|string)=>createHash('sha256').update(s).digest('hex');
mkdirSync('raw/pics',{recursive:true});
async function run(id:string){
 const name=id.slice(0,-1),b=id.endsWith('B'),sheet=name==='sheet01',event=name==='event09';
 const file='raw/'+id+'.json';
 if(existsSync(file))return;
 const prior=JSON.parse(read(src(b?575:573)+'receipts.json','utf8')).find((r:any)=>r.name===name&&r.model===IMAGE_MODEL&&r.quality==='medium');
 const prompt=sheet?JSON.parse(read(src(570)+'prompts.json','utf8'))[0]:read(b?src(575)+'prompts/'+name+'.txt':src(event?565:566)+'prompts/'+(event?'09C':'01C')+'.txt','utf8').trimEnd();
 const {size,background}=prior;
 const refs=sheet?[read('../../v6/tools/merc-looks/t-inset-mag.png'),execFileSync('ffmpeg',['-loglevel','error','-i',src(567)+'raw/01C/u-splash.webp','-c:v','png','-f','image2pipe','pipe:1'],{maxBuffer:16000000})]:[];
 if(hash(prompt)!==prior.prompt||JSON.stringify(refs.map(hash))!==JSON.stringify(prior.inputs??[]))throw Error('Input mismatch '+id);
 const req={id,model:IMAGE_MODEL,quality:'high',size,background,prompt:hash(prompt),inputs:refs.map(hash)};
 write(file,JSON.stringify(req),{flag:'wx'});
 console.log('request',id);
 try{
  const {png,usage,usd}=sheet?await editImage(key!,prompt,refs,size,fetch,300000,'opaque','high'):await generateImage(key!,prompt,fetch,size,300000,'high',background);
  write('raw/pics/'+id+'.png',png,{flag:'wx'});
  write(file,JSON.stringify({...req,output:hash(png),usage,usd},null,2)+'\n');
  console.log(id,usd);
 }catch(e){console.error(id,String(e).replaceAll(key!,'[redacted]').slice(0,160));process.exitCode=1;}
}
await Promise.all([['sheet01S'],['splash01B','splash01C'],['event09B','event09C']].map(async jobs=>{
 for(const job of jobs){if(process.exitCode)break;await run(job)}
}));
