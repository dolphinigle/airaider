// Same display frames as the individual E-0570 contact loops, with one row per treatment.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {chromium} from '../../v5/node_modules/playwright/index.mjs';
const paths = ['0570','0571','0572'].map(id=>'../'+fs.readdirSync('..').find(p=>p.startsWith('E-'+id+'-'))+'/');
const prompts=paths.map(p=>JSON.parse(fs.readFileSync(p+'prompts.json')));
for(let i=0;i<7;i++){
 const variants=prompts.map(p=>p[i].split('\n'));
 assert.equal(new Set(variants.map(lines=>lines[2])).size,3);
 assert.equal(new Set(variants.map(lines=>lines.toSpliced(2,1).join('\n'))).size,1);
}
assert.equal(new Set(paths.map(p=>fs.readFileSync(p+'sources.sha256','utf8'))).size,1);
const dir='raw/boards/';
const motions=['idle','rest','work','walk'];
if (!process.argv.includes('--all-only')) {
const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH});
const page=await browser.newPage();
for(let phase=0;phase<2;phase++){
 const urls=paths.map(p=>'data:image/png;base64,'+fs.readFileSync(p+dir+'loop-'+phase+'.png').toString('base64'));
 const result=await page.evaluate(async urls=>{
   const inputs=await Promise.all(urls.map(async src=>{const img=new Image();img.src=src;await img.decode();return img;}));
   const titles=[['Chunky','Mini'],['Flat','cel'],['Original','Mini']];
   return [0,1,2,3].map(row=>{
     const c=document.createElement('canvas');c.width=1420;c.height=570;
     const g=c.getContext('2d');
     inputs.forEach((im,i)=>{
       const y=i*190;
       g.fillStyle='#242c38';g.fillRect(0,y,144,190);
       g.fillStyle='#fff5e1';g.textAlign='center';g.font='bold 26px Arial';
       g.fillText(titles[i][0],72,y+89);g.fillText(titles[i][1],72,y+120);
       g.drawImage(im,124,row*190,1276,190,144,y,1276,190);
       if(i){g.fillStyle='#8f9191';g.fillRect(0,y,1420,1);}
     });
     return c.toDataURL().split(',')[1];
   });
 },urls);
 result.forEach((b64,j)=>fs.writeFileSync(dir+motions[j]+'-'+phase+'.png',Buffer.from(b64,'base64')));
}
await browser.close();
for (const motion of motions)execFileSync('ffmpeg',['-loglevel','error','-y','-framerate','2','-i',dir+motion+'-%d.png','-filter_complex','split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer:bayer_scale=3','-loop','0',dir+motion+'.gif']);

}
// All 14 poses in lockstep. Read each panel from its labelled sheet, preserving that sheet's scale.
const show=await chromium.launch({executablePath:process.env.BROWSER_PATH});
const view=await show.newPage();
const names=['Idle A','Idle B','Leisure','Rest A','Rest B','Serious','Hurt','Victory','Work A','Work B','Walk A','Walk B','Wind-up','Attack  ·  Half scale to fit the full reach'];
await view.evaluate(()=>{window.sheets=[];});
for (const path of paths) {
 const srcs=Array.from({length:7},(_,i)=>'data:image/png;base64,'+fs.readFileSync(path+dir+'poses-0'+(i+1)+'.png').toString('base64'));
 await view.evaluate(async a=>{sheets.push(await Promise.all(a.map(async src=>{let im=new Image();im.src=src;await im.decode();return im;})));},srcs);
}
for (const [i,name] of names.entries()){
 const frame=await view.evaluate(({i,name})=>{
  const c=document.createElement('canvas'); c.width=1684;c.height=774;
  const g=c.getContext('2d');g.imageSmoothingQuality='high';
  g.fillStyle='#232e3a';g.fillRect(0,0,c.width,c.height);
  const text=(s,x,y,n)=>{g.font='bold '+n+'px Arial';g.fillStyle='#fff4dd';g.textAlign='center';g.fillText(s,x,y)};
  text(name,c.width/2,41,34);
  const x=(i%5)*320,y=Math.floor(i/5)*400,w=i===13?640:320;
  for(const [s,row] of sheets.entries()){
   const top=60+s*238;
   text(['Chunky','Flat','Original'][s],72,top+110,26);text(s===1?'cel':'Mini',72,top+141,26);
   for(const [j,im] of row.entries()){
    let scale=Math.min(218/w,235/348);
    const h=348*scale;
    g.fillStyle=i%2?'#d5d9d6':'#e8e3d9';g.fillRect(144+j*220,top,218,235);
    g.drawImage(im,x+2,y+2,w-4,346,145+j*220,top-(i===13?59:0)+235-h,216,h);
   }
  }
  return c.toDataURL().split(',')[1];
 },{i,name});
 fs.writeFileSync(dir+'all-'+i+'.png',Buffer.from(frame,'base64'));
}
await show.close();
execFileSync('ffmpeg',['-loglevel','error','-y','-framerate','1','-i',dir+'all-%d.png','-filter_complex','scale=1350:-2:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer:bayer_scale=3','-loop','0',dir+'all.gif']);
