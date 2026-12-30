// Effects use the encounter clock, including after a retry or a change in frame rate.
const pulse=(time,dt,period)=>Math.floor((time+1e-7)/period)>Math.floor((time-dt+1e-7)/period)&&time>=period-1e-7
const near=(p,x,z,r)=>Math.hypot(p.x-x,p.z-z)<=r

export function docksFight({chapter,stage,final,boss,box,moving}){
 const iron=0x263c51,rust=0xc35425,amber=0xffbc29,ice=0x62f3ff,white=0xfff0d0
 const sides=[-1,1],sign=stage%2?-1:1,row=3.9+stage%3*.5
 const pad=(x,z,w,l,c)=>box(x,.035,z,w,.06,l,c)
 if(chapter===7){
  for(const s of sides){
   const x=7*s,z=sign*s*row,h=s===sign?3.4:1.5
   box(x,h/2,z,1.9,h,3.6,s>0?rust:0x2a88a1,true)
   for(let i=-3;i<=3;i++)box(x-s,h/2,z+i*.5,.15,h,.14,iron)
   box(x,h,z,2,.14,3.6,amber)
   pad(0,s*5.8,11.5,.16,iron)
   for(let i=-5;i<=5;i+=2)pad(i,s*5.5,.6,.22,amber)
  }
  const rail=moving(0,.16,0,.35,.22,11.6,ice)
  const origin=rail.position.x
  return {hint:'引敵聚到電軌，連鎖放電',tick({time,dt,bots,effect}){
   const x=sign*5.5*Math.sin(time*Math.PI/(final?2:3))
   rail.position.x=origin+x
   if(pulse(time,dt,.25))for(const b of bots){
    if(Math.abs(b.z)<5.8&&Math.abs(b.x-x)<.9&&b.y<5)effect(b,'arc',10)
   }
  }}
 }
 if(chapter===8){
  const green=0x53ff92
  for(const s of sides){
   const x=s*7,z=sign*row
   box(x,1.2,z,1.6,2.4,2,iron,true)
   for(const y of [.5,1.8])box(x,y,z,1.8,.25,2.2,rust)
   box(x,2.6,z,.9,.4,1.5,amber)
   pad(s*2.8,-z,3,3,iron)
   box(s*2.8,.09,-z,2,.06,.5,white)
   box(s*2.8,.09,-z,.5,.06,2,white)
  }
  const pump=moving(0,.074,-sign*row,3,.012,3,green)
  const origin=pump.position.x
  const jet=moving(0,.15,0,4,.12,15,0x48c4d6)
  return {hint:'踩綠泵回血，水柱打擊對面',tick({time,dt,p,bots,effect}){
   const x=sign*2.8*(Math.floor(time/(final?3:4))%2?-1:1)
   pump.position.x=origin+x
   const on=p.y<1.5&&near(p,x,-sign*row,1.5)
   jet.position.x=origin-x
   jet.visible=on
   if(on&&pulse(time,dt,1)){
    effect(p,'heal',4)
    for(const b of bots)if(Math.abs(b.x+x)<2&&Math.abs(b.z)<7.5)effect(b,'hit',15)
   }
  }}
 }
 if(chapter===9){
  const reach=boss?9:6.9
  for(const s of sides){
   for(const k of sides){
    box(s*reach,5,k*4,1.6,10,1.8,amber,true)
    for(const y of [1,3,7,9])box(s*reach,y,k*4,1.7,.4,1.9,iron)
   }
   box(0,10,s*4,reach*2+2,1,2,rust)
   box(2*s,10,0,1,1,8,iron)
   pad(0,s*3,6,.23,amber)
   pad(s*3,0,.23,6,amber)
  }
  const press=moving(0,8,0,5.8,1.8,5.8,amber)
  const cables=sides.map(s=>moving(s*2,12,0,.2,8,.2,iron))
  const glow=moving(0,.08,0,6,.06,6,0xf4502c)
  const base=press.position.y-8
  return {hint:'引敵進黃框，紅燈後落錘',tick({time,dt,bots,effect}){
   const cycle=time%4
   press.position.y=base+1+7*Math.min(1,time<1?1:cycle/.8,(4-cycle)/.32)
   for(const wire of cables)wire.position.y=press.position.y+4.5
   glow.visible=cycle>=3
   if(pulse(time,dt,4))for(const b of bots){
    if(Math.abs(b.x)<3&&Math.abs(b.z)<3&&b.y<7){
     effect(b,'stun',1.5)
     effect(b,'hit',42)
    }
   }
  }}
 }
 if(chapter===10){
  const vents=[]
  for(const s of sides){
   const z=s*sign*row
   for(let j=0;j<3;j++){
    const h=1.6+((stage+j+1)%3)*1.1
    box(7*s,h/2,z+s*(j-1),1.5,h,1,0x354862,true)
    box(7*s,h,z+s*(j-1),1,.4,.8,ice)
   }
   pad(2.5*s,z,4,4,0x1e728a)
   for(let j=-1;j<=1;j++)box(2.5*s,.08,z+j,3.4,.06,.25,ice)
   vents.push(moving(2.5*s,2,z,.55,4,.55,ice))
  }
  return {hint:'把敵機引到結霜的氣孔',tick({time,dt,bots,effect}){
   const period=final?2:3,index=Math.floor(time/period)%2,s=sides[index]
   vents.forEach((jet,i)=>{jet.visible=i===index})
   if(pulse(time,dt,.5))for(const b of bots){
    if(b.y<5&&near(b,2.5*s,s*sign*row,2))effect(b,'freeze',1)
   }
  }}
 }
 if(chapter===11){
  for(const s of sides){
   const z=s*row*sign
   for(let j=0;j<4;j++)box(7*s,.6+1.2*j,z,1.6,1.2,1.6,j%2?white:rust,true)
   box(7*s,5,z,2,.4,2,iron)
   box(7*s,5.9,z,1.4,1.4,1.4,amber)
   box(7*s,6.8,z,2,.4,2,iron)
   pad(0,s*5,12,.16,white)
  }
  const light=moving(0,.15,0,12,.14,1.7,amber)
  const origin=light.position.z
  return {hint:'踩亮黃光帶累積處決能量',tick({time,dt,p,effect}){
   const z=sign*5*Math.sin(time*Math.PI/(final?2:3))
   light.position.z=origin+z
   if(pulse(time,dt,.25)&&p.y<1.5&&Math.abs(p.z-z)<.9&&Math.abs(p.x)<6)effect(p,'charge',4)
  }}
 }
 for(const s of sides){
  const z=sign*s*row
  box(7*s,2,z,1,4,3,iron,true)
  box(6.44*s,2,z,.16,3.6,2.5,0x9691ed)
  for(const j of sides)box(6.4*s,2,z+j*1.3,.22,4,.18,ice)
  pad(s*2,0,.2,13,0x9580dc)
 }
 const echo=moving(0,.15,0,3.6,.1,3.6,0xea70ff)
 const x0=echo.position.x,z0=echo.position.z
 return {hint:'移動鏡像紫框灼傷敵機',tick({time,dt,p,bots,effect}){
  const x=-p.x,z=final?-p.z:p.z
  echo.position.x=x0+x;echo.position.z=z0+z
  if(pulse(time,dt,.75))for(const b of bots){
   if(Math.abs(b.x-x)<1.8&&Math.abs(b.z-z)<1.8&&b.y<6)effect(b,'hit',12)
  }
 }}
}
