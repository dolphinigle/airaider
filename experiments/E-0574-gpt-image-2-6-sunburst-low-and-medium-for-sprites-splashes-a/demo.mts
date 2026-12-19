// Paid, single-shot E-0574. A started request is never submitted again.
import {readFileSync as read, writeFileSync as write, readdirSync, mkdirSync, existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {generateImage, editImage, IMAGE_MODEL} from '../../v5/src/ai/images.ts';
const src = (id:string) => '../'+readdirSync('..').find(s=>s.startsWith('E-'+id+'-'));
const base = src('0570');
const prompts = JSON.parse(read(base+'/prompts.json','utf8'));
const hash=(s:Buffer|string)=>createHash('sha256').update(s).digest('hex');
const key=process.env.OPENAI_API_KEY;
const high=process.argv.includes('--paid-high-three');
if(high && (process.argv.includes('--flare')||process.argv.includes('--paid-six'))) throw Error('High is Sunburst only');
if(!key || !(high||process.argv.includes('--paid-six')) || IMAGE_MODEL!=='gpt-image-2.5-sunburst') throw Error('Explicit paid run only');
execFileSync('sha256sum',['-c','sources.sha256'],{cwd:base});
mkdirSync('raw/pics',{recursive:true});
const flare=process.argv.includes('--flare');
const model=flare?'gpt-image-2.6-flare':'gpt-image-2.6-sunburst';
const prefix=flare?'flare-':'';
const previous=JSON.parse(read(src('0573')+'/receipts.json','utf8'));
// Keep the production game untouched. Override just the requested model on the wire.
const use26: typeof fetch=async (url,options)=>{
  const body=options!.body;
  if (body instanceof FormData) {
    body.set('model',model);
    return fetch(url,options);
  }
  return fetch(url,{...options,body:JSON.stringify({...JSON.parse(String(body)),model})});
};
async function run(name:string,quality:'low'|'medium'|'high') {
  const id=name.slice(-2), sprite=name.startsWith('sheet'), event=name.startsWith('event');
  const log='raw/'+prefix+name+'-'+quality+'.json';
  if(existsSync(log)) return;
  const prompt=sprite?prompts[Number(id)-1]:read(src(event?'0565':'0566')+'/prompts/'+id+'C.txt','utf8').trimEnd();
  const size=sprite?'1280x1008':event?'1536x1024':'1024x1024';
  const background=event||sprite?'opaque':'transparent';
  const refs=sprite?[read('../../v6/tools/merc-looks/t-inset-mag.png'),read(src('0567')+'/raw/'+id+'C/u-splash.webp')]:[];
  // The game's client expects PNG inputs. Decode the reference once without resizing.
  const images=sprite?[refs[0],execFileSync('ffmpeg',['-loglevel','error','-i','pipe:0','-c:v','png','-f','image2pipe','pipe:1'],{input:refs[1],maxBuffer:16000000})]:[];
  const request={name,model,quality,size,background,prompt:hash(prompt),sources:refs.map(hash),inputs:images.map(hash)};
  const prior=previous.find((p:any)=>p.name===name);
  for (const k of ['size','background','prompt','sources','inputs'] as const)
    if(JSON.stringify(prior[k])!==JSON.stringify(request[k])) throw Error('E-0573 input mismatch '+k);
  write(log,JSON.stringify(request),{flag:'wx'});
  console.log('request',name,quality);
  try {
    const {png,usage,usd}=sprite?await editImage(key!,prompt,images,size,use26,300000,'opaque',quality)
      :await generateImage(key!,prompt,use26,size,300000,quality,background);
    write('raw/pics/'+prefix+name+'-'+quality+'.png',png,{flag:'wx'});
    write(log,JSON.stringify({...request,output:hash(png),usage,usd},null,2)+'\n');
    console.log(name,quality,png.length,usd);
  } catch(e) {
    console.error(name,String(e).replaceAll(key!,'[redacted]').slice(0,180));
    process.exitCode=1;
  }
}
const jobs=['sheet01','splash01','event09'];
if(high) await Promise.all(jobs.map(name=>run(name,'high')));
else await Promise.all((['low','medium'] as const).map(async quality=>{
  for (const name of jobs) { if(process.exitCode) break; await run(name,quality); }
}));
