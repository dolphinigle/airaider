import fs from 'node:fs';
import {chromium} from '../../v5/node_modules/playwright/index.mjs';
import {execFileSync} from 'node:child_process';
const sibling=n=>'../'+fs.readdirSync('..').find(p=>p.startsWith('E-'+n+'-'))+'/raw/';
const dir='raw/boards/';
const put=(name,s)=>fs.writeFileSync(dir+name+'.png',Buffer.from(s.split(',')[1],'base64'));
const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH});
const page=await browser.newPage();
await page.evaluate(()=>{
 window.boards=[];
 window.paint=(w,h)=>{
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const g=c.getContext('2d');g.imageSmoothingQuality='high';
  g.rectFill=(color,...arg)=>{g.fillStyle=color;g.fillRect(...arg)};
  g.rectFill('#202934',0,0,w,h);
  g.label=(s,x,y,n,color='#fff7e5')=>{g.fillStyle=color;g.textAlign='center';g.font='bold '+n+'px Arial';g.fillText(s,x,y)};
  return g;
 };
});
const ids=['01','05','07'];
for (const [name,original,paid,mode] of [
 ...ids.map(id=>['sheet'+id,sibling('0570')+'boards/poses-'+id+'.png',dir+'poses-'+id+'.png','sheet']),
 ...['01','07'].map(id=>['unit'+id,sibling('0566')+'pics/'+id+'C.png','raw/pics/splash'+id+'.png','unit']),
 ['event09',sibling('0565')+'pics/09C.png','raw/pics/event09.png','event']]){
 const urls=[original,paid].map(f=>'data:image/png;base64,'+fs.readFileSync(f,'base64'));
 const data=await page.evaluate(async ({urls,mode})=>{
  const pics=await Promise.all(urls.map(async src=>{const im=new Image();im.src=src;await im.decode();return im}));
  if(mode==='sheet')boards.push(pics);
  const pair=mode==='unit';
  const [w,h]=pair?[1024,1024]:mode==='sheet'?[1600,1200]:[1536,1024];
  const g=paint(pair?2*w+8:w,pair?h+72:2*(h+72));
  pics.forEach((pic,k)=>{
   const x=pair?k*(w+8):0,y=pair?0:k*(h+72);
   g.label(k?'OpenAI API   /   Medium':'Codex   /   Subscription',x+w/2,y+49,36,k?'#ffcf7d':'#d7ebff');
   g.rectFill('#8895a2',x,y+72,w,h);g.drawImage(pic,x,y+72,w,h);
  });
  return g.canvas.toDataURL();
 },{urls,mode});
 put(name,data);
}
const poses=['Idle A','Idle B','Leisure','Rest A','Rest B','Serious','Hurt','Victory','Work A','Work B','Walk A','Walk B','Wind-up','Attack'];
for(let i=0;i<14;i++){
 put('frame-'+i,await page.evaluate(({i,name})=>{
  const g=paint(1280,894);
  g.label(name,71,49,29,'#ffcf7d');
  const wide=i===13,sw=wide?636:316;
  boards.forEach((pair,j)=>{
   const dx=146+378*j;
   g.label(['Blidger','Dragonkin','Dressmaker'][j],dx+186,49,31);
   pair.forEach((im,k)=>{
    const y=72+k*411;
    if(!j)g.label(k?'API':'Codex',70,y+218,34,k?'#ffcf7d':'#d7ebff');
    const h=wide?202:406;
    g.rectFill(i%2?'#d5d9d6':'#e8e3d9',dx,y,373,405);
    g.drawImage(im,i%5*320+2,Math.floor(i/5)*400+2,sw,346,dx,y+(405-h)/2,373,h);
   });
  });
  return g.canvas.toDataURL();
 },{i,name:poses[i]}));
}
await browser.close();
execFileSync('ffmpeg',['-loglevel','error','-y','-framerate','1','-i',dir+'frame-%d.png','-filter_complex','scale=930:-2:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer:bayer_scale=3','-loop','0',dir+'poses.gif']);
