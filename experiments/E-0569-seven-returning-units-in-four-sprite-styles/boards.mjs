// Contact sheets for review only. All keying, alignment and scaling happen in the viewer.
import fs from 'node:fs';
import {chromium} from '../../v5/node_modules/playwright/index.mjs';
const browser = await chromium.launch({executablePath:process.env.BROWSER_PATH});
const page = await browser.newPage();
const url = path=>'data:image/'+path.split('.').pop()+';base64,'+fs.readFileSync(path).toString('base64');
const pics=Object.keys(JSON.parse(fs.readFileSync('prompts.json'))).map(id=>[id,url('raw/pics/'+id+'.png')]);
const room=url('../../v5/public/img/hold/rooms/smithy-above-t3.webp');
fs.mkdirSync('raw/boards',{recursive:true});
page.on('console',m=>console.log(m.text()));
const boards=await page.evaluate(async({pics,room})=>{
 function canvas(w,h){
  const c=document.createElement('canvas'); c.width=w;c.height=h;
  const ctx=c.getContext('2d',{willReadFrequently:true});ctx.imageSmoothingQuality='high';return ctx;
 }
 async function img(src){const im=new Image();im.src=src;await im.decode();return im;}
 const names=['A    Flat cel','B    Tall ink','C    Chunky mini','D    Pixel art'];
 const sets=[],output={};
 for(const [id,src] of pics){
  const im=await img(src),w=im.width,h=im.height, g=canvas(w,h);
  g.drawImage(im,0,0);
  const pixels=g.getImageData(0,0,w,h),d=pixels.data;
  const seen=new Uint8Array(w*h),q=new Int32Array(w*h),parts=[];
  for(let i=0;i<d.length;i+=4){
    const sat=Math.min(d[i],d[i+2])-d[i+1];
    if(sat>136 || (sat>45 && Math.abs(d[i]-d[i+2])<42 && d[i+1]<65)){
     const a=Math.max(0,1-sat/220);
     d[i+3]=255*a;d[i]=Math.max(0,d[i]-sat);d[i+2]=Math.max(0,d[i+2]-sat);
    }
  }
  // A weapon or tail may reach beyond a nominal cell. Follow connected silhouettes.
  for(let k=0;k<w*h;k++){
   if(seen[k]||d[k*4+3]<92)continue;
   let l=w,r=0,t=h,b=0,n=1;q[0]=k;seen[k]=1;
   for(let i=0;i<n;i++){
    const j=q[i],x=j%w,y=j/w|0;
    l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
    for(let yy=Math.max(0,y-1);yy<=Math.min(h-1,y+1);yy++)
     for(let xx=Math.max(0,x-1);xx<=Math.min(w-1,x+1);xx++){
      let v=yy*w+xx;
      if(!seen[v]&&d[v*4+3]>=92){seen[v]=1;q[n++]=v;}
     }
   }
   if(n<150)continue;
   const ctx=canvas(r-l+1,b-t+1), frame=ctx.createImageData(r-l+1,b-t+1);
   for(let i=0;i<n;i++){
    const j=q[i],p=((Math.floor(j/w)-t)*(r-l+1)+j%w-l)*4;
    frame.data.set(d.subarray(j*4,j*4+4),p);
   }
   ctx.putImageData(frame,0,0);
   parts.push({l,t,r,b,n,im:ctx.canvas});
  }
  const N=id[1]==='1'?4:3;
  const bodies=parts.filter(p=>p.n>10000);
  console.log(id,w,h,JSON.stringify(parts.filter(p=>p.n>1400).map(p=>[p.l,p.t,p.r,p.b,p.n])));
  if(bodies.length!==N*2)throw Error('Check layout '+id);
  const a=id.charCodeAt(0)-65;
  sets[a]??=[[],[]];
  for(let y=0;y<2;y++){
    const row=bodies.filter(p=>Math.floor((p.t+p.b)/2/h*2)===y).sort((p,q)=>p.l-q.l);
    if(row.length!==N)throw Error(id+' row '+y);
    sets[a][y].push(...row.map(p=>p.im));
  }
 }
 const fill=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 function label(g,s,x,y,size=28){g.fillStyle='#fff3d9';g.textAlign='center';g.font='bold '+size+'px Arial';g.fillText(s,x,y);}
 function place(g,body,x,y,w,h){
   const scale=Math.min(h/body.height,w/body.width);
   const W=body.width*scale,H=body.height*scale;
   g.drawImage(body,x-W/2,y-H,W,H);
 }
 const save=(g,k)=>output[k]=g.canvas.toDataURL('image/png').split(',')[1];
 for(let i=0;i<7;i++){
   const g=canvas(1440,850);
   for(let s=0;s<4;s++){
     const x=s*360;
     fill(g,'#222830',x,0,360,64);label(g,names[s],x+180,42,27);
     for(let r=0;r<2;r++){
      fill(g,r?'#959da0':'#d9d3c4',x,64+r*393,360,393);
      place(g,sets[s][r][i],x+180,437+r*393,344,350);
     }
     if(s)fill(g,'#343a40',x,0,2,850);
   }
   save(g,'unit'+(i+1));
 }
 const back=await img(room);
 for(let r=0;r<2;r++){
   const g=canvas(1240,4*214);
   for(let s=0;s<4;s++){
    const y=s*214;fill(g,'#212734',0,y,1240,214);
    g.drawImage(back,0,back.height*.69,back.width,back.width*210/1240,0,y,1240,210);
    fill(g,'rgba(18,22,28,0.20)',0,y,1240,210);
    fill(g,'#202630',0,y,185,37);label(g,names[s],92,y+26,20);
    for(let i=0;i<7;i++)place(g,sets[s][r][i],92+i*176,y+198,172,151);
   }
   save(g,r?'action':'ready');
 }
 return output;
},{pics,room});
for(const [name,b64] of Object.entries(boards))fs.writeFileSync('raw/boards/'+name+'.png',Buffer.from(b64,'base64'));
await browser.close();
