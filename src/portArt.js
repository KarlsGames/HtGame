export function portArt(part,chapter,paint,side){
 const region=Math.floor((chapter-1)/3)
 const stone=0xf4ddb0,slate=0x304558,brass=0xf2b54a
 const roof=[0xb54b34,0x28727e,0x813e34,0x386089,0x696167,0x572f48][region]
 const plaster=[0xffefd2,0xf0b583,0xe8cfad,0xffdbac,0xa2caca]
 // A lower arcade follows the quay, with a second roofline behind it.
 for(const s of [-1,1]){
  part(199.5,48.5*s,4,1,8,150,slate,true)
  for(let i=0;i<6;i++){
   const d=137+i*25,k=i*7+chapter*3+s
   const h=10+(k%5)*2+region
   const facade=region===5?0x817787:plaster[(k+i)%5]
   part(d,55*s,(h-1)/2,14,h+1,23,facade)
   part(d,54*s,h+.3,17,.6,24,stone)
   part(d,55*s,h+1.1,14,1,23,roof)
   const high=h+4+(k%3)*5
   part(d-3,69*s,(high-1)/2,13,high+1,16,plaster[k%5])
   part(d-3,69*s,high+.6,14,1.2,17,roof)
   part(d,47*s,-.5,5,1,25,slate,true)
   part(d,47*s,7.1,5,.6,24,stone)
   for(const offset of [-8,0,8]){
    const z=d+offset
    part(z,47.95*s,3.3,.2,6.6,6,slate,true)
    part(z,46.8*s,6.6,2.6,.8,8,facade)
    part(z,47.85*s,h-1.7,.4,2.5,2.1,region>=4?0xffdf88:slate)
    if(region===1||region===2)part(z,46.8*s,h-2.9,2.6,.25,5,paint)
   }
   for(const offset of [-12,-4,4,12]){
    part(d+offset,45.7*s,3.2,1.4,6.4,1.4,stone,true)
    part(d+offset,45.7*s,6.1,2.1,.8,3.6,stone)
   }
   if(region===5){
    for(const offset of [-9,-3,3,9])part(d+offset,49*s,h+2.5,2,1.8,3,slate)
   }else{
    part(d,55*s,h+2.1,10,1,20,roof)
    part(d+7,53*s,h+3,1.7,3,1.7,facade)
   }
  }
 }
 // Two different silhouettes identify opposite banks even from the upper walk.
 function tier(d,u,y,h,size,color){
  part(d,u,y+h/2,size,h,size,color)
 }
 const u=38*side
 tier(220,u,-1,5,6,slate)
 for(let i=0;i<5;i++){
  const w=5.4-i*.46
  tier(220,u,4+i*3,3,w,i%2?0xd34630:stone)
  part(220,u-side*w/2,5.5+i*3,.15,1.5,.65,slate)
 }
 tier(220,u,19,.75,5.8,slate)
 tier(220,u,19.75,.35,6,paint)
 tier(220,u,20.1,3,3.8,0xfff6a3)
 for(const x of [-2,2])for(const z of [-2,2])part(220+z,u+x,21.6,.28,3,.28,slate)
 tier(220,u,23.1,.55,5.6,slate)
 for(let i=0;i<3;i++)tier(220,u,23.65+i*.6,.6,4.6-i*1.3,0xc74732)
 tier(220,u,25.45,2,.2,brass)
 part(220.8,u,26.8,.12,.9,1.6,paint)

 tier(150,-u,-1,4,6,slate)
 tier(150,-u,3,10,5,stone)
 tier(150,-u,13,.6,6,roof)
 for(const x of [-2,2])for(const z of [-2,2])part(150+z,-u+x,16.1,.85,5,.85,stone)
 tier(150,-u,18.6,.7,6,stone)
 tier(150,-u,15.5,3.1,1.6,brass)
 tier(150,-u,15,.5,2.6,brass)
 tier(150,-u,14.5,.5,.5,slate)
 for(let i=0;i<5;i++)tier(150,-u,19.3+i,1,5.6-i,roof)
 tier(150,-u,24.3,1.2,.6,brass)
}
