// Present the four original pictures at the same scale, just as in a card viewer.
// The magenta key and cyan grid are for display only. Source PNGs are unchanged.
import {chromium} from '../../v5/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER_PATH});
const page=await browser.newPage();
fs.mkdirSync('raw/boards',{recursive:true});
for(const id of process.argv.slice(2)){
 const paths=[...'ABCD'].map(l=>'raw/pics/'+id+l+'.png');
 if(!paths.every(p=>fs.existsSync(p))) continue;
 const images=paths.map(p=>'data:image/png;base64,'+fs.readFileSync(p).toString('base64'));
 const result=await page.evaluate(async ({images,id})=>{
  const canvas=(w,h)=>{
   let el=document.createElement('canvas');el.width=w;el.height=h;
   const g=el.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';return g;
  };
  const labels=['A   Current','B   Clean cel','C   Hand-inked cel','D   Selective ink'];
  const event=Number(id)>7, stats=[];
  let cards=[];
  for(const url of images){
   const im=new Image();im.src=url;await im.decode();
   const w=im.width,h=im.height;
   if(event){stats.push([w,h]);cards.push({splash:im});continue;}
   const g=canvas(w,h);g.drawImage(im,0,0);
   const pixels=g.getImageData(0,0,w,h), d=pixels.data;
   let cols=new Uint32Array(w),rows=new Uint32Array(h);
   for(let y=0;y<h;y++)for(let x=Math.floor(w*.6);x<w;x++){
    let i=(y*w+x)*4;
    if(d[i]<110&&d[i+1]>165&&d[i+2]>165){cols[x]++; if(x>w*.83)rows[y]++}
   }
   function rule(a,k,threshold){
    let idx=[];for(let i=Math.floor((k-.10)*a.length);i<Math.ceil((k+.10)*a.length);i++)if(a[i]>threshold)idx.push(i);
    if(idx.length===0)throw new Error('Missing cyan rule '+k+' at '+id+labels[cards.length]);
    return [idx[0]-1,idx.at(-1)+2];
   }
   let [left,right]=rule(cols,.75,h*.45);
   const cuts=[ [0,0], ...[.25,.5,.75].map(k=>rule(rows,k,w*.08)),[h,h] ];
   const splash=canvas(left,h);splash.drawImage(im,0,0);
   const faces=[];
   for(let j=0;j<4;j++){
    const y=cuts[j][1],height=cuts[j+1][0]-y;
    const face=canvas(w-right,height), data=g.getImageData(right,y,w-right,height), buf=data.data;
    for(let i=0;i<buf.length;i+=4){
     const [r,v,b]=[buf[i],buf[i+1],buf[i+2]],sat=Math.min(r,b)-v;
     if(sat>60&&r>120&&b>130){
      const a=Math.max(0,Math.min(1,(185-sat)/125));
      buf[i+3]=Math.round(a*255);
      buf[i]=Math.max(0,r-(1-a)*220);buf[i+2]=Math.max(0,b-(1-a)*220);
     }
    }
    face.putImageData(data,0,0);faces.push(face.canvas);
   }
   stats.push([w,h,left,right,...cuts.slice(1,4).map(([a])=>a)]);cards.push({splash:splash.canvas,faces});
  }
  const boards={};
  if(!event){window.neutral??={};window.neutral[id]=cards.map(c=>c.faces[0]);}
  for(const mode of id==='01'?['faces','quarry']:[id]){
   const faceOnly=mode==='faces',cols=faceOnly?4:2, gap=14,bar=68;
   const w=faceOnly?352:event?1368:mode==='quarry'?855:1100;
   const h=faceOnly?4*w+3*gap:event?912:mode==='quarry'?1140:w;
   const g=canvas(cols*(w+gap)+gap,(4/cols)*(h+bar+gap)+gap);
   g.fillStyle='#171b23';g.fillRect(0,0,g.canvas.width,g.canvas.height);
   function place(im,x,y,W,H){
    const s=Math.min(W/im.width,H/im.height),a=im.width*s,b=im.height*s;
    g.fillStyle='#353d49';g.fillRect(x,y,W,H);
    g.drawImage(im,x+(W-a)/2,y+(H-b)/2,a,b);
   }
   for(const [i,c] of cards.entries()){
    const x=gap+(i%cols)*(w+gap),y=gap+Math.floor(i/cols)*(h+bar+gap);
    g.fillStyle='#f8ebce';g.font='bold '+(faceOnly?33:38)+'px Lato';g.fillText(labels[i],x+8,y+45);
    if(!faceOnly)place(c.splash,x,y+bar,c.faces&&mode!=='quarry'?w*.75:w,h);
    if(c.faces&&mode!=='quarry'){
     const f=faceOnly?w:(h-3*6)/4;
     c.faces.forEach((im,j)=>place(im,x+w-f,y+bar+j*(f+(faceOnly?gap:6)),f,f));
    }
   }
   boards[mode]=g.canvas.toDataURL('image/jpeg',.96).split(',')[1];
  }
  return {stats,boards};
 },{images,id});
 console.log(id,JSON.stringify(result.stats));
 for(const [name,data] of Object.entries(result.boards))fs.writeFileSync('raw/boards/'+name+'.jpg',Buffer.from(data,'base64'));
}
// Four styles across, seven characters down, all at their default expression.
const roster=await page.evaluate(()=>{
 if(Object.keys(window.neutral??{}).length!==7)return;
 const board=document.createElement('canvas'),w=304,step=w+10;
 board.width=4*step+10;board.height=7*step+74;
 const g=board.getContext('2d');g.fillStyle='#171b23';g.fillRect(0,0,board.width,board.height);
 g.fillStyle='#f8ebce';g.font='bold 29px Lato';
 ['A   Current','B   Clean cel','C   Hand-inked cel','D   Selective ink'].forEach((s,i)=>g.fillText(s,16+i*step,43));
 Object.keys(window.neutral).sort().forEach((k,j)=>window.neutral[k].forEach((face,i)=>{
  const x=10+i*step,y=64+j*step,r=w/Math.max(face.width,face.height);
  g.fillStyle='#353d49';g.fillRect(x,y,w,w);
  g.drawImage(face,x+(w-face.width*r)/2,y+(w-face.height*r)/2,face.width*r,face.height*r);
 }));
 return board.toDataURL('image/jpeg',.96).split(',')[1];
});
if(roster)fs.writeFileSync('raw/boards/roster.jpg',Buffer.from(roster,'base64'));
await browser.close();
