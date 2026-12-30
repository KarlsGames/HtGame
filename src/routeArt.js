import * as T from 'three'
const palettes=[
 [0x52727b,0xd9c99b,0x66d6d0], [0x586678,0xf3ba4e,0xe46e52],
 [0x788d80,0xe3d6ad,0x7cbe9a], [0x536b78,0xb6d6d2,0x4bd4d1],
 [0x777888,0xdfd3c0,0xf3b653], [0x5c7079,0xd18658,0xf5c959],
 [0x607483,0xcca35b,0x6dc7ca], [0x566570,0xeab950,0xf49054],
 [0x54666c,0x98aca6,0x68d7cf], [0x6b7d80,0xd4cab0,0xf0d977],
 [0x6c7087,0xb8d8d8,0xecd98e], [0x596a76,0xe4bb6a,0xe8845d],
 [0x596d73,0xaeb8af,0xe5a957], [0x66757b,0xd9bd83,0xf09d5e],
 [0x686b68,0xb0a993,0xe4975b], [0x514e61,0x9c98a9,0xed718f],
 [0x716a64,0xc5a982,0xf0b85b]
]
export function buildRoute(route,box,dynamic){
 const index=route.chapter-2,[floor,structure,accent]=palettes[index]
 const slab=(x,y,z,w,d,color=floor)=>box(x,y-.35,z,w,.7,d,color,true)
 const radius=route.kind==='boss'?16:9
 for(const p of route.path){
  if(route.chapter===14&&p===route.spawn){
   slab(p.x,0,p.z,18,18)
   for(const side of [-1,1])slab(p.x+side*6,p.y,p.z,6,18)
  }else slab(p.x,p.y,p.z,radius*2,radius*2)
 }
 for(let i=1;i<route.path.length;i++)road(route.path[i-1],route.path[i],radius,18)
 function road(a,b,inset,width){
  const dx=b.x-a.x,dz=b.z-a.z,horizontal=Math.hypot(dx,dz)
  const run=horizontal-inset*2
  if(run<=0)return
  const length=Math.hypot(run,b.y-a.y)
  const q=new T.Quaternion().setFromEuler(new T.Euler(-Math.asin((b.y-a.y)/length),Math.atan2(dx,dz),0,'YXZ'))
  const offset=new T.Vector3(0,-.35,0).applyQuaternion(q)
  box((a.x+b.x)/2+offset.x,(a.y+b.y)/2+offset.y,(a.z+b.z)/2+offset.z,width,.7,length+.04,floor,true,q)
  // Leave both shoulders open for players who prefer to steer around the hurdle.
  if(horizontal>85){
   const block=(u,h,w,height,d,c,solid=false)=>{
    const p=new T.Vector3(u,h,0).applyQuaternion(q)
    box((a.x+b.x)/2+p.x,(a.y+b.y)/2+p.y,(a.z+b.z)/2+p.z,w,height,d,c,solid,q)
   }
   block(0,.43,4.4,.86,.78,0x313947,true)
   block(0,.88,4.5,.06,.81,0xffc33a)
   for(let u=-1.8;u<2;u+=.9)block(u,.48,.42,.48,.81,0xffc33a)
  }
  for(const side of [-1,1]){
   const edge=side*(width/2-.5)
   const x=(a.x+b.x)/2+edge*dz/horizontal,z=(a.z+b.z)/2-edge*dx/horizontal
   box(x,(a.y+b.y)/2+.12,z,.45,.24,length,structure,true,q)
   box(x,(a.y+b.y)/2+.25,z,.32,.04,length,accent,false,q)
  }
  for(let j=2;j<length-1;j+=5){
   const p=new T.Vector3(0,.02,j-length/2).applyQuaternion(q)
   box((a.x+b.x)/2+p.x,(a.y+b.y)/2+p.y,(a.z+b.z)/2+p.z,.25,.035,2.3,accent,false,q)
  }
 }
 const bridges=[]
 for(const [i,rift] of route.rifts.entries()){
  const anchor=route.path[i===0?2:5]
  slab(rift.x,rift.y,rift.z,15,15,structure)
  const x=(anchor.x+rift.x)/2+(rift.x>anchor.x?.75:-.75)
  if(anchor.y>rift.y){
   const side=Math.sign(rift.x-anchor.x)
   for(let k=0;k<10;k++)slab(anchor.x+side*(9.375+k*.75),anchor.y-.2*k,rift.z,.75,12,k%2?structure:floor)
  }else if(dynamic){
   const bridge=dynamic(x,rift.y-.35,rift.z,7.6,.7,12,structure,true)
   bridge.visible=false
   bridges.push([bridge,route.waves.indexOf(anchor)+1])
  }else slab(x,rift.y,rift.z,7.6,12,structure)
  for(const side of [-1,1])box(rift.x,rift.y+2.5,rift.z+side*4,.6,5,.6,accent)
  box(rift.x,rift.y+5,rift.z,.6,.5,8.6,accent)
 }
 // Landmarks sit outside each combat circle, keeping the route clear.
 route.waves.forEach(p=>{
  if(Math.abs(p.x)<20&&Math.abs(p.z)<20)return
  const edge=p.x>0?1:-1
  for(const dz of [-6,6]){
   box(p.x+edge*12,p.y+3,p.z+dz,1.2,6,1.2,structure,true)
   box(p.x+edge*12,p.y+6.2,p.z+dz,2,.4,2,accent)
  }
  box(p.x+edge*12,p.y+6.4,p.z,1,.5,13,structure)
  if(index>=5&&index<=7){
   box(p.x+edge*15,p.y+1.5,p.z+9,4,3,8,accent,true)
   box(p.x+edge*15,p.y/2-.5,p.z+9,4.4,p.y+1,8.4,structure)
  }
  if(index>=8&&index<=10)box(p.x+edge*14,p.y+8,p.z,3,3,3,accent)
  if(index>=14)box(p.x+edge*15,p.y/2+1.5,p.z+10,4,p.y+5,9,structure,true)
 })
 const {exit,chapter,path}=route
 slab(0,0,-1,24,20)
 if(chapter===16||route.bypass){
  const signal=chapter===16?0xff3825:0x6effb9
  for(const x of [-1.65,1.65])box(x,1.5,3.7,.18,3,.25,signal)
  box(0,3,3.7,3.48,.2,.25,signal)
 }
 if(chapter===18){
  const a=path[4],z=-17,run=z-a.z-9
  slab(0,0,-14,18,6)
  const q=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),Math.atan2(a.y,run))
  const offset=new T.Vector3(0,-.35,0).applyQuaternion(q)
  box(0,a.y/2+offset.y,z-run/2+offset.z,12,.7,Math.hypot(a.y,run),0xa46534,true,q)
 }
 const marker=dynamic(exit.x,exit.y+.12,exit.z,5,.2,5,0x6effb9)
 const actions=[]
 // Place scenery beside the road and keep the driving lane clear.
 const steel=0x354957,cream=0xffe9be
 if(chapter===14){
  const p=route.spawn
  road({...p,x:-6},{x:-30,y:0,z:p.z},3,6)
 }
 if(chapter===11){
  const pad=path[1]
  const ring=dynamic(pad.x,.035,pad.z,5,.07,5,0x46e2cb)
  const top=path[6],start=path[5],x=pad.x
  for(const side of [-1,1]){
   const y=start.y+(top.y-start.y)*(x+side*2-start.x-9)/(top.x-start.x-18)
   box(x+side*2,y+.1,top.z+7,.28,.18,4,0x46e2cb)
   box(x+side*2,1,pad.z+2,.28,2,.28,0x46e2cb)
  }
  actions.push((t,w)=>{ring.visible=w>=6})
 }
 if(chapter===7||chapter===8){
  const r=route.rifts[0],end=path[3],x=r.x+3,z=(r.z+end.z)/2
  const height=chapter===7?16:0
  const mid={x,y:height,z},corner={x,y:end.y,z:end.z}
  slab(x,height,z,10,8,structure)
  slab(x,end.y,end.z,8,8,structure)
  road({x,y:r.y,z:r.z-3.5},mid,4,7)
  road(mid,corner,4,7)
  road(corner,{x:end.x+5,y:end.y,z:end.z},4,7)
  for(const side of [-1,1]){
   box(x+side*5,10,z,1,22,2,structure,true)
   for(let y=1;y<21;y+=3)box(x+side*5,y,z,1.15,.4,2.15,steel)
   box(x-11+side*2,15,z,.18,12,.18,steel)
  }
  box(x-6,21,z,28,1.2,2,structure)
  box(x-11,8,z,7,3,4,0xa54331,true)
  box(x-11,9.5,z,7.2,.18,4.2,steel)
 }
 if(chapter===5){
  const hall=path[1],upper=path[6],z=hall.z+28
  for(let i=0;i<20;i++)slab(hall.x,.2*(i+1),hall.z+9.4+i*.8,7,.8,i%2?structure:accent)
  slab(upper.x/2,4,z,7-upper.x,6,structure)
  slab(upper.x,4,(upper.z+9+z-3)/2,7,z-upper.z-12)
  for(const edge of [-1,1]){
   const width=7*edge-upper.x
   box(upper.x/2,4.5,z+edge*2.9,width,1,.2,steel,true)
   box(upper.x/2,5,z+edge*2.9,width,.08,.24,accent)
  }
  const water=dynamic(0,4.1,hall.z+17,7,.15,16,0x188baf)
  const gate=dynamic(0,2.4,hall.z+9,7,4.8,.4,0x338495,true)
  const lamp=dynamic(0,5,hall.z+9,7,.45,.5,accent)
  actions.push((t,w)=>{
   water.visible=gate.visible=w<5
   lamp.material.emissive.setHex(w<5?0x9e2700:0x15f594)
  })
 }
 for(let j=1;j<path.length;j++){
  const a=path[j-1],b=path[j],dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz)
  const count=Math.max(1,Math.floor((d-12)/15))
  for(let k=0;k<count;k++){
   const f=(k+.5)/count,x=a.x+dx*f,z=a.z+dz*f,y=a.y+(b.y-a.y)*f
   for(const side of [-1,1]){
    const at=(u,h,w,height,depth,c)=>box(x+side*u*dz/d,y+h,z-side*u*dx/d,dx?depth:w,height,dx?w:depth,c)
    at(9.8,-.48,5.4,.94,3,steel)
    if(chapter>=7&&chapter<=9)at(11,-.53,5,1,10.8,steel)
    if(y>1)at(8,-y/2-1,1.1,y,1.1,structure)
    at(8,.57,.24,1.14,.24,steel)
    at(8,1.14,.32,.16,.32,cream)
    if(d>22)at(8,.86,.12,.14,(d-16)/count,structure)
    if(route.kind==='chase'||chapter===14){
     at(9.3,4.6,.8,10,.9,steel)
     at(9.3,7,.95,.5,1,accent)
     at(8,9,3.6,.35,.6,structure)
     at(6.6,8.75,1,.18,.55,cream)
     if(k%2===0)at(4.5,10,10,.5,.6,steel)
    }else if(chapter<=3){
     at(12,1,1.1,4,1.1,steel)
     at(12,3,1.3,.6,1.3,cream)
     at(12,3.5,1.3,.4,1.3,0xea5934)
    }else if(chapter<=6){
     at(9,3,.9,6,1,structure)
     at(9,.5,1.4,1,1.5,steel)
     at(9,5.8,1.6,.6,1.6,cream)
     at(9,6.4,1.2,.55,d/count,structure)
     if(chapter===5)at(4.5,6.8,10,.4,d/count,steel)
     if(chapter===4)at(9,1,1.8,1.6,6,0x467650)
    }else if(chapter<=9){
     const h=3+3*((j+k+(side>0?1:0))%3)
     at(11,h/2,4,h,10,side<0?0x9a4835:0x417484)
     for(let l=-4;l<=4;l++)at(8.95,h/2,.12,h,.13,structure)
     for(let l=0;l<=h;l+=3)at(9,l,.35,.18,10,steel)
    }else if(chapter<=12){
     const h=chapter===10?13:7
     at(10,h/2,3,h,3,structure)
     at(10,h,4,.6,4,steel)
     for(let l=1;l<h;l+=2)at(8.4,l,.28,.5,3,chapter===12?0x72e3ff:0xb34e39)
     if(chapter===10)at(5,11,11,4,d/count,0x394c59)
    }else{
     at(10,2,2,6,5,steel)
     at(10,5.1,2.6,.45,5.6,structure)
     for(const l of [1,4])at(8.9,l,.2,.26,5,accent)
     at(10,6,.5,1.4,1,cream)
    }
   }
  }
 }
 if(chapter>=10&&chapter<=12){
  const x=chapter===11?14:24,z=chapter===11?48:29
  for(let k=0;k<10;k++){
   const w=10-.46*k
   box(x,1.6+k*3.2,z,w,3.2,w,k%2?0xc44738:0xf6e7c7)
  }
  box(x,32,z,9,.8,9,steel)
  box(x,34,z,5,3.2,5,0xffcf52)
  box(x,36,z,7,.8,7,steel)
  const light=dynamic(x,34,z,65,.4,1.2,0xffe389)
  light.material.transparent=true;light.material.opacity=.45
  light.material.emissive.setHex(0xffcc61)
  actions.push(t=>{light.rotation.y=t*.7})
 }
 if(route.kind==='chase'){
  const van=dynamic(0,0,0,2.6,1.65,5,0x1169ce)
  const parts=[]
  function trim(x,y,z,w,h,d,color){
   const part=dynamic(0,0,0,w,h,d,color)
   parts.push([part,new T.Vector3(x,y,z)])
   return part
  }
  const beacon=trim(0,1.04,1.3,2,.4,.6,0x59ffff)
  beacon.material.emissive.setHex(0x00cfff)
  trim(0,-.71,-2.55,2.75,.26,.25,steel)
  trim(0,-.36,-2.53,.7,.2,.08,cream)
  trim(0,.28,2.51,2.3,.8,.08,0x22394c)
  for(const side of [-1,1]){
   trim(side*.6,.29,-2.51,1.05,.77,.08,0x22394c)
   trim(side*1.12,-.36,-2.52,.2,.4,.1,0xff3422).material.emissive.setHex(0xf32010)
   trim(side*1.3,.25,1.5,.06,.74,1.35,0x22394c)
   for(const axle of [-1.55,1.55])trim(side*1.18,-.79,axle,.43,.8,.87,0x1d2330)
  }
  actions.push((t,w,u)=>{
   van.visible=w<route.waves.length&&u<1
   for(const [part] of parts)part.visible=van.visible
   if(!van.visible)return
   const a=w?path[w]:route.convoy,b=path[w+1],dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz)
   const f=(8+(d-8)*u)/d
   van.rotation.y=Math.atan2(dx,dz)
   const slope=Math.max(0,Math.min(1,(d*f-9)/(d-18)))
   const lane=chapter===3?-4:4
   van.position.set(a.x+dx*f+lane*dz/d,a.y+1.19+(b.y-a.y)*slope,a.z+dz*f-lane*dx/d)
   for(const [part,offset] of parts){
    part.rotation.y=van.rotation.y
    part.position.copy(offset).applyQuaternion(van.quaternion).add(van.position)
   }
  })
  for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i],dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz)
   if(d<32)continue
   const lane=chapter===3?-4:4
   const parts=[[0,1,5,1.6,0xc34b32],[1.6,2.2,1.8,1,0xf9bc45],[2.53,2.2,.1,.6,0x275068],
    [-1.7,.48,1,.95,0x263139],[1.7,.48,1,.95,0x263139]].map(([offset,y,len,h,color])=>
    [dynamic(0,y,0,dx?len:2.8,h,dz?len:2.8,color,y===1),offset,y])
   actions.push(t=>{
    let u=(t*10/(d-16))%1
    if(chapter===3)u=1-u
    const h=a.y+(b.y-a.y)*u
    for(const [part,offset,y] of parts){
     const v=(8+u*(d-16)+offset*Math.sign(lane))/d
     part.position.set(a.x+dx*v-lane*dz/d,h+y,a.z+dz*v+lane*dx/d)
    }
   })
  }
 }
 if(chapter===10||chapter===5){
  for(const p of route.waves){
   for(const s of [-1,1])for(const k of [-1,1])box(p.x+s*8,p.y+4,p.z+k*8,3,10,3,structure,true)
   box(p.x,p.y+9,p.z,20,1,20,structure,true)
   box(p.x,p.y+8.42,p.z,7,.15,.4,accent)
  }
 }
 for(const [i,r] of route.rifts.entries()){
  const side=Math.sign(r.x-path[i?5:2].x),x=r.x-side*9
  if(chapter===5||chapter===2){
   const water=dynamic(r.x-side*4,r.y+1.2,r.z,23,.15,16,0x188baf)
   actions.push((t,w)=>{water.position.y=r.y+(w>=(i?5:2)?-.5:chapter===5?2.1:1.3+.2*Math.sin(t))})
  }
  if([5,7,8,11,12,16,18].includes(chapter)){
   const scan=chapter===11||chapter===12
   const cargo=dynamic(x,r.y+3,r.z,3,6,12,chapter===5?0x338495:structure,true)
   const beam=dynamic(x,r.y+6.05,r.z,3.1,.15,12.1,accent)
   const ray=scan?dynamic(x-side*4,r.y+3,r.z,9,.18,.3,0xffc542):null
   let revealed=false
   actions.push((t,w)=>{
    const ready=w>=(i?5:2)
    if(ray){
     ray.rotation.y=t*3
     ray.material.emissive.setHex(0xffc542)
     if(ready&&Math.abs(Math.sin(ray.rotation.y))<.25)revealed=true
     ray.visible=ready&&!revealed
    }
    cargo.position.y=r.y+(ready&&(!scan||revealed)?10:3)
    beam.position.y=cargo.position.y+3.05
    if(revealed)beam.material.emissive.setHex(0xffc542)
   })
  }
 }
 if(route.kind==='boss'){
  const p=route.waves[0]
  for(const s of [-1,1])for(const k of [-1,1]){
   const x=p.x+s*11,z=p.z+k*11
   box(x,3,z,2,6,2,structure,true)
   for(const y of [1,4,6])box(x,y,z,2.1,.22,2.1,accent)
  }
 }
 let elapsed=0
 return (dt,player,wave,game,pursuit)=>{
  elapsed+=dt
  marker.visible=wave>=route.waves.length
  for(const [bridge,required] of bridges)bridge.visible=wave>=required
  for(const action of actions)action(elapsed,wave,pursuit)
 }
}
