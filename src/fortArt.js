// Scenery uses the same longitudinal / lateral axes as the playable route.
export function fortArt(part,chapter){
 const iron=0x283346,steel=0x50657b,snow=0xf4e9cd,amber=0xffad26,red=0xe34035
 const cyan=0x4ef9ff,mint=0x54ffc2,navy=0x12273c
 const sides=[-1,1]
 function post(d,u,w,l,top,c){
  part(d,u,(top-1)/2,w,top+1,l,c)
 }
 if(chapter===13){
  // Checkered starting gantry and a wind farm with differently clocked rotors.
  for(const s of sides){
   post(261,s*8,1,1.6,9,iron)
   for(let i=0;i<4;i++)part(261,s*8,1+i*1.5,1,.55,1.65,amber)
   for(let i=0;i<4;i++){
    const d=122+i*40+(s+1)*6,u=s*(66+i%2*6),y=23+((i+s+1)%3)*4
    post(d,u,5,5,5,steel)
    post(d,u,1.8,2,y,snow)
    part(d,u,y,3,3,6,iron)
    part(d+3,u,y,2.6,2.6,1.6,amber)
    for(let k=0;k<3;k++){
     const a=i*1.7+s+k*2*Math.PI/3
     for(let j=1;j<=8;j++)part(d+3,u+j*1.3*Math.cos(a),y+j*1.3*Math.sin(a),1.45,1.45,.7,j>6?red:snow)
    }
   }
  }
  part(261,0,8,17.5,2.5,1.8,iron)
  for(let i=-8;i<=8;i++)for(let j=0;j<2;j++)if((i+j)%2)part(262,i,7.55+j,1,1,.25,snow)
  for(const u of [-4,0,4])part(261,u,6.45,2.6,.6,1,mint)
 }else if(chapter===14){
  // The two ends of a severed viaduct sag away from the towers.
  for(const s of sides){
   const d=216+s*4
   for(const z of [-5,5]){
    post(d+z,s*59,6,4,41,steel)
    part(d+z,s*59,41,7,5,5,amber)
    for(let i=0;i<9;i++){
     const u=s*(55-5*i),y=39-1.55*i
     part(d+z,u,y,5.4,1.7,.6,iron)
     part(d+z,u,(y+26)/2,.45,y-25,.45,iron)
    }
   }
   part(d,s*38,25,64,2.5,15,steel)
   part(d,s*38,26.4,64,.5,15.2,iron)
   for(let i=0;i<12;i++){
    part(d+7.6,s*(10+i*5),25,3,1,.4,i%2?amber:iron)
    part(d-6+i,s*(6-i%4*.7),24.3,3+i%4*1.4,2,1,steel)
   }
   for(let i=0;i<6;i++){
    const start=113+i*28,h=4+((i*7+(s+1)*3)%17)
    post(start,64*s,8,9,h,steel)
    part(start,64*s,h,20,3,20,iron)
    part(start,64*s,h+1.6,20,.4,18,amber)
    for(const offset of [-6,0,6])part(start+offset,56*s,h+3,1,5+i%3,1,iron)
   }
  }
 }else if(chapter===15){
  // Deep concrete pier caps and the twin suspension spans.
  for(const d of [138,208]){
   part(d,0,23,136,4,12,steel)
   part(d,0,25.3,136,.6,12,amber)
   part(d,0,23.1,40,4.2,12.4,iron)
   for(const s of sides){
    for(const u of [56,66])post(d,s*u,6,10,46,snow)
    part(d,s*61,45,18,4,12,iron)
    part(d,s*61,47.2,17,.5,12,red)
    for(let j=0;j<11;j++){
     const y=44-j*1.7
     part(d,s*(54-j*5),y,5.3,2,1.6,amber)
     part(d,s*(54-j*5),(y+25)/2,.55,y-25,1,iron)
    }
    for(const x of [-15,15]){
     post(d+x,60*s,12,10,13,steel)
     for(const y of [2,5,8,11])part(d+x,60*s,y,13,1.5,11,iron)
     part(d+x,60*s,13,14,2,12,amber)
    }
   }
  }
 }else if(chapter===16){
  // Fortified gatehouse with teeth, followed by red-bannered watchtowers.
  for(const s of sides){
   post(261,s*8,1,2,11,iron)
   part(194,65*s,6,15,14,172,0x877d73)
   for(let i=0;i<34;i++)part(111+i*5,s*59,14,4,2,3,0xb39d82)
   for(const d of [124,169,214,259]){
    post(d,s*63,17,18,24,steel)
    part(d,s*63,24,20,3,21,iron)
    part(d,s*63,25.6,19,.6,20,amber)
    for(const x of [-8,-4,0,4,8]){
     part(d+x,s*55,27,4,3,2.6,iron)
     part(d+x,s*54.5,20,.4,1.6,2,navy)
    }
    part(d,s*54.5,20.5,1.4,.6,7,amber)
    part(d,s*54,13,.5,15,6,red)
    part(d,s*53.6,13,.4,6,1.4,amber)
    part(d,s*53.6,15,.4,1.5,4,amber)
   }
  }
  part(261,0,9.5,17.6,3.5,2,iron)
  for(let u=-8;u<=8;u+=2)part(261,u,7.2,.8,2,1.5,steel)
  part(262,0,9,4,3,.65,red)
  part(262.5,0,9,.9,2.5,.4,amber)
  part(262.5,0,9.5,3,.6,.4,amber)
 }else if(chapter===17){
  // Suspended containment rings centered on the approach axis.
  const violet=0x9e6bfa
  for(const s of sides){
   for(const d of [115,149,184,230]){
    post(d,s*61,14,13,32,navy)
    part(d,s*54,15,.6,29,4,violet)
    for(let j=0;j<8;j++){
     part(d,s*61,j*4,15,1.3,16,steel)
     part(d,s*61,j*4+1,15,.45,16,cyan)
    }
    part(d,s*61,32,16,2,17,iron)
    part(d,s*61,34,7,2,7,violet)
   }
   part(184,s*34,34,62,4,6,iron)
   part(184,s*34,34,62,1,6.5,cyan)
  }
  for(const [r,size,color] of [[11,2.6,steel],[8,1.8,violet],[5,1.3,cyan]]){
   for(let i=0;i<32;i++){
    const a=i*Math.PI/16
    part(186,r*Math.cos(a),34+r*Math.sin(a),size,size,7,i%8?color:snow)
   }
  }
  part(187,0,34,6,6,8,snow)
  part(191,0,34,4,4,2,cyan)
 }else if(chapter===18){
  // Rescue helipads, flight deck and an outbound rotorcraft.
  for(const s of sides){
   for(const d of [130,185,240]){
    post(d,s*68,25,50,4,navy)
    part(d,s*68,4,29,1,53,steel)
    for(let j=0;j<10;j++)part(d-23+j*5,s*54,4.65,.6,.3,3,mint)
    if(s<0){
     part(d,s*70,9,15,9,27,snow)
     part(d,s*70,13,17,3,28,navy)
     part(d,s*70,15,18,1,30,steel)
     part(d,s*70,19,1,9,1,snow)
     part(d,s*70,22,1,1,9,mint)
     part(d,s*62,9,.6,6,2,red)
     part(d,s*62,9,.6,2,6,red)
    }else{
     part(d,s*68,4.6,12,.2,2,snow)
     for(const u of [62,74])part(d,u,4.6,2,.2,12,snow)
    }
   }
   post(261,s*8,1,1,8,iron)
  }
  part(261,0,7.5,17,2.7,1,0x107765)
  for(const s of sides)for(let j=0;j<5;j++)part(261.6,s*j*.65,8.45-j*.42,.75,.5,.3,snow)
  for(const [d,u,y] of [[204,8,26],[185,67,8],[130,69,8]]){
   part(d,u,y,6,4,12,snow)
   part(d-5,u,y,5,3,5,navy)
   part(d+10,u,y+1,2,2,10,amber)
   part(d+15,u,y+2,1,5,2,iron)
   part(d,u,y+3,1,3,1,iron)
   part(d,u,y+4,24,.35,1,navy)
   part(d,u,y+4,1,.35,24,navy)
   part(d+6,u,y,3,3,.5,red)
   for(const s of sides){
    part(d,u+s*2,y-2.8,.5,2,.5,iron)
    part(d,u+s*2,y-3.5,.5,.5,10,iron)
   }
  }
 }
}
