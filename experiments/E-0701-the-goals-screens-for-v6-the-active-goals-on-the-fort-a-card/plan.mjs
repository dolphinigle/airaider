// The plans for the artist, 1672 x 941: node plan.mjs [names] -> raw/plan/NAME.png
import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url'
const {chromium}=(await import('/home/irvan/airaider/1/v5/node_modules/playwright/index.mjs')),H=path.dirname(fileURLToPath(import.meta.url)),S={fort:['fort-old',2],card:['card-q6'],menu:['menu'],done:['done-q1']}
for(const f of['index.html','style.css','game.js','go.js'])fs.copyFileSync(`${H}/mock/play/${f}`,`${H}/raw/page/${f}`);fs.mkdirSync(H+'/raw/plan',{recursive:true})
const b=await chromium.launch({executablePath:'/home/irvan/.cache/ms-playwright/chromium_headless_shell-1217/chrome-headless-shell-linux64/chrome-headless-shell'}),p=await b.newPage({viewport:{width:1672,height:1080}})
for(const n of process.argv.length>2?process.argv.slice(2):Object.keys(S)){await p.goto('about:blank');await p.goto(`file://${H}/raw/page/index.html#${S[n][0]}`);await p.waitForTimeout(500);await p.addStyleTag({content:'#g *{animation:none!important}.cf{display:none}'});if(S[n][1])await p.hover(`.se:nth-child(${S[n][1]})`);const x=await(await p.$('#box')).boundingBox();await p.screenshot({path:`${H}/raw/plan/${n}.png`,clip:{x:x.x,y:x.y,width:1672,height:941}});console.log(n,JSON.stringify(x))}
await b.close()
