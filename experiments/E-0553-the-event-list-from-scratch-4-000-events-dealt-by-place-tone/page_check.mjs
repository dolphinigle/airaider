// Does a page overflow, are pictures broken: timeout 170 ../E-0674-*/heavy.sh node page_check.mjs raw/raids/page/index.html (from this folder)
import { createRequire } from 'module'; const { chromium } = createRequire('/mnt/work/airaider/4/v5/package.json')('playwright');
const b=await chromium.launch({executablePath:'/home/irvan/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell',timeout:120000});
for(const w of [1240,390]){const p=await b.newPage({viewport:{width:w,height:1000}});p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+process.cwd()+'/'+process.argv[2],{waitUntil:'commit',timeout:90000});await p.waitForTimeout(800);
console.log(w,'over',await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth),'sections',await p.evaluate(()=>document.querySelectorAll('section').length),'broken',await p.evaluate(()=>[...document.images].filter(i=>i.src&&i.complete&&!i.naturalWidth).length));
await p.close()}
await b.close();
