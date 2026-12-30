// Coordinates are relative to the first encounter, including the westbound reservoir.
export function coastalArt(part,chapter){
 const cream=0xffedca,iron=0x294256,brass=0xf8ab39,red=0xe34b32,cyan=0x5deadd
 const sides=[-1,1]
 function posts(d,top,color){
  for(const s of sides)part(d,s*8,(top-1)/2,1,top+1,1,color)
 }
 if(chapter===2){
  // The tide gauge marks the entrance to the fishing grounds.
  posts(262,9,iron)
  part(262,0,8.8,17,.5,.7,cream)
  for(const s of sides)for(let i=0;i<6;i++){
   part(262,8*s,i+.6,.95,.45,1.1,i%2?cream:red)
   part(262,(i+.5)*1.2*s,8.35,.85,.9,.18,[cyan,red,brass][i%3])
  }
  for(const s of sides)for(let i=0;i<6;i++){
   const d=115+i*28+(s>0?7:0),u=s*(65+i%2*4),h=7+(i*7+s*3)%13
   for(let j=0;j<4;j++){
    const y=h*j/4
    part(d+j,u+j*s,y+h/8-.5,22-j*4,h/4+1,23-j*4,[0x304a59,0x526e71,0x83938a,0x86ac63][j])
   }
   part(d-3,55*s,.35,3,1.2,17,0xc8e4d4)
   part(d+8,57*s,.25,6,.7,4,0x9edace)
   if(i%2)continue
   const mast=d+13
   part(mast,56*s,.6,5,2,11,iron)
   part(mast,56*s,1.8,4,.5,10,cream)
   part(mast,56*s,7,.35,12,.35,brass)
   for(let k=0;k<5;k++)part(mast+2.4-k*.45,56*s,3.1+k*2,.2,2.05,5-k,cream)
   part(mast-1.3,56*s,12.4,.22,1.2,2.6,red)
  }
 }else if(chapter===3){
  // A reversible lane gantry and the jammed expressway on either side.
  for(const d of [261,268])posts(d,9,iron)
  for(const s of sides){
   part(260,s*8,8.7,.85,.75,17,iron)
   part(252,s*4,8.8,7.8,3.5,1,iron)
   for(let k=-2;k<=2;k++){
    const u=s*4+k*.65
    part(252.6,u,s<0?8.9+k*.65:7.6+Math.abs(k)*.65,.7,.65,.24,s<0?red:cyan)
    if(s<0&&k)part(252.6,u,8.9-k*.65,.7,.65,.24,red)
   }
   if(s>0)part(252.6,4,9,.66,2,.24,cyan)
   const y=s<0?10:17
   part(192,61*s,y,15,2,182,0x717e86)
   part(192,54*s,y+1.55,.7,1.2,182,iron)
   for(let i=0;i<6;i++){
    const d=114+30*i
    part(d,61*s,y/2-1,5,y,4,0xb7b9b6)
    part(d,61*s,y-2,13,2,6,iron)
    part(d,54*s,y+2.3,.8,.4,16,brass)
    for(const lane of [-1,1]){
     const u=(61+lane*3)*s,z=d+lane*5
     part(z,u,y+3.3,4.6,3.5,10,i%2===0?red:cream)
     part(z+6.5*lane,u,y+2.9,4.4,3.1,3,brass)
     part(z+6.5*lane,u,y+3.4,4.5,1.1,3.1,iron)
     for(const a of [-4,5])part(z+a*lane,u,y+1.6,4.8,1.3,1.6,iron)
    }
   }
  }
 }else if(chapter===4){
  // A vine pergola leads into a terraced estate.
  for(const d of [261,269])posts(d,8,cream)
  for(const s of sides)part(256.5,8*s,8,.8,.9,26,0x854832)
  for(let i=0;i<9;i++){
   const d=244+i*3
   part(d,0,8.55,17,.55,.6,0xa7603c)
   for(const s of sides){
    part(d,6*s,8.3,5,1,3.1,0x467449)
    part(d,5*s,7.6,2,1+(i%3)*.6,1.8,i%3?0xd24169:0xffb7bf)
   }
  }
  for(const s of sides)for(let i=0;i<5;i++){
   const d=119+36*i,h=12+4*((i+s+1)%3)
   part(d,65*s,h/2-1,17,h+2,33,0xffcb8d)
   part(d,65*s,h,20,1,35,cream)
   for(let k=0;k<4;k++)part(d,65*s,h+1+k,20-k*4,1,35-k*2,0xb54d37)
   part(d,56*s,6,5,.8,32,cream)
   for(const off of [-12,-4,4,12]){
    part(d+off,54*s,2.5,1.2,6,1.2,cream)
    part(d+off,56.4*s,h-3,.4,3.6,3,iron)
    part(d+off,56*s,h-5,.9,.55,4,0x38836e)
   }
   part(d+16,55*s,3,1.2,8,1.2,0x965135)
   part(d+16,55*s,8,3.6,9,3.6,0x287159)
   part(d+16,55*s,13,2,5,2,0x4c995a)
  }
 }else if(chapter===5){
  // Service pipes hang beneath a ribbed dam roof.
  part(180,0,31,134,3,148,iron)
  for(const s of sides){
   part(180,62*s,14,15,31,148,0x516379)
   part(180,6*s,22,2,1.5,148,brass)
   for(let i=0;i<6;i++){
    const d=119+i*24
    part(d,55*s,14,4,31,5,iron)
    part(d,54*s,9.5,1,21,10,0x1793b5)
    for(const z of [-4,0,3])part(d+z,53.4*s,9,.6,19,1.4,0x75ebed)
    part(d,55*s,20,4,2,14,iron)
    part(d,54*s,21.3,1,.6,9,brass)
    part(d,55*s,.8,4,2,15,cream)
    part(d,27*s,27,54,5,4,0x405265)
    part(d,6*s,23.5,.6,3,.8,iron)
    part(d,3*s,24.4,4,.7,2,cyan)
   }
  }
  for(const u of [-6,0,6]){
   part(245,u,18.5,1,22,1,iron)
   part(245,u,7.6,2,1.2,2,brass)
   part(245,u,6.8,1.6,.5,1.6,cyan)
  }
 }else if(chapter===6){
  // Copper rooftop observatories with antenna masts and two high skywalks.
  posts(262,10,iron)
  for(const s of sides){
   part(262,8*s,10.3,1.5,.8,1.5,red)
   for(let i=0;i<5;i++){
    const size=1.6-i*.2
    part(261-i*2,8*s,9-i*.4,size,size,2,i%2?cream:red)
   }
  }
  for(const s of sides)for(let i=0;i<5;i++){
   const d=121+33*i,h=i%2?24:12+5*((i+1+s)%3)
   part(d,67*s,h/2-1,23,h+2,26,0x764555)
   for(let k=0;k<4;k++){
    const y=h-2-k*3
    part(d,55.4*s,y,.4,1.1,23,k%2?0xffbd75:0xffe8ba)
   }
   for(const z of [-10,0,10])part(d+z,55*s,h/2,1.5,h,1.5,iron)
   part(d,67*s,h,27,1.6,29,cream)
   part(d,67*s,h+1.2,25,1,27,brass)
   for(let k=0;k<4;k++){
    const w=18-k*k
    part(d,67*s,h+2.7+2*k,w,2,w,0x327782)
   }
   part(d,67*s,h+13,.6,7,.6,iron)
   part(d,67*s,h+16.5,1.2,1.2,1.2,red)
   if(i%2&&s===1){
    part(d,0,22,112,2,8,iron)
    part(d,0,24,112,2,6,0x407e94)
    part(d,0,25.2,112,.5,8,brass)
    for(let u=-50;u<=50;u+=10)part(d,u,24,.6,2,6.2,cream)
   }
  }
 }
}
