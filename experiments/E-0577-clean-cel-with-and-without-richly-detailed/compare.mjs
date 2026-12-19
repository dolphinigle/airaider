import fs from 'node:fs';
import {chromium} from '../../v5/node_modules/playwright/index.mjs';
import {execFileSync} from 'node:child_process';
const prev='../'+fs.readdirSync('..').find(s=>s.startsWith('E-0575-'))+'/raw/';
const d='raw/unit';
fs.mkdirSync(d,{recursive:true});
fs.copyFileSync('raw/splash01-without.png',d+'/splash.png');
execFileSync('python3',['-B','../../v5/server/unitart/cut.py',d,'180','--part','splash','--no-ai','--no-fx']);
const checks=JSON.parse(fs.readFileSync(d+'/report.json')).checks;
console.log(checks.splash.splash,checks.splash.face_lines_found,checks.flags);
const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH});
const page=await browser.newPage();
for (const [name,files] of [
 ['blidger',[prev+'pics/splash01-codex.png','raw/splash01-without.png']],
 ['event',['raw/event09-with.png','raw/event09-without.png']],
 ['faces',[prev+'unit-codex',d].flatMap(dir=>['face','face-happy','face-serious','face-shocked'].map(n=>dir+'/u-'+n+'.webp'))]
]){
 const urls=files.map(f=>'data:image/'+f.split('.').at(-1)+';base64,'+fs.readFileSync(f,'base64'));
 const result=await page.evaluate(async({name,urls})=>{
  const images=await Promise.all(urls.map(async src=>{const im=new Image();im.src=src;await im.decode();return im}));
  const c=document.createElement('canvas'),faces=name==='faces';
  const w=faces?518:name==='event'?1536:1254,h=faces?518:name==='event'?1024:w,head=Math.round(w*.107);
  c.width=w*2+10;c.height=h+head;
  const g=c.getContext('2d');g.imageSmoothingQuality='high';
  g.fillStyle='#202934';g.fillRect(0,0,c.width,c.height);
  g.textAlign='center';g.font='bold '+Math.round(w*.053)+'px Arial';
  for(let i=0;i<2;i++){
   const x=i*(w+10);
   g.fillStyle=i?'#a8ebce':'#fff7e5';
   g.fillText(i?'Without “richly detailed”':'With “richly detailed”',x+w/2,.68*head);
   g.fillStyle='#8997a3';g.fillRect(x,head,w,h);
   if(faces)for(let k=0;k<4;k++)g.drawImage(images[4*i+k],x+(k%2)*262,head+Math.floor(k/2)*262);
   else g.drawImage(images[i],x,head,w,h);
  }
  return c.toDataURL(faces?'image/png':'image/jpeg',.96);
 },{name,urls});
 fs.writeFileSync('raw/'+name+(name==='faces'?'.png':'.jpg'),Buffer.from(result.split(',')[1],'base64'));
}
await browser.close();
