// The plans for the artist, 1672 x 941, look A: node plan.mjs -> raw/plan/NAME.png
import path from 'path';import{fileURLToPath}from'url';const H=path.dirname(fileURLToPath(import.meta.url)),{chromium}=await import('/home/irvan/airaider/1/v5/node_modules/playwright/index.mjs')
const b=await chromium.launch({executablePath:'/home/irvan/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell'}),p=await b.newPage({viewport:{width:1672,height:1080}})
for(const[n,h]of Object.entries({question:'A-fort-dismiss',load:'A-title-load',options:'A-fort-options',menu:'A-fort-menu'})){await p.goto('about:blank');await p.goto(`file://${H}/raw/page/index.html#${h}`);await p.waitForTimeout(300);await(await p.$('#g')).screenshot({path:`${H}/raw/plan/${n}.png`});console.log(n)}
await b.close()
