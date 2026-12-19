// Render matching sample pairs from saved images only.
import fs from 'node:fs';
import {chromium} from '../../v5/node_modules/playwright/index.mjs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const raw=id=>'../'+fs.readdirSync('..').find(p=>p.startsWith('E-0'+id+'-'))+'/raw/';
const extra=process.argv.includes('--with-25-high');
const out=extra?raw(576)+'paired/':'raw/boards/';
fs.mkdirSync(out,{recursive:true});
const ids=['low','medium','high','25medium','codex'];
const labels=['2.6 Low','2.6 Medium','2.6 High','2.5 Medium','Codex sub'];
const hash=b=>createHash('sha256').update(b).digest('hex');
const receipts=[];
for(const id of ids.slice(0,-1)){
 for(const name of ['splash01','event09']){
  const stem=name+'-'+id;
  const r=JSON.parse(fs.readFileSync('raw/'+stem+'.json'));
  assert.equal(r.output,hash(fs.readFileSync('raw/pics/'+stem+'.png')));
  assert.equal(r.prompt,hash(fs.readFileSync('prompts/'+name+'.txt','utf8').trimEnd()));
  assert.equal(r.model,id==='25medium'?'gpt-image-2.5-sunburst':'gpt-image-2.6-sunburst');
  assert.equal(r.quality,id==='25medium'?'medium':id);
  const u=r.usage;
  assert.equal(r.usd,(5*u.input_tokens_details.text_tokens+8*u.input_tokens_details.image_tokens+30*u.output_tokens)/1e6);
  receipts.push(r);
 }
}
fs.writeFileSync('receipts.json',JSON.stringify(receipts,null,2)+'\n');
console.log('Estimated USD',receipts.reduce((s,r)=>s+r.usd,0));
const units=[ids.map(id=>'raw/unit-'+id),[...ids.slice(0,3).map(id=>raw(574)+'unit-'+id),raw(573)+'unit01',raw(567)+'01C']];
const events=[ids.slice(0,4).map(id=>'raw/pics/event09-'+id+'.png').concat(raw(565)+'pics/09B.png'),
  ids.slice(0,3).map(id=>raw(574)+'pics/event09-'+id+'.png').concat(raw(573)+'pics/event09.png',raw(565)+'pics/09C.png')];
if(extra){
 labels.splice(-1,0,'2.5 High');
 for (const [i,style] of ['B','C'].entries()){
  units[i].splice(-1,0,raw(576)+'unit-'+style);
  events[i].splice(-1,0,raw(576)+'pics/event09'+style+'.png');
 }
}
const data=p=>'data:image/'+p.split('.').at(-1)+';base64,'+fs.readFileSync(p,'base64');
const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH});
const page=await browser.newPage();
for(const name of ['event','detail','splash','faces','expressions']){
 const portraits=name==='faces'||name==='expressions';
 const source=name==='event'||name==='detail'?events:units.map(row=>row.map(d=>d+'/u-splash.webp'));
 const rows=portraits?(name==='faces'?['face','face-happy']:['face-serious','face-shocked']).flatMap(f=>units.map(row=>row.map(d=>d+'/u-'+f+'.webp'))):source;
 const result=await page.evaluate(async ({labels,rows,name,portraits})=>{
  const [w,h]=portraits?[256,256]:name==='splash'?[640,826]:name==='event'?[900,600]:[560,560];
  const gap=Math.round(w*.018),step=w+gap,head=Math.round(w*.185),band=Math.round(w*.13);
  const c=document.createElement('canvas');c.width=step*labels.length-gap;c.height=head+(band+h)*rows.length;
  const g=c.getContext('2d');g.imageSmoothingQuality='high';g.textAlign='center';
  g.fillStyle='#202934';g.fillRect(0,0,c.width,c.height);
  function label(s,x,y,size,color){
   g.fillStyle=color;g.font='bold '+size+'px Arial';
   if(g.measureText(s).width>w*.95)throw Error('Label overflow');
   g.fillText(s,x,y);
  }
  labels.forEach((l,i)=>label(l,i*step+w/2,.69*head,Math.round(w*.107),i===2?'#a8ebce':'#fff7e5'));
  for(const [i,row] of rows.entries()){
   const top=head+i*(band+h),y=top+band;
   g.fillStyle=i%2?'#503a30':'#244052';g.fillRect(0,top,c.width,band);
   label(i%2?'C   /   Hand-inked':'B   /   Clean cel',c.width/2,top+.74*band,Math.round(w*.094),i%2?'#ffdaae':'#c0ebff');
   for(const [j,src] of row.entries()){
    const im=new Image();im.src=src;await im.decode();
    const x=j*step;
    if(name==='detail'){
     const side=.6*Math.min(im.width,im.height);
     g.drawImage(im,(im.width-side)/2,(im.height-side)/2,side,side,x,y,w,h);
    }else{
     if(portraits){g.fillStyle='#8997a3';g.fillRect(x,y,w,h)}
     const k=Math.min(w/im.width,h/im.height);
     g.drawImage(im,x+(w-im.width*k)/2,y+(h-im.height*k)/2,im.width*k,im.height*k);
    }
   }
  }
  return c.toDataURL(portraits?'image/png':'image/jpeg',.95);
 },{labels,rows:rows.map(row=>row.map(data)),name,portraits});
 fs.writeFileSync(out+name+(portraits?'.png':'.jpg'),Buffer.from(result.split(',')[1],'base64'));
}
await browser.close();
