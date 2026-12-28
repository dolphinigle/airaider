import * as I from '/mnt/work/airaider/1/v5/src/engine/inventory/index';
import { itemStars, itemTierOf, itemValue } from '/mnt/work/airaider/1/v5/src/engine/loot/table';
import { skillXpNeed, minStar } from '/mnt/work/airaider/1/v5/src/engine/roster/index';
import { ALL_SKILLS, SPECIFIC_SKILLS, COMMON_SKILLS, BATTLE_SKILLS } from '/mnt/work/airaider/1/v5/src/engine/data';
const F:any[]=[['raise','specific'],['raise','volatile'],['raise','generic'],['raise','best'],['addSkill','craft'],['addSkill','martial'],['addSkill','volatile'],['skillXp','specific'],['skillXp','random'],['skillXp','generic'],['heal'],['attrTrade'],['rerollAttack'],['annul'],['reroll'],['exalt']];
const o:any={}; for(const [k,f] of F){ let st:any[]=[]; try{st=itemStars(k,f) as any}catch(e){} o[k+(f?':'+f:'')]=st.map((s:number)=>{const it:any={kind:k,form:f,star:s,skill:f==='specific'?'Cooking':undefined}; let t=null,g=null; try{t=itemTierOf(it)}catch(e){} try{g=itemValue(it)}catch(e){} return [s,t,g]}) }
console.log(JSON.stringify(o)); console.log(JSON.stringify(Array.from({length:22},(_,i)=>skillXpNeed(i+1)))); console.log(JSON.stringify({SPECIFIC_SKILLS,COMMON_SKILLS,BATTLE_SKILLS,min:Object.fromEntries(ALL_SKILLS.map((k:any)=>[k,minStar(k)]))}));
