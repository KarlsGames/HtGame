export function fortFight({chapter,stage,final,boss,bypass,box,moving}){
 const steel=0x344556,stone=0xb6b6ac,amber=0xffbe26,cyan=0x39e9fa,mint=0x50ffad,red=0xff4738
 const sides=[-1,1],side=stage%2?-1:1
 const near=(a,x,z,r)=>Math.hypot(a.x-x,a.z-z)<=r
 const stands=(p,x,z)=>p.y<1.6&&near(p,x,z,1.5)
 const flash=(time,dt,period)=>time>=period-1e-7&&(time+1e-7)%period<dt
 function pad(x,z,color){
  box(x,.024,z,2.8,.045,2.8,steel)
  for(const s of sides){
   box(x+s*1.25,.06,z,.24,.04,2.7,color)
   box(x,.06,z+s*1.25,2.7,.04,.24,color)
  }
 }
 if(chapter===13){
  const z=stage%3===1?4.8:3.2,x=side*4
  const period=final?3:4
  for(const s of sides){
   const h=s===side?3.4:1.4+stage%3*.4
   box(s*6.8,h/2,z,1.2,h,2.3,steel,true)
   for(let j=0;j<4;j++)box(s*6.8,h*(j+.5)/4,z,1.25,.12,2.4,s===side?cyan:stone)
   for(let j=0;j<=stage%3;j++)box(s*6.85,.4+j*.8,-3,.9,.8,1.3,j%2?amber:steel,true)
  }
  pad(x,z,cyan)
  const gusts=[0,1,2].map(k=>moving(side*7.7,1+k*.6,z+.3*k,.85,.09,.16,cyan))
  const burst=moving(x,.1,z,2.4,.1,2.4,cyan)
  return {hint:'躲風牆背面震暈近敵',tick({time,dt,p,bots,effect}){
   const ready=stands(p,x,z)
   burst.visible=ready
   gusts.forEach((m,k)=>{m.visible=(time*1.6+k/3)%1<.65})
   if(ready&&flash(time,dt,period))for(const b of bots)if(near(b,x,z,8))effect(b,'stun',1.25)
  }}
 }
 if(chapter===14){
  const z=stage%3===1?4.7:3.1,period=final?3:4
  const panels=sides.map(s=>{
   const x=s*6.65
   pad(s*4,z,amber)
   box(x,.24,z,1.4,.48,2.2,steel,true)
   for(const offset of [-.95,.95])box(x,1.35,z+offset,.7,2.7,.3,stone,true)
   for(let i=0;i<4;i++)box(x,.51,z+i*.45-.675,1.36,.06,.24,amber)
   const shield=moving(x,1.6,z,1,2.4,1.6,steel,true)
   const light=moving(s*4,.1,z,2.4,.09,2.4,amber)
   return {s,shield,light,base:shield.position.y}
  })
  return {hint:'靠亮起的防爆板充能',tick({time,dt,p,effect}){
   for(const {s,shield,light,base} of panels){
    const t=(time+(s===side?0:period))%(2*period)
    const lift=Math.min(1,t*3,(period-t)*3)
    shield.visible=lift>0
    shield.position.y=base-2.4*(1-Math.max(0,lift))
    light.visible=lift===1
    if(light.visible&&stands(p,s*4,z)&&flash(time,dt,1))effect(p,'charge',6)
   }
  }}
 }
 if(chapter===15){
  const radius=boss?5:3
  for(const s of sides){
   pad(s*8,3.5,amber)
   for(const k of sides){
    box(s*8,3,k*6.5,3.2,6,2.4,stone,true)
    for(const y of [1,3,5])box(s*8,y,k*6.5,3.3,.45,2.5,steel)
    box(s*8,6.1,k*6.5,4.2,.6,3.6,amber)
   }
   box(s*8,6.8,0,2.8,.8,16,steel)
   box(s*radius,.04,0,.18,.05,2*radius,amber)
   box(0,.04,s*radius,2*radius,.05,.18,amber)
  }
  const impact=moving(0,.12,0,radius*2,.16,radius*2,amber)
  return {hint:'踩金色踏板重擊橋心',tick({time,dt,p,bots,effect}){
   const armed=sides.some(s=>stands(p,s*8,3.5))
   impact.visible=armed&&time%4>3.4
   if(armed&&flash(time,dt,4))for(const b of bots){
    if(Math.max(Math.abs(b.x),Math.abs(b.z))<=radius)effect(b,'hit',32)
   }
  }}
 }
 if(chapter===16){
  const period=final?4:5
  for(const s of sides){
   const x=s*6.9,z=s*side*(3.3+stage%3*.55)
   box(x,1.8,z,2,3.6,1.8,steel,true)
   for(let j=-1;j<=1;j++)box(x+j*.72,3.9,z,.43,.6,1.8,stone)
   box(x,2.6,z,3,.7,.7,red)
  }
  const shell=moving(0,8,0,.8,1.8,.8,amber)
  const strike=[shell,moving(0,.07,0,6,.1,.32,red),moving(0,.07,0,.32,.1,6,red)]
  const {x,y,z}=shell.position
  let target
  return {hint:'紅標鎖定後引敵入砲區',reset(){target=null},tick({time,dt,p,bots,effect}){
   const t=(time+1e-7)%period
   if(time<=dt||t<1)target=null
   if(!target&&t>=1&&t<2.5)target={x:p.x,z:p.z}
   for(const m of strike){
    m.visible=!!target&&t<2.5
    if(!m.visible)continue
    m.position.x=x+target.x
    m.position.z=z+target.z
   }
   if(shell.visible)shell.position.y=y-Math.max(0,t-2)*14
   if(target&&t>=2.5){
    for(const b of bots)if(near(b,target.x,target.z,3))effect(b,'hit',28)
    target=null
   }
  }}
 }
 if(chapter===17){
  const ring=[]
  for(const s of sides){
   for(const k of sides){
    box(s*7,2.5,k*7,2.2,5,2.2,steel,true)
    for(let i=0;i<5;i++)box(s*7,i+.5,k*7,2.3,.35,2.3,i%2?0x9058e7:cyan)
   }
   for(const r of [5.3,8.7]){
    box(s*r,.04,0,.14,.06,r*2,cyan)
    box(0,.04,s*r,r*2,.06,.14,cyan)
   }
   ring.push(moving(s*7,.1,0,3.4,.12,17.4,cyan),moving(0,.1,s*7,10.6,.12,3.4,cyan))
  }
  return {hint:'引敵進藍色冷凍環',tick({time,dt,bots,effect}){
   for(const m of ring)m.visible=time%5>4||time%5<.25
   if(flash(time,dt,5))for(const b of bots){
    if(Math.abs(Math.max(Math.abs(b.x),Math.abs(b.z))-7)<=1.7)effect(b,'freeze',1.8)
   }
  }}
 }
 const [dx,dz]=bypass?[0,-1]:[[-1,0],[0,-1],[1,0],[1,0],[0,1],[-1,0]][stage]
 const period=final?2.5:3
 const drops=[-5,0,5].map(d=>{
  const x=d*dx,z=d*dz
  pad(x,z,mint)
  box(x,.09,z,1.7,.06,.5,mint)
  box(x,.09,z,.5,.06,1.7,mint)
  const crate=moving(x,.55,z,1,.88,1,mint)
  return {x,z,crate,base:crate.position.y}
 })
 for(const s of sides){
  const x=s*6.9,z=s*side*3.4,h=s===side?3:1.6
  box(x,h/2,z,1.8,h,2.6,stone,true)
  box(x,h,z,1.9,.18,2.7,mint)
  box(x,h/2,z,1.85,.4,1.6,red)
  box(x,h/2,z,1.86,1.4,.4,red)
 }
 return {hint:'跟著綠燈領取空投',tick({time,dt,p,effect}){
  drops.forEach(({x,z,crate,base},i)=>{
   const age=time%(period*3)-i*period
   crate.visible=age>=0&&age<period
   if(!crate.visible)return
   crate.position.y=base+Math.max(0,6-age*10)
   if(age>=.6&&stands(p,x,z)&&flash(age,dt,1))effect(p,'heal',4)
  })
 }}
}
