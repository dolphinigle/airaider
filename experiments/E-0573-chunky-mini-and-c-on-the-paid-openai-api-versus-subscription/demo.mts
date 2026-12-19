// Paid, single-shot E-0573. A started request is never submitted again.
import {readFileSync as read, writeFileSync as write, readdirSync, mkdirSync, existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {generateImage, editImage, IMAGE_MODEL} from '../../v5/src/ai/images.ts';
const src = (id:string) => '../'+readdirSync('..').find(s=>s.startsWith('E-'+id+'-'));
const base = src('0570');
const prompts = JSON.parse(read(base+'/prompts.json','utf8'));
const hash=(s:Buffer|string)=>createHash('sha256').update(s).digest('hex');
const key=process.env.OPENAI_API_KEY;
if(!key || !process.argv.includes('--paid-six') || IMAGE_MODEL!=='gpt-image-2.5-sunburst') throw Error('Explicit paid run only');
execFileSync('sha256sum',['-c','sources.sha256'],{cwd:base});
mkdirSync('raw/pics',{recursive:true});
async function run(name:string) {
  const id=name.slice(-2), sprite=name.startsWith('sheet'), event=name.startsWith('event');
  const log='raw/'+name+'.json';
  if(existsSync(log)) return;
  const prompt=sprite?prompts[Number(id)-1]:read(src(event?'0565':'0566')+'/prompts/'+id+'C.txt','utf8').trimEnd();
  const size=sprite?'1280x1008':event?'1536x1024':'1024x1024';
  const background=event||sprite?'opaque':'transparent';
  const refs=sprite?[read('../../v6/tools/merc-looks/t-inset-mag.png'),read(src('0567')+'/raw/'+id+'C/u-splash.webp')]:[];
  // The game's client expects PNG inputs. Decode the reference once without resizing.
  const images=sprite?[refs[0],execFileSync('ffmpeg',['-loglevel','error','-i','pipe:0','-c:v','png','-f','image2pipe','pipe:1'],{input:refs[1],maxBuffer:16000000})]:[];
  const request={name,model:IMAGE_MODEL,quality:'medium',size,background,prompt:hash(prompt),sources:refs.map(hash),inputs:images.map(hash)};
  write(log,JSON.stringify(request),{flag:'wx'});
  console.log('request',name);
  try {
    const {png,usage,usd}=sprite?await editImage(key!,prompt,images,size,fetch,300000,'opaque','medium')
      :await generateImage(key!,prompt,fetch,size,300000,'medium',background);
    write('raw/pics/'+name+'.png',png,{flag:'wx'});
    write(log,JSON.stringify({...request,output:hash(png),usage,usd},null,2)+'\n');
    console.log(name,png.length,usd);
  } catch(e) {
    console.error(name,String(e).replaceAll(key!,'[redacted]').slice(0,180));
    process.exitCode=1;
  }
}
await Promise.all([['sheet01','sheet05','sheet07'],['splash01','splash07','event09']].map(async list=>{
  for (const name of list) { if(process.exitCode) break; await run(name); }
}));
