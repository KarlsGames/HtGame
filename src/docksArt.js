export function docksArt(part,chapter){
 const iron=0x23374a,rust=0xcf4829,gold=0xffb62d,cream=0xfff0c7,ice=0x70eeff
 const sides=[-1,1]
 if(chapter===7){
  // Stacked freight and a pair of overhead container rails.
  const colors=[rust,0x216778,0xeeae38,0x2b455f,0x368d82]
  for(const s of sides){
   part(190,62*s,1,18,4,174,iron)
   for(let i=0;i<8;i++){
    const d=117+i*21
    for(let j=0;j<2+(i+2*s+5)%4;j++){
     part(d,59*s,6.5+j*7,11,7,20,colors[(i+j*2+3*s+5)%5])
     for(const t of [-8,0,8])part(d+t,53.4*s,6.5+j*7,.4,6.9,.5,iron)
    }
   }
   part(263,8*s,5,.9,12,.9,iron)
  }
  part(263,0,11,17,1,2,gold)
  part(224,0,24,122,2,3,iron)
  for(const s of sides){
   part(224,59*s,11,4,24,5,gold)
   part(224,6*s,17,1,12,1,gold)
   part(243,6*s,11,1,1,46,iron)
   for(const d of [229,248]){
    part(d,6*s,8.6,4,4,13,s<0?rust:0x258fa4)
    for(let i=-5;i<=5;i+=2)part(d+i,3.95*s,8.6,.2,3.8,.45,cream)
    for(const u of [5,7])part(d+6.55,u*s,8.6,.26,3.6,.2,iron)
   }
  }
 }else if(chapter===8){
  // An exposed hull in dry dock. The second berth holds its empty rib frame.
  for(const s of sides){
   part(190,68*s,1,30,4,170,iron)
   for(let i=0;i<14;i++){
    const d=117+i*11
    part(d,69*s,5,27,4,3,rust)
    if(s>0)for(let j=0;j<3;j++)part(d,(64-4*j)*s,10+j*6,5,6,2,j===1?gold:cream)
    else part(d,-56,10,4,6,2,gold)
   }
  }
  for(let i=0;i<5;i++)part(186,-70,9+i*4,7+i*5,4,104+i*8,i<3?rust:iron)
  part(186,-70,28,27,2,136,iron)
  part(186,-70,29.6,30,1.2,136,cream)
  for(let i=0;i<21;i++)part(124+i*6,-56.4,26,1,1.4,2,cream)
  for(let i=0;i<3;i++){
   part(176,-70,32+i*4,23,4,52-i*8,cream)
   part(176,-58.4,33+i*4,.4,1.5,50-i*8,iron)
  }
  for(const d of [164,185]){
   part(d,-70,46,8,8,8,rust)
   part(d,-70,50.5,9,1,9,iron)
  }
  for(const s of sides){
   part(263,8*s,4,1,10,1,iron)
   part(263,7*s,8,2,1,1,gold)
   part(263,6*s,7,.5,1,1,ice)
  }
  part(263,0,9,17,.8,1.2,cream)
 }else if(chapter===9){
  // Three gantries carry hooks at different positions along the skyline.
  for(const [d,x,h] of [[132,-24,33],[178,31,28],[233,0,27]]){
   for(const s of sides){
    part(d,62*s,2,18,6,29,iron)
    for(const t of [-7,7]){
     part(d+t,60*s,(h+5)/2,5,h-5,4,gold)
     for(let y=7;y<h;y+=6)part(d+t,60*s,y,5.2,2,4.2,iron)
     part(d+t,0,h,127,2,3,rust)
    }
    part(d,60*s,h-2,7,3,19,iron)
    part(d,60*s,h+2,7,2,19,gold)
   }
   for(let k=-56;k<=56;k+=8)part(d,k,h,1.2,1,13,gold)
   part(d,x,h-2,12,3,19,iron)
   part(d,x,h-4,9,2,9,gold)
  }
  for(const s of sides){
   part(233,s*3,18,.28,10,.3,iron)
   part(233,s*4,10.5,1.25,4,2,gold)
   part(233,s*3,8.5,3,1,2,iron)
   part(233,s*2,9,1,1,2,cream)
  }
  part(233,0,13,10,2,3,gold)
  for(let i=-4;i<=4;i+=2)part(234.6,i,13,1,2,.3,iron)
 }else if(chapter===10){
  // Eroded overhangs break into shards around a strip of open sky.
  const rocks=[0x223247,0x31536a,0x3f6370,0x364959]
  for(const s of sides)for(let i=0;i<16;i++){
   const d=112+i*10,h=24+(i*7+s+2)%11
   part(d,66*s,(h-1)/2,24,h+1,14,rocks[i%4])
   part(d,57*s,4,8,10,8,rocks[(i+2)%4])
   part(d,53.4*s,7,.5,.6,8,ice)
   if(i>13||i%5===1)continue
   const span=34+(i*3+s+1)%19
   part(d,(56-span/2)*s,h,span,5,12,rocks[(i+1)%4])
  }
  part(228,0,29,120,9,50,rocks[0])
  for(let i=0;i<10;i++){
   const d=205+i*5
   for(const s of sides){
    const height=8+(i*7+s+2)%9,u=s*(3+i%4)
    part(d,u,25-height/2,5,height,5,rocks[i%4])
    part(d,u,24-height,2.4,2.4,2,i%3?rocks[(i+1)%4]:ice)
   }
  }
 }else if(chapter===11){
  // Two lantern rooms with spiral external galleries and a shared optical bridge.
  for(const s of sides){
   const d=s<0?202:151
   for(let i=0;i<8;i++){
    const w=22-i
    part(d,66*s,2+i*6,w,6,w,i%2?cream:rust)
    const a=i*Math.PI/2
    part(d+Math.cos(a)*w/2,66*s+Math.sin(a)*w/2,4+i*6,4,1,4,iron)
   }
   part(d,66*s,48,25,2,25,iron)
   part(d,66*s,53,15,8,15,0xffdd6f)
   for(let j=-8;j<=8;j+=4)part(d+j,58*s,53,.7,8,.7,iron)
   for(let j=0;j<5;j++)part(d,66*s,58+j*2,21-j*4,2,21-j*4,rust)
   part(180,65*s,11,6,24,105,0x456678)
   for(let j=0;j<12;j++)part(137+j*8,61.8*s,17,.55,6,3,cream)
  }
  part(228,0,23,135,3,6,iron)
  for(const s of sides)part(228,6*s,19,1,8,1,gold)
  for(let i=0;i<18;i++){
   const a=i*Math.PI/9
   part(228,6*Math.sin(a),14+6*Math.cos(a),2.3,2.3,3,gold)
   part(229,4.5*Math.sin(a),14+4.5*Math.cos(a),1.6,1.6,2,cream)
  }
  part(228,0,14,1,10,1,iron)
  part(228,0,14,11,1,1,iron)
  part(229,0,14,4,4,2,ice)
 }else if(chapter===12){
  // Staggered silver fins and suspended, nested mirror frames.
  for(const s of sides)for(let i=0;i<13;i++){
   const d=115+13*i,h=18+(i*5+2)%17,u=(56+i%3*2)*s
   part(d,u,h/2-1,5,h,12,iron)
   part(d,u-2.6*s,h/2-1,.3,h-3,10,i%2?0x79afde:0x986ab2)
   part(d,u-2.8*s,h/2+2,.2,h-11,1,ice)
   part(d,u,h-1,6,.6,13,cream)
  }
  for(const d of [210,229,248]){
   part(d,0,23,119,2,4,iron)
   for(const s of sides){
    part(d,58*s,11,6,24,3,iron)
    part(d,7*s,15,1,14,1,0xd1b8ed)
    part(d,7*s,11,.4,6,1.2,ice)
   }
   for(let i=0;i<3;i++){
    const w=15-4*i
    for(const s of sides){
     part(d,(w-1)*s/2,14,.8,w,.8,cream)
     part(d,0,14+(w-1)*s/2,w,.8,.8,i%2?ice:0x9762ca)
    }
   }
   part(d-.5,0,14,14,.5,.5,iron)
   part(d,0,14,5.5,5.5,.6,0x5f85bc)
   part(d+.35,0,14,.6,5.5,.2,ice)
  }
 }
}
