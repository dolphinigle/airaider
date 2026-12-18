// Display native PNGs on the Page. Compare opaque interiors before fitting to the board.
import {chromium} from '../../v5/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const before='../E-0565-mercs-and-thralls-in-the-original-cel-style-with-full-settin';
const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH});
const page=await browser.newPage();
const data=[];
const threshold=Number(process.env.CUTOFF??250);
fs.mkdirSync('raw/boards',{recursive:true});
for(let i=1;i<=7;i++){
  const id='0'+i+'C';
  const paths=[before,'.'].map(d=>d+'/raw/pics/'+id+'.png');
  if(!paths.every(p=>fs.existsSync(p)))continue;
  const images=paths.map(p=>'data:image/png;base64,'+fs.readFileSync(p).toString('base64'));
  const result=await page.evaluate(async ({images,id,threshold})=>{
    function ctx(w,h){
      const c=document.createElement('canvas');c.width=w;c.height=h;
      const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';return g;
    }
    function measure(g){
      const {width:w,height:h}=g.canvas,d=g.getImageData(0,0,w,h).data;
      let solid=0,clear=0,nearClear=0,nearSolid=0,translucent=0,valid=0,total=0,total2=0;
      const y=new Float32Array(w*h),mask=new Uint8Array(w*h);
      for(let p=0;p<w*h;p++){
        let k=p*4,a=d[k+3];clear+=a===0;solid+=a===255;nearSolid+=a>=250;nearClear+=a<=5;translucent+=a<240;
        mask[p]=a>=threshold;y[p]=.299*d[k]+.587*d[k+1]+.114*d[k+2];
      }
      for(let j=2;j<h-2;j++)for(let x=2;x<w-2;x++){
        const p=j*w+x;
        let keep=true;
        for(let a=-2;a<=2&&keep;a++)for(let b=-2;b<=2;b++)if(!mask[p+a*w+b]){keep=false;break;}
        if(!keep)continue;
        const v=y[p-w]+y[p+w]+y[p-1]+y[p+1]-4*y[p];
        valid++;total+=v;total2+=v*v;
      }
      return {solid,clear,nearSolid,nearClear,translucent,pixels:w*h,lap:Math.round((total2/valid-(total/valid)**2)*100)/100};
    }
    const stats=[],frames=[];
    for(const [mode,url] of images.entries()){
      const im=new Image();im.src=url;await im.decode();const w=im.width,h=im.height;
      const g=ctx(w,h);g.drawImage(im,0,0);
      const d=g.getImageData(0,0,w,h).data,cols=new Uint32Array(w),rows=new Uint32Array(h);
      for(let y=0;y<h;y++)for(let x=Math.floor(w*.6);x<w;x++){
        const p=(y*w+x)*4;
        if(d[p]<120&&d[p+1]>165&&d[p+2]>165&&d[p+3]>80){cols[x]++;if(x>w*.83)rows[y]++;}
      }
      function rule(v,at,cut){
        let lo=-1,hi=-1;
        for(let k=Math.round((at-.08)*v.length);k<(at+.08)*v.length;k++)
          if(v[k]>cut){if(lo===-1)lo=k;hi=k;}
        if(lo<0)throw Error(id+' missing separator '+at);
        return [lo-1,hi+2];
      }
      const [left,right]=rule(cols,.75,h*.4);
      const cuts=[[0,0],...[.25,.5,.75].map(k=>rule(rows,k,w*.08)),[h,h]];
      const splash=ctx(left,h);splash.drawImage(im,0,0);
      const faces=[];
      for(let j=0;j<4;j++){
        const top=cuts[j][1],height=cuts[j+1][0]-top;
        const face=ctx(w-right,height),f=g.getImageData(right,top,w-right,height);
        if(!mode){ // same review key as E-0565, only for the magenta control
          const b=f.data;
          for(let p=0;p<b.length;p+=4){
            const sat=Math.min(b[p],b[p+2])-b[p+1];
            if(sat>60&&b[p]>120&&b[p+2]>130){
              const a=Math.max(0,Math.min(1,(185-sat)/125));
              b[p+3]=Math.round(a*255);
              b[p]=Math.max(0,b[p]-(1-a)*220);b[p+2]=Math.max(0,b[p+2]-(1-a)*220);
            }
          }
        }
        face.putImageData(f,0,0);faces.push(face);
      }
      stats.push({w,h,left,right,splash:measure(splash),faces:faces.map(measure)});
      frames.push({splash,faces});
    }
    const board=ctx(1364,812),scene=ctx(1920,1320);
    function label(g,text,x,y,width){
      g.fillStyle='#202830';g.fillRect(x,y,width,58);g.fillStyle='#ffedc9';g.font='bold 34px Lato';g.fillText(text,x+16,y+41);
    }
    function show(g,c,x,y,W,H){
      const r=Math.min(W/c.width,H/c.height);
      g.drawImage(c,x+(W-c.width*r)/2,y+(H-c.height*r)/2,c.width*r,c.height*r);
    }
    frames.forEach(({faces,splash},j)=>{
      const name=j?'Native transparency':'Magenta removed';
      label(board,name,0,j*410,1364);
      faces.forEach((f,k)=>show(board,f.canvas,k*344,65+j*410,332,332));
      label(scene,name,j*968,0,952);
      show(scene,splash.canvas,j*968,65,952,1254);
    });
    return {stats,board:board.canvas.toDataURL().split(',')[1],scene:id==='01C'?scene.canvas.toDataURL('image/jpeg',.96).split(',')[1]:null};
  },{id,images,threshold});
  const [key,native]=result.stats;
  console.log(id,native.w,native.splash,native.faces.map(f=>f.nearClear),...[key,native].map(q=>q.faces.map(f=>f.lap)));
  data.push({id,key,native});
  fs.writeFileSync('raw/boards/'+id+'.png',Buffer.from(result.board,'base64'));
  if(result.scene)fs.writeFileSync('raw/boards/scene.jpg',Buffer.from(result.scene,'base64'));
}
await browser.close();
if(data.length===7)fs.writeFileSync(threshold===250?'measures.json':'raw/sensitivity.json',JSON.stringify(data,null,2)+'\n');
