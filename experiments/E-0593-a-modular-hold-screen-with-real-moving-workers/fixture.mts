import {writeFileSync} from 'node:fs'
import {newGame} from '../../v5/src/engine/index'
import {applyBaseCommand,treeOf} from '../../v5/src/engine/base/index'
import {lifeOf} from '../../v5/src/web/hold/life'
import type {BaseCommand,GameEvent} from '../../v5/src/engine/types'
// Test state, never the designer's save.
const s=newGame({seed:7})
s.phase='plan';s.screen={name:'base'};s.events.active=[]
s.gold=9000;s.base.prestige.held=10000
for(const g of ['wood','stone','iron','clay','bricks','planks','glassware','meat','grain','tools','cloth','hides','furniture','water','leather','herbs','vegetables','linen','steel','bread'])s.stock[g]=200
function run(cmd:BaseCommand,required=true){
 const ev:GameEvent[]=[]
 applyBaseCommand(s,cmd,ev)
 const err=ev.find(e=>e.t==='error')
 if(required&&err)throw Error(JSON.stringify([cmd,err]))
 return !err
}
const h=s.base.hold
for(const [col,floor] of [[1,1],[2,1],[0,1],[1,-1],[2,-1],[3,-1]])run({t:'openSlot',col,floor})
function put(building:string,to:string){
 const from=Object.keys(h.slots).find(k=>h.slots[k]===building)!
 if(from!==to)run({t:'move',from,to})
}
put('Dormitory','2,1')
put('War Room','3,0')
put('Work Yard','1,0')
for(const [building,to] of [['Library','1,1'],['Farm','0,0'],['Mess Hall','2,0'],['Mine','1,-1']]){
 run({t:'build',building});put(building,to)
}
const room=treeOf('Dormitory').find(n=>n.kind==='room')!
run({t:'buy',building:'Dormitory',node:room.id})
const lower=Object.keys(h.slots).find(k=>h.slots[k]==='Dormitory'&&k!=='2,1')!
run({t:'move',from:lower,to:'2,0'})
put('Mess Hall','0,1')
for(const [building,to] of [['Pasture','4,0'],['Smithy','2,-1']]){
 if(run({t:'build',building},false))put(building,to)
}
run({t:'stair',floor:0,x:1.29});run({t:'stair',floor:-1,x:2.64})
const mercs=s.roster.mercs
for(const seed of [17,43])for(const m of newGame({seed}).roster.mercs){
 if(mercs.length===8)break
 mercs.push({...m,id:'m'+(mercs.length+1)})
}
s.gold=811;s.base.prestige.held=127
for(const g in s.stock)s.stock[g]=s.stock[g]>100?16+g.length*3:s.stock[g]
let used=new Set<string>()
for(const building of ['Farm','Work Yard','Mine','Smithy','Library','Pasture']){
 if(!s.base.buildings[building]) continue
 const m=mercs.find(m=>!used.has(m.id)&&run({t:'assign',building,job:0,unit:m.id},false))
 if(m)used.add(m.id)
}
const u=lifeOf(s).find(b=>b.room==='Farm')!
for(let w=18;w<=29;w++){
 s.week=w
 const idle=structuredClone(s)
 applyBaseCommand(idle,{t:'unassign',unit:u.id},[])
 if(lifeOf(idle).find(b=>b.id===u.id)?.room==='Mess Hall'&&lifeOf(s).some(b=>b.room==='Mess Hall'))break
}
console.log(h.slots,s.week,lifeOf(s).map(m=>m.id+' '+m.room))
writeFileSync('raw/state.json',JSON.stringify(s))
writeFileSync('raw/worker.txt',u.id)
