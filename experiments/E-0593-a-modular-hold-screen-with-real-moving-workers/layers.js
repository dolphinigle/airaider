// Injected into the isolated test page only. Actual v5 World ordering is rooms, posts, scenery, walkers.
window.installRoomArt=()=>{
 const root=document.querySelector('.hworld[data-testid=hold-world]')
 if(!root||root.querySelector('.demoFront'))return
 const rooms=[...root.querySelectorAll('.hroom[data-building]')]
 if(!rooms.length||!root.querySelector('.hmerc.post'))return
 const at=(c,f)=>rooms.find(r=>r.dataset.cell===c+','+f)?.dataset.building
 const tile={'Mess Hall':'messhall','War Room':'warroom','Farm':'farm'}
 for(const room of rooms){
  const name=room.dataset.building,[c,f]=room.dataset.cell.split(',').map(Number)
  let key=tile[name],lower=false
  if(name==='Dormitory'&&(at(c,f+1)===name||at(c,f-1)===name)){
    key='dormitory';lower=at(c,f+1)===name
  }
  if(!key)continue
  room.dataset.demo=key
  const img=room.querySelector('img')
  if(!img)throw Error('No room image')
  img.src='/mock-art/'+key+'.png'
  Object.assign(img.style,{width:'100%',height:key==='dormitory'?'200%':'100%',objectFit:'fill',transform:lower?'translateY(-50%)':'none'})
  if(!['Farm','Mess Hall'].includes(name))continue
  const fg=document.createElement('img')
  fg.className='demoFront'
  fg.src='/mock-art/'+(name==='Farm'?'crops':'bench')+'.png'
  const h=name==='Farm'?65:61,w=h*3
  Object.assign(fg.style,{pointerEvents:'none',left:(room.offsetLeft+240-w/2)+'px',top:(room.offsetTop+226-h)+'px',width:w+'px',height:h+'px',objectFit:'contain'})
  root.querySelectorAll('.hmerc.post')[root.querySelectorAll('.hmerc.post').length-1].after(fg)
 }
}
