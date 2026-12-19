import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {chromium} from '../../v5/node_modules/playwright/index.mjs';
const previous='../'+fs.readdirSync('..').find(s=>s.startsWith('E-0573-'))+'/';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const dir='raw/boards/';
const cases=['sheet01','splash01','event09'];
const variants=['Sunburst Low','Sunburst Medium','Flare Low','Flare Medium'];
const receipts=[];
function record(stem) {
  const r=read('raw/'+stem+'.json'),img='raw/pics/'+stem+'.png';
  assert.equal(r.output,createHash('sha256').update(fs.readFileSync(img)).digest('hex'));
  const u=r.usage;
  const dollars=(5*u.input_tokens_details.text_tokens+8*u.input_tokens_details.image_tokens+30*u.output_tokens)/1e6;
  assert.equal(r.usd,dollars);
  receipts.push(r);
  return {img,receipt:r};
}
const runs=variants.map((label,j)=>{
 const prefix=j>1?'flare-':'', q=j%2?'medium':'low';
 const pics=cases.map(name=>{
  const stem=prefix+name+'-'+q;
  const {img,receipt:r}=record(stem);
  return {img,price:'$'+(Math.round(r.usd*10000)/10000).toFixed(4)};
 });
 return {label,pics,poses:dir+'poses-0'+(j+1)+'.png',unit:'raw/unit-'+prefix+q};
});
// High was added later and is shown only on the Sunburst vs. Codex boards.
for(const name of cases){
 const {receipt:r}=record(name+'-high');
 const medium=receipts.find(x=>x.name===name && x.quality==='medium');
 assert.equal(r.quality,'high');
 for (const key of ['model','prompt','size','background','inputs','sources']) assert.deepEqual(r[key],medium[key]);
}
fs.writeFileSync('receipts.json',JSON.stringify(receipts,null,2)+'\n');
const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH});
const page=await browser.newPage();
const url=p=>'data:image/'+(p.endsWith('webp')?'webp':'png')+';base64,'+fs.readFileSync(p,'base64');
const save=(name,data)=>fs.writeFileSync(dir+name,Buffer.from(data.split(',')[1],'base64'));
await page.evaluate(()=>{
 window.loadImages=async urls=>Promise.all(urls.map(async src=>{const im=new Image();im.src=src;await im.decode();return im}));
 window.board=(w,h)=>{
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const g=c.getContext('2d');g.imageSmoothingQuality='high';
  g.rectFill=(color,...arg)=>{g.fillStyle=color;g.fillRect(...arg)};
  g.rectFill('#202934',0,0,w,h);
  g.label=(s,x,y,n,color='#fff7e5')=>{g.fillStyle=color;g.textAlign='center';g.font='bold '+n+'px Arial';g.fillText(s,x,y)};
  return g;
 };
});
for (let k=0;k<3;k++){
 const urls=runs.map(r=>url(k?r.pics[k].img:r.poses));
 const labels=runs.map(r=>r.label+'    '+r.pics[k].price);
 const data=await page.evaluate(async ({k,urls,labels})=>{
  const images=await loadImages(urls);
  if(!k)window.sheets=images;
  const [w,h]=[[1440,1080],[1024,1024],[1536,1024]][k];
  const g=board(w*2+10,(h+88)*2);
  images.forEach((im,j)=>{
   const x=j%2*(w+10),y=(j>>1)*(h+88);
   g.label(labels[j],x+w/2,y+59,Math.round(w*.044),j>=2?'#ffc977':'#b8e6f2');
   g.rectFill('#83929e',x,y+88,w,h);
   g.drawImage(im,x,y+88,w,h);
  });
  return g.canvas.toDataURL('image/jpeg',.95);
 },{k,urls,labels});
 save(cases[k]+'.jpg',data);
}
const faces=['face','face-happy','face-serious','face-shocked'];
const faceRows=[{label:'2.5 Medium',unit:previous+'raw/unit01'},...runs].map(r=>({label:r.label,urls:faces.map(n=>url(r.unit+'/u-'+n+'.webp'))}));
save('faces.png',await page.evaluate(async rows=>{
 const g=board(1380,1360);
 for(const [i,row] of rows.entries()){
  const y=272*i;
  g.label(row.label,166,y+145,33,i>2?'#ffc977':i?'#b8e6f2':'#fff7e5');
  (await loadImages(row.urls)).forEach((im,j)=>{
   const x=330+j*262;
   g.rectFill('#8b9aa4',x,y+8,256,256);
   g.drawImage(im,x,y+8);
  });
 }
 return g.canvas.toDataURL();
},faceRows));
const poses=['Idle A','Idle B','Leisure','Rest A','Rest B','Serious','Hurt','Victory','Work A','Work B','Walk A','Walk B','Wind-up','Attack'];
for (const [i,pose] of poses.entries()) {
 save('frame-'+i+'.png',await page.evaluate(({i,pose,variants})=>{
  const g=board(862,1090);
  g.label(pose,431,43,35);
  sheets.forEach((im,j)=>{
   const x=j%2*434,y=62+514*(j>>1),wide=i===13;
   g.label(variants[j],x+214,y+35,29,j>1?'#ffc977':'#b8e6f2');
   const h=wide?231:462;
   g.rectFill(i%2?'#d5d9d6':'#e8e3d9',x,y+45,428,462);
   g.drawImage(im,i%5*320+2,Math.floor(i/5)*400+2,wide?636:316,346,x,y+45+(462-h)/2,428,h);
  });
  return g.canvas.toDataURL();
 },{i,pose,variants}));
}
await browser.close();
execFileSync('ffmpeg',['-loglevel','error','-y','-framerate','1','-i',dir+'frame-%d.png','-filter_complex','scale=694:-2:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer:bayer_scale=3','-loop','0',dir+'poses.gif']);
