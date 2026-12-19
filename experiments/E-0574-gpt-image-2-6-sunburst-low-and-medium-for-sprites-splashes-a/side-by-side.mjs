// Offline contact sheets. Keep the same column order, using only pictures already drawn.
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {chromium} from '../../v5/node_modules/playwright/index.mjs';
const raw=id=>'../'+fs.readdirSync('..').find(p=>p.startsWith('E-0'+id+'-'))+'/raw/';
const extra=process.argv.includes('--with-25-high');
const out=extra?raw(576)+'side/':'raw/side-high/';
fs.mkdirSync(out,{recursive:true});
const labels=['2.6 Low','2.6 Medium','2.6 High','2.5 Medium','Codex sub'];
const old=raw(573);
const units=['raw/unit-low','raw/unit-medium','raw/unit-high',old+'unit01',raw(567)+'01C'];
const events=['raw/pics/event09-low.png','raw/pics/event09-medium.png','raw/pics/event09-high.png',old+'pics/event09.png',raw(565)+'pics/09C.png'];
const sprites=['raw/boards/poses-01.png','raw/boards/poses-02.png','raw/boards/poses-05.png',old+'boards/poses-01.png',raw(570)+'boards/poses-01.png'];
if(extra){
 labels.splice(-1,0,'2.5 High');
 sprites.splice(-1,0,raw(576)+'boards/poses-01.png');
 units.splice(-1,0,raw(576)+'unit-C');
 events.splice(-1,0,raw(576)+'pics/event09C.png');
}
const data=p=>'data:image/'+p.split('.').at(-1)+';base64,'+fs.readFileSync(p,'base64');
const save=(name,s)=>fs.writeFileSync(out+name,Buffer.from(s.split(',')[1],'base64'));
const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH});
const page=await browser.newPage();
await page.evaluate(labels=>{
 window.columns=labels.length;
 window.loadAll=async urls=>Promise.all(urls.map(async src=>{const im=new Image();im.src=src;await im.decode();return im}));
 window.board=(w,h)=>{
  const c=document.createElement('canvas'),head=Math.round(w*.21);
  c.width=w*labels.length;c.height=h+head;
  const g=c.getContext('2d');g.imageSmoothingQuality='high';
  g.fillStyle='#202934';g.fillRect(0,0,c.width,c.height);
  g.font='bold '+Math.round(w*.108)+'px Arial';g.textAlign='center';
  labels.forEach((l,j)=>{
   g.fillStyle=['#b8e6f2','#b8e6f2','#a8ebce','#ffcf88','#fff7e5'][j];
   if(g.measureText(l).width>w*.94)throw Error('Label overflow');
   g.fillText(l,(j+.5)*w,head*.66);
  });
  g.translate(0,head);
  return g;
 };
},labels);
save('splash.jpg',await page.evaluate(async urls=>{
 const pics=await loadAll(urls),g=board(780,1020);
 pics.forEach((im,j)=>{
  const k=Math.min(768/im.width,1020/im.height);
  g.drawImage(im,780*(j+.5)-im.width*k/2,(1020-im.height*k)/2,im.width*k,im.height*k);
 });
 return g.canvas.toDataURL('image/jpeg',.96);
},units.map(d=>data(d+'/u-splash.webp'))));
const expressions=['face','face-happy','face-serious','face-shocked'];
save('faces.png',await page.evaluate(async urls=>{
 const pics=await loadAll(urls),g=board(262,1048);
 pics.forEach((im,i)=>{
  const x=(i%columns)*262+3,y=Math.floor(i/columns)*262;
  if(im.width!==256||im.height!==256)throw Error('Unexpected portrait dimensions');
  g.fillStyle='#8997a3';g.fillRect(x,y,256,256);g.drawImage(im,x,y);
 });
 return g.canvas.toDataURL();
},expressions.flatMap(n=>units.map(d=>data(d+'/u-'+n+'.webp')))));
save('event.jpg',await page.evaluate(async urls=>{
 const pics=await loadAll(urls),g=board(972,1612);
 pics.forEach((im,j)=>{
  const x=j*972+6;
  g.drawImage(im,x,0,960,640);
  const side=Math.min(im.width,im.height)*.60;
  g.drawImage(im,(im.width-side)/2,(im.height-side)/2,side,side,x,652,960,960);
 });
 return g.canvas.toDataURL('image/jpeg',.95);
},events.map(data)));
await page.evaluate(async urls=>{window.sheets=await loadAll(urls)},sprites.map(data));
const poses=['Idle A','Idle B','Leisure','Rest A','Rest B','Serious','Hurt','Victory','Work A','Work B','Walk A','Walk B','Wind-up','Attack'];
for(const [i,pose] of poses.entries()){
 save('frame-'+i+'.png',await page.evaluate(({i,pose})=>{
  const g=board(324,400);
  sheets.forEach((im,j)=>{
   if(im.width!==1600||im.height!==1200)throw Error('Unexpected pose grid');
   const dx=j*324+4,wide=i===13,h=wide?172:346;
   g.fillStyle='#e8e3d9';g.fillRect(dx,0,316,346);
   g.drawImage(im,(i%5)*320+2,Math.floor(i/5)*400+2,wide?636:316,346,dx,(346-h)/2,316,h);
  });
  g.fillStyle='#fff7e5';g.fillText(pose,g.canvas.width/2,386);
  return g.canvas.toDataURL();
 },{i,pose}));
}
await browser.close();
execFileSync('ffmpeg',['-loglevel','error','-y','-framerate','1','-i',out+'frame-%d.png','-filter_complex','split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer:bayer_scale=3','-loop','0',out+'poses.gif']);
