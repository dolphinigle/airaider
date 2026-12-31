// node look.mjs: every tab at 1240, 720 and 390: overflow, errors, pictures into raw/
import { createRequire } from 'module'; const { chromium } = createRequire('/mnt/work/airaider/4/v5/package.json')('playwright');
const b=await chromium.launch({executablePath:'/home/irvan/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell',timeout:240000});
for(const w of [1240,720,390]){const p=await b.newPage({viewport:{width:w,height:1000}});p.setDefaultTimeout(30000);p.on('pageerror',e=>console.log('ERR',e.message));
for(const h of ['how','chance','trial','titles','back','letters','homes','jobs','write']){await p.goto('file://'+process.cwd()+'/page/index.html#'+h);await p.waitForTimeout(300);
console.log(w,h,'over',await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),await p.evaluate(()=>[...document.querySelectorAll('section:not([hidden]) td,section:not([hidden]) button,section:not([hidden]) li,.let>*')].filter(e=>e.scrollWidth>e.clientWidth+2).slice(0,4).map(e=>e.textContent.slice(0,30)).join('|')),await p.evaluate(()=>[...document.querySelectorAll('section:not([hidden])')].map(e=>e.id+' '+e.offsetHeight).join()));
if(w!==720)await p.screenshot({path:`raw/look-${h}-${w}.png`,clip:{x:0,y:0,width:w,height:Math.min(1900,await p.evaluate(()=>document.documentElement.scrollHeight))},fullPage:true})}
if(w===1240){await p.goto('file://'+process.cwd()+'/page/index.html#jobs');await p.click('[data-s="Smithing"]');await p.click('[data-b="high"]');console.log('Smithing 15+',await p.evaluate(()=>document.querySelectorAll('#got li').length));await p.fill('#q','tavern');console.log('tavern',await p.evaluate(()=>document.querySelectorAll('#jl tbody tr').length))}await p.close()}
await b.close();
