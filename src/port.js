import {portArt} from './portArt'

export function port(from,paint,part,ramp){
 const s=-1,h=6
 const stone=0xe5d2ad,slate=0x344654,green=0x42e6cb,brick=0xad674a
 portArt(part,1,paint,s)
 const floor=(d,u,w,l,y=0,c=stone)=>part(d,u,y-.4,w,.8,l,c,true)
 floor((from+286)/2,0,18,286-from,0,0x65727b)
 // The avenue opens into two squares. Keep a clear path through the middle.
 for(const a of [-1,1]){
  for(const [lo,hi] of a===s?[[from,136.5],[143.5,198],[254,286]]:[[from,106],[174,242.5],[249.5,286]]){
   part((lo+hi)/2,a*8.75,.38,.5,.76,hi-lo,slate,true)
   part((lo+hi)/2,a*8.75,.8,.6,.1,hi-lo,paint)
  }
  for(let d=from+4;d<284;d+=8)part(d,a*5,.012,.16,.024,6,paint)
  for(let d=60;d<280;d+=20){
   if(a===s?d===140||d>=198&&d<=254:d>=106&&d<=174)continue
   part(d,a*8.6,2.5,.36,5,.4,slate)
   part(d,a*8.6,5,.8,1,.8,0xffedaa)
   part(d,a*8.6,5.6,1,.28,1,brick)
  }
 }
 function pillar(d,u,top){
  part(d,u,top/2,1.4,top,1.4,stone,true)
  for(const y of [.35,top-.35])part(d,u,y,2,.7,2,slate,true)
 }
 function trail(d,u,w,l){part(d,u,.025,w,.05,l,green)}
 // Fountain court. The paving forks around the basin towards the beacon.
 floor(226,s*25.5,33,56)
 floor(140,-s*25.5,33,68)
 for(const a of [-1,1]){
  floor(199.5,a*43.25,2.5,150,0,brick)
  // Footbridges from the opposite ends of the square give the quay a second exit.
  floor(a===s?140:246,a*25.5,33,7,0,brick)
 }
 for(const [d,a] of [[220,s],[150,-s]])part(d,a*38,3,5.8,6,5.8,stone,true)
 for(const d of [204,234]){
  trail(d+4,s*16,24,.35)
  for(const u of [11,35])pillar(d,s*u,6)
  part(d,s*23,6.25,26,.6,2,brick,true)
 }
 trail(218,s*28,.35,40)
 part(220,s*17,.55,10,1.1,10,brick,true)
 part(220,s*17,1.13,9,.1,9,0x3ab8cb)
 for(const [y,w,c] of [[1.5,4,stone],[2.5,2,slate],[3.5,5,stone],[4.5,1,green]])
  part(220,s*17,y,w,1,w,c,true)
 // The high route crosses over both the street and the locked vault.
 ramp(198,s*28,0,170,h)
 floor(164,0,66,12,h,0x90705f)
 ramp(158,-s*28,h,130,0)
 for(const a of [-1,1]){
  for(const u of [11,21,32])pillar(164+a*5,s*u,h-.8)
  for(const u of [-11,-33])pillar(164+a*5,s*u,h-.8)
  part(164+a*5.8,0,h+.45,46,.9,.4,stone,true)
  part(164+a*5.8,0,h+.95,46,.12,.5,green)
  part(164,a*32.8,h+.45,.4,.9,12,stone,true)
  for(let u=3;u<24;u+=4)part(164,a*u,h+.03,2,.06,.35,green)
 }
 // Enter from the bell square, under the downhill ramp. The seal opens the street gate.
 for(const [d,l] of [[144.5,29],[171.5,5]])part(d,-s*9,h/2,.7,h,l,slate,true)
 part(164,-s*9,(h+4)/2,1,h-4,10,stone,true)
 part(173,-s*21,h/2,24,h,1,brick,true)
 part(143,-s*16,4,10,.6,26,brick,true)
 for(const d of [131,143,155])pillar(d,-s*21,4)
 trail(118,-s*16,24,.35)
 trail(141,-s*16,.35,46)
 for(const d of [132,144,156,168])part(d,-s*9.5,2,.4,1,.7,green)
 for(const d of [158,170])part(d,-s*8.5,2,.4,4,.6,green)
 for(const a of [-1,1]){
  part(164,a*12,h-1,3,.55,12,paint)
  part(164,a*11,h-1.5,2,1.5,10,stone,true)
 }
}
