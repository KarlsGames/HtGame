import {coastalArt} from './coastalArt'
import {docksArt} from './docksArt'
import {fortArt} from './fortArt'

export function districtMap({chapter,district,gate},from,part,road){
 const {path,width:w,color:c,links=[],islands=[],roofs=[]}=district
 const steel=0x2e4154,stone=0xdac8a4,trim=0x5ce8d1
 const pavement=[0x7c877e,0xa99983,0x536876,0x485768,0x596677,0x454957][Math.floor((chapter-1)/3)]
 const art=chapter<=6?coastalArt:chapter<=12?docksArt:fortArt
 art((d,u,y,b,h,l,color)=>part(d,u,y,b,h,l,color,Math.abs(u)<9&&y-h/2<5),chapter)
 part((from+286)/2,0,-.35,18,.7,286-from,pavement,true)
 const openings=[]
 const seen=new Set()
 function landing([d,u,h=0]){
  if(!u||seen.has([d,u,h].join()))return
  seen.add([d,u,h].join())
  part(d,u,h-.4,w,.8,w,c,true)
  if(h>1&&chapter!==11)part(d,u,h/2-1,2,h,2,steel,true)
 }
 function link(a,b,gap=false){
  const [d,u,h=0]=a,[D,U,H=0]=b
  const length=Math.hypot(d-D,u-U),x=(D-d)/length,y=(U-u)/length
  for(const [at,offset] of [[a,U],[b,u]])if(!at[1])openings.push([at[0],Math.sign(offset)])
  const start=u?w/2:9,end=length-(U?w/2:9)
  const p=t=>[d+x*t,u+y*t,h+(H-h)*(t-start)/(end-start)]
  if(gap){
   const mid=(start+end)/2
   for(const [lo,hi] of [[start,mid-1.2],[mid+1.2,end]])road(p(lo),p(hi),w,c)
   for(const t of [mid-1.5,mid+1.5]){
    const [l,r,z]=p(t)
    part(l,r,z+.035,x?w:.5,.07,x ? .5 : w,0xff7335)
   }
  }else road(p(start),p(end),w,trim)
 }
 path.forEach((p,i)=>{
  landing(p)
  if(i)link(path[i-1],p,islands.includes(i))
 })
 for(const pair of links){
  const [a,b]=pair.map(v=>Array.isArray(v)?v:path[v])
  landing(a);landing(b);link(a,b)
 }
 for(const side of [-1,1]){
  let last=from
  for(const d of [...new Set(openings.filter(o=>o[1]===side).map(o=>o[0]))].sort((a,b)=>a-b).concat(291)){
   const length=d-5-last
   if(length>0){
    part(last+length/2,side*8.8,.33,.4,.66,length,steel,true)
    part(last+length/2,side*8.8,.7,.42,.08,length,c)
   }
   if(d<286){
    part(d,side*6,.025,6,.05,.4,trim)
    if(d===path[0][0])for(const k of [-1,1])for(let j=0;j<5;j++)
     part(d+k*j*.55,side*(8-j*.55),.06,.6,.06,.65,c)
    for(const a of [-5,5]){
     part(d+a,side*9,2,.6,4,.6,steel,true)
     part(d+a,side*9,4,.8,.6,.8,c)
    }
   }
   last=d+5
  }
  for(let d=from+4;d<286;d+=8)part(d,side*5,.015,.18,.03,5,c)
 }
 part(gate[0],gate[1],4.2,.7,.5,10,trim,true)
 for(const i of roofs){
  const [d,u,h]=path[i]
  part(d,u,h/2-1,13,h+.4,14,steel,true)
  for(const a of [-1,1])part(d+a*6,u,h-.6,13,.6,2,c,true)
 }
 // Obstacles in the courtyards make their negative space readable at street level.
 if(chapter===4){
  part(215,32,.45,14,.9,45,stone,true)
  part(215,32,.93,12,.08,43,0x4facc8)
  for(const d of [198,230])for(const u of [26,38])part(d,u,2,2,4,2,c,true)
 }
 if(chapter===5)for(const u of [-34,34])for(const d of [155,195]){
  part(d,u,2,6,4,7,steel,true)
  part(d,u,5,2,3,3,c,true)
 }
 if(chapter===7)for(const d of [148,190,230])for(const a of [-1,1]){
  const h=a===1?5:9
  part(d+a*6,-30,h/2,18,h,11,a===1?0xb54a39:steel,true)
  for(let i=-8;i<=8;i+=2)part(d+a*6,-30+i,h/2,.24,h,11.3,c)
 }
 if(chapter===8)for(const d of [132,158,184,210,232]){
  part(d,32,1,8,2,7,steel,true)
  for(const a of [-1,1])part(d,32+a*4,3,1,6,7,c,true)
 }
 if(chapter===9)for(const d of [174,212]){
  part(d,-32,2,3,5,3,steel,true)
  part(d,-32,4.6,4,.3,4,c,true)
 }
 if(chapter===10)for(const u of [16,44]){
  part(191,u,6,13,2,54,steel,true)
  for(const a of [-1,1])for(let d=168;d<=215;d+=8)part(d,u+5*a,2.5,2,5,7,0x526576,true)
 }
 if(chapter===11){
  part(225,-31,11,14,24,28,stone,true)
  for(const i of [2,3,4,5,6,7]){
   const [d,u,h]=path[i]
   const foot=d>225?238:212
   part((foot+d)/2,u,h-1.2,1.4,.8,11,steel,true)
   part(foot,(u-31)/2,h-1.2,14,.8,1.4,steel,true)
  }
  for(const i of [8,9]){
   const [d,u,h]=path[i]
   part(d,u,h/2-1,3,h,3,steel,true)
  }
  for(let h=3;h<=23;h+=5)part(225,-31,h,15,1,29,0xb74837,true)
  part(225,-31,25,10,4,13,0xffe594)
  part(225,-31,27,14,1,17,steel)
 }
 if(chapter===12)for(const [lo,u,hi] of [[206,40,250],[172,-28,206],[128,44,172],[128,-42,156]]){
  for(const a of [-1,1])for(let d=lo+8;d<hi-4;d+=7){
   part(d,u+a*4,3,.5,6,6,steel,true)
   part(d,u+a*3.7,3,.2,5,5,c)
  }
 }
 if(chapter===13)for(let d=166;d<210;d+=6)part(d,45,11+(214-d)/14,.5,5,5,c,true)
 if(chapter===14)for(const d of [160,172,204,216])part(d,0,-4,14,7,2,steel,true)
 if(chapter===15)for(const d of [142,222])for(const u of [-40,40])part(d,u,2.5,7,7,7,stone,true)
 if(chapter===17)for(const [d,u] of [[210,-31],[143,31]]){
  part(d,u,6,13,14,18,steel,true)
  for(let h=2;h<14;h+=3)part(d,u,h,14,1,19,c,true)
 }
}