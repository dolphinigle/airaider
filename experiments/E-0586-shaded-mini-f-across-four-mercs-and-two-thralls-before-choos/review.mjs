// Show the actual game cuts at a single scale per character. The original PNGs stay intact.
import {chromium} from '../../v5/node_modules/playwright/index.mjs';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
const labels=['Idle A','Idle B','Leisure','Rest A','Rest B','Serious','Hurt','Victory','Work A','Work B','Walk A','Walk B','Wind-up','Attack'];
const dir='raw/boards';
fs.mkdirSync(dir,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH||'/usr/bin/google-chrome'});
const page=await browser.newPage();
const ids=fs.readdirSync('raw/cuts').filter(id=>fs.existsSync('raw/cuts/'+id+'/report.json')).sort();
const save=(file,data)=>fs.writeFileSync(dir+'/'+file+'.png',Buffer.from(data.split(',')[1],'base64'));
await page.evaluate(()=>{
 window.canvas=(w,h)=>{
   const c=document.createElement('canvas');c.width=w;c.height=h;
   const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';
   g.rectFill=(color,...r)=>{g.fillStyle=color;g.fillRect(...r)};
   g.label=(s,x,y,size,color)=>{g.font='bold '+size+'px Arial';g.textAlign='center';g.fillStyle=color;g.fillText(s,x,y)};
   return g;
 };
 window.units=[];
 window.draw=(g,unit,i,x,y,scale)=>{
   const {im,l,r}=unit.frames[i];
   g.drawImage(im,x-(l+r)*scale/2,y-501*scale,im.width*scale,im.height*scale);
 };
});
for(const id of ids){
 const root='raw/cuts/'+id+'/';
 const {checks:c}=JSON.parse(fs.readFileSync(root+'report.json'));
 const names=['idle','idle-b','leisure','rest','rest-b','serious','hurt','celebrate','work','work-b','walk','walk-b','windup','attack'];
 if(names.length!==14||Object.values(c.frames).some(f=>f.empty))throw Error('Missing pose in '+id);
 const urls=names.map(n=>'data:image/webp;base64,'+fs.readFileSync(root+'u-'+n+'.webp').toString('base64'));
 const data=await page.evaluate(async({urls,labels})=>{
   const frames=await Promise.all(urls.map(async src=>{
     const im=new Image();im.src=src;await im.decode();
     const g=canvas(im.width,im.height);g.drawImage(im,0,0);
     const d=g.getImageData(0,0,im.width,im.height).data;
     let l=im.width,r=0,t=im.height,b=0;
     for(let i=3;i<d.length;i+=4)if(d[i]>80){
       const x=(i>>2)%im.width,y=Math.floor((i>>2)/im.width);
       l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
     }
     if(l>=r||t>=b)throw Error('Blank cut');
     return {im,l,r,t,b};
   }));
   const scale=Math.min(.72,...frames.map(({l,r,t},i)=>Math.min((i===13?604:290)/(r-l),329/(501-t))));
   const unit={frames,scale}; units.push(unit);
   const g=canvas(1600,1200);
   for(let i=0;i<14;i++){
     const x=(i%5)*320,y=Math.floor(i/5)*400,w=i===13?640:320;
     g.rectFill('#252e39',x,y,w,400);
     g.rectFill(i%2?'#d5d9d6':'#e8e3d9',x+1,y+1,w-2,348);
     draw(g,unit,i,x+w/2,y+338,scale);
     g.label(labels[i],x+w/2,y+384,28,'#fff5e0');
   }
   return g.canvas.toDataURL();
 },{urls,labels});
 save('poses-'+id,data);
}
if(ids.length===6){
  const names=['Blidger','Pixie-caller','Axe smith','Dragonkin monk','Bell founder','Dressmaker']
  for(let j=0;j<14;j++){
    const data=await page.evaluate(({names,j})=>{
      const g=canvas(1080,624)
      for(let k=0;k<6;k++){
        const x=(k%3)*360,y=Math.floor(k/3)*312
        g.rectFill('#162331',x,y,360,312)
        g.rectFill(k%2?'#c5d0d3':'#e1e2d9',x+2,y+2,356,263)
        const unit=units[k]
        const scale=Math.min(...unit.frames.map(({l,r,t,b})=>Math.min(344/(r-l),242/(Math.max(501,b)-t))))
        draw(g,unit,j,x+180,y+255,scale)
        g.label(names[k],x+180,y+298,25,k>=4?'#a8e8cb':'#ffe0a6')
      }
      return g.canvas.toDataURL()
    },{names,j})
    save('motion'+j,data)
  }
  const beats=[[0,60],[1,55],[0,55],[10,26],[11,26],[10,26],[11,26],[5,40],[12,40],[13,50],[6,50],[7,50],[2,55],[3,50],[4,50],[8,55],[9,55]]
  fs.writeFileSync(dir+'/timings.txt',beats.map(([f,t])=>'file motion'+f+'.png\nduration '+t/100).join('\n')+'\nfile motion9.png\n')
  execFileSync('ffmpeg',['-loglevel','error','-y','-f','concat','-i','timings.txt','-filter_complex','split[a][b];[a]palettegen=stats_mode=single[p];[b][p]paletteuse=new=1:dither=bayer:bayer_scale=4','-fps_mode','vfr','-loop','0','motion.gif'],{cwd:dir})
}
await browser.close()
