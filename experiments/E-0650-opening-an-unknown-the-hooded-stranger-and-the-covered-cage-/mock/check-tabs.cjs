const { chromium } = require('/home/irvan/airaider/1/v5/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/home/irvan/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell'});const e=[];
for(const w of [1600,400]){const p=await b.newPage({viewport:{width:w,height:900}});p.on('pageerror',x=>e.push(x.message));p.on('requestfailed',x=>e.push(x.url().slice(0,90)));await p.goto('file://'+process.argv[2],{timeout:20000});await p.waitForTimeout(500);
for(const t of ['pics','play']){await p.click(`[data-t=${t}]`);await p.waitForTimeout(200);console.log(w,t,await p.evaluate(()=>[document.documentElement.scrollWidth,document.getElementById('stage').getBoundingClientRect().width|0,[...document.images].filter(i=>i.offsetParent&&i.complete&&!i.naturalWidth).length]))}
await p.click('#stage .hit[data-i="5"]');await p.waitForSelector('.who.seen .body',{timeout:8000})}
console.log(e);await b.close()})()
