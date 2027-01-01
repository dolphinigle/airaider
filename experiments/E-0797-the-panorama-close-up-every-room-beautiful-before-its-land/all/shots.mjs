// node shots.mjs OUTDIR land-season:x,y,scale[:bare] ...   the page "All lands, close up" in Chrome: pictures and faults
import {createRequire} from 'module';import http from 'http';import fs from 'fs';
const {chromium}=createRequire('/mnt/work/airaider/2/v5/package.json')('playwright');const R='/mnt/work/airaider/airaider-data/panorama-near',[out,...J]=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
const T={html:'text/html',webp:'image/webp',json:'application/json',js:'text/javascript',bin:'application/octet-stream'};
const sv=http.createServer((q,r)=>{let p=R+decodeURI(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';try{const d=fs.readFileSync(p);r.writeHead(200,{'content-type':T[p.split('.').pop()]||'text/plain'});r.end(d)}catch{r.writeHead(404);r.end()}}).listen(5393,'127.0.0.1');
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=gl','--enable-gpu','--ignore-gpu-blocklist']});
try{const pg=await b.newPage({viewport:{width:1920,height:1080}});const er=[];pg.on('pageerror',x=>er.push(String(x)));pg.on('console',m=>m.type()==='error'&&er.push(m.text()));
await pg.goto('http://127.0.0.1:5393/');
for(const j of J){const [n,c,bare]=j.split(':');await pg.evaluate(async([n,c,bare])=>{PAN.bare(!!bare);await PAN.show(n);PAN.at(...c.split(',').map(Number))},[n,c,bare]);await pg.waitForTimeout(200);await pg.waitForFunction(()=>PAN.ready(),null,{timeout:40000});await pg.waitForTimeout(200);await pg.screenshot({path:`${out}/${n}_${c.replaceAll(',','_')}${bare?'_bare':''}.jpg`,type:'jpeg',quality:90})}
console.log('errors',er,'bad',await pg.evaluate(()=>PAN.bad()))}finally{await b.close();sv.close()}
