// Paid E-0575, one request per prompt and setting. Run in this folder.
import {readFileSync as read, writeFileSync as write, mkdirSync, existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {generateImage,IMAGE_MODEL} from '../../v5/src/ai/images.ts';
const key=process.env.OPENAI_API_KEY;
if(!key || !process.argv.includes('--paid-eight') || IMAGE_MODEL!=='gpt-image-2.5-sunburst') throw Error('Explicit paid run only');
const hash=(s:Buffer|string)=>createHash('sha256').update(s).digest('hex');
mkdirSync('raw/pics',{recursive:true});
async function run(name:string,setting:string) {
 const model=setting==='25medium'?IMAGE_MODEL:'gpt-image-2.6-sunburst';
 const quality=setting==='25medium'?'medium':setting;
 if(quality!=='low' && quality!=='medium' && quality!=='high')throw Error(setting);
 const send: typeof fetch=async(url,options)=>fetch(url,{...options,body:JSON.stringify({...JSON.parse(String(options!.body)),model})});
 const file=name+'-'+setting;
 const log='raw/'+file+'.json';
 if(existsSync(log))return;
 const prompt=read('prompts/'+name+'.txt','utf8').trimEnd();
 const event=name==='event09',size=event?'1536x1024':'1024x1024',background=event?'opaque':'transparent';
 const request={name,model,quality,size,background,prompt:hash(prompt)};
 write(log,JSON.stringify(request),{flag:'wx'});
 console.log('request',file);
 try {
  const {png,usage,usd}=await generateImage(key!,prompt,send,size,300000,quality,background);
  write('raw/pics/'+file+'.png',png,{flag:'wx'});
  write(log,JSON.stringify({...request,output:hash(png),usage,usd},null,2)+'\n');
  console.log(file,png.length,usd);
 } catch(e) {
  console.error(name,String(e).replaceAll(key!,'[redacted]').slice(0,140));process.exitCode=1;
 }
}
await Promise.all(['high','low','medium','25medium'].map(async setting=>{
 for(const name of ['splash01','event09']){if(process.exitCode)break;await run(name,setting);}
}));
