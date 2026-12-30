const steel=0x294256,cream=0xffedca,gold=0xffb02f,foam=0x6fffee,red=0xf04439
const sides=[-1,1]
const pulse=(t,dt,period)=>t+1e-8>=period&&Math.floor((t+1e-8)/period)>Math.floor((t-dt+1e-8)/period)

export function coastalFight({chapter,stage,final,box,moving}){
 const sign=stage%2?-1:1
 if(chapter===2){
  // Tide pools cut between rock shelves. The foam front reverses at each shore.
  const across=stage%3===1,axis=across?'z':'x',period=final?3:4.5
  for(const s of sides){
   for(const a of sides){
    const x=6.9*s,z=(a===sign?3.2:4.2)*a,h=1.1+((stage+2+s+a)%3)*.8
    box(x,h/2,z,1.9,h,2,0x375e62,true)
    box(x,h+.12,z,2.1,.24,2.1,0x7faca1,true)
    box(x,h+.31,z,.9,.16,1,0x729e51)
   }
   box(3*s,1.7,7*sign,.6,3.4,.6,steel,true)
   for(let i=0;i<4;i++)box(3*s,.6+i*.8,7*sign,.64,.3,.64,i%2?cream:red)
  }
  const strips=[0,1,2].map(i=>moving(0,.13+i*.08,0,across?15-i:.35,.14,across?.35:15-i,i===1?cream:foam))
  const origin=strips[0].position[axis]
  return {hint:'引低飛敵機撞潮線暈眩',tick({time,bots,effect}){
   const line=sign*(7-14*Math.abs(time/period%2-1))
   strips.forEach((m,i)=>{m.position[axis]=origin+line+(i-1)*.45})
   for(const b of bots)if(b.y<=4&&Math.abs(b[axis]-line)<.7)effect(b,'stun',.6)
  }}
 }
 if(chapter===3){
  // Opposing traffic runs back along the incoming road, four units off its centre.
  const [dx,dz]=[[0,1],[1,0],[0,-1],[-1,0],[0,1],[-1,0]][stage]
  const x=4*dz,z=-4*dx,w=dx?16:3,d=dz?16:3
  for(const s of sides){
   box(x+s*1.5*dz,.028,z-s*1.5*dx,dx?16:.16,.05,dz?16:.16,gold)
   const a=6.75*s,b=stage<2?3.5:-3.5,h=stage%3===1?2.6:1.8
   box(a,h/2,b,1.6,h,1.8,steel,true)
   for(let k=0;k<3;k++)box(a,h*(k+.5)/3,b,1.68,h/6,1.88,k%2?cream:red)
   box(a,h+.22,b,.8,.44,.8,gold)
  }
  const warning=moving(x,.08,z,w,.09,d,red)
  const flash=moving(x,.24,z,w,.12,d,cream)
  const bar=moving(x,.2,z,dx?.48:3,.21,dz?.48:3,gold)
  const ox=bar.position.x,oz=bar.position.z,period=final?3:4
  return {hint:'黃線車道閃紅後撞擊敵機',tick({time,dt,bots,effect}){
   const phase=time%period,travel=7-14*phase/period
   warning.visible=phase>=period-1
   flash.visible=time>=period&&phase<.22
   bar.position.x=ox+dx*travel;bar.position.z=oz+dz*travel
   if(pulse(time,dt,period))for(const b of bots)
    if(Math.abs(b.x-x)<w/2&&Math.abs(b.z-z)<d/2&&b.y<5)effect(b,'hit',24)
  }}
 }
 if(chapter===4){
  // Rose arbours take turns blooming. The lit cross marks the healing tiles.
  const rose=0xe75a87,leaf=0x387848,z=5.7+stage%3*.45
  for(const s of sides){
   for(const a of sides){
    box(3*a,2.2,s*z,1.2,4.4,1.2,cream,true)
    box(3*a,.5,s*z,1.6,1,1.6,0xaf6039,true)
    box(3*a,3.7,s*z,1.6,1.3,1.6,leaf)
    for(const i of [-1,0,1])box(3*a+i*.55,3.8,s*z+.8,.42,.5,.4,rose)
   }
   box(0,4.6,s*z,8,.6,1.5,leaf)
   box(0,.03,s*z,3.6,.05,3.6,0x8c474a)
   box(6.6*sign,1,s*3.8,1.25,2,2.6,leaf,true)
  }
  const bed=moving(0,.08,0,3.5,.06,3.5,rose)
  const stem=moving(0,.13,0,.6,.06,2.6,cream),arm=moving(0,.14,0,2.6,.06,.6,cream)
  const origin=bed.position.z
  return {hint:'站進亮起的花亭回血',tick({time,dt,p,effect}){
   const active=sign*z*(time%8<4?1:-1)
   bed.position.z=stem.position.z=arm.position.z=origin+active
   if(pulse(time+1,dt,2)&&Math.abs(p.x)<1.75&&Math.abs(p.z-active)<1.75&&p.y<1.5)effect(p,'heal',4)
  }}
 }
 if(chapter===5){
  const x=sign*(4+stage%3),ice=0x77edff
  for(const s of sides){
   const a=6.8*s
   box(a,1.5,3.5,1.4,3,2,steel,true)
   for(const y of [.5,2.4])box(a,y,3.5,1.5,.3,2.1,ice)
   box(a,4,-3,1.2,8,1.2,0x326786,true)
   for(const y of [1,4,7])box(a,y,-3,1.4,.45,1.4,steel)
   box(0,.025,s*2.2,16,.04,.17,ice)
  }
  box(x,.04,0,3.2,.08,3.2,0x164798)
  for(const a of sides)box(x+a*1.4,.09,0,.25,.08,3.2,ice)
  box(x,.09,0,2.1,.08,.3,ice)
  const mist=moving(0,.17,0,16,.15,4.4,ice)
  const lamp=moving(x,.14,0,2.3,.06,2.3,cream)
  return {hint:'踩藍閥冰封橫向水道',tick({time,dt,p,bots,effect}){
   const on=Math.abs(p.x-x)<1.6&&Math.abs(p.z)<1.6&&p.y<1.5
   lamp.visible=on
   mist.visible=on&&time%4>=2.5&&time%4<3.5
   if(on&&pulse(time+1,dt,4))for(const b of bots)
    if(Math.abs(b.z)<2.2&&Math.abs(b.x)<8&&b.y<5)effect(b,'freeze',1.6)
  }}
 }
 if(chapter===6){
  for(const s of sides)for(const a of sides){
   const x=8*s,z=6*a
   box(x,1.6,z,2,3.2,2,steel,true)
   box(x,3.4,z,2.3,.4,2.3,gold,true)
   box(x,5.6,z,.45,4,.45,cream,true)
   for(const y of [4,5,6])box(x,y,z,1,.4,1,0x347d83)
   box(x,7.7,z,.75,.6,.75,red)
   box(x,.03,z/2,.2,.05,6,gold)
  }
  for(const s of sides)box(8*s,.04,0,4,.08,4,steel)
  const pad=moving(0,.1,0,3.8,.1,3.8,gold)
  const arc=moving(0,.19,0,.5,.12,10,cream)
  const origin=pad.position.x
  return {hint:'踩亮金板充能並干擾蜂后召喚',tick({time,dt,p,bots,effect}){
   const active=time%10<5?8:-8
   pad.position.x=arc.position.x=origin+active
   if(pulse(time+.5,dt,1)&&Math.abs(p.x-active)<1.9&&Math.abs(p.z)<1.9&&p.y<1.5){
    effect(p,'charge',5)
    for(const b of bots)if(b.bot.id===13)effect(b,'jam',2)
   }
  }}
 }
}
