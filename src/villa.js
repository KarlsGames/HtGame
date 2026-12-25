export function villa({panel:P,column:C}){
 const ivory=0xffebc9,white=0xfff8e5,trim=0x66402d,wood=0xad5930,iron=0x253944,sea=0x52a6af,pi=Math.PI/2,flat=[pi,0,0]
 const detail=(x,y,z,w,h,d,c,r=0,s=1)=>P(x,y,z,w,h,d,c,r,'detail',s)
 const slab=(x,y,z,w,d,t,c)=>P(x,y,z,w,d,t,c,flat,'floor',.93)
 slab(-2,3.25,0,10,9,.26,0xe7cfae)
 slab(6,3.25,0,2,9,.26,0xe7cfae)
 for(let z of [-3.6,3.6])slab(4,3.25,z,2,1.8,.26,0xe7cfae)
 slab(0,3.25,5.65,8,2.3,.26,white)
 for(let i=0;i<17;i++){
  let z=2.7-(i+.5)*5.4/17,y=(i+1)*3.38/17
  P(4,y-.103,z,1.88,.206,.33,wood,0,'wall',.62)
  detail(3.11,y+.42,z,.057,.92,.058,iron)
 }
 detail(3.11,2.65,0,6.37,.095,.12,trim,[0,pi,Math.atan(3.38/5.4),'YXZ'])
 for(let base of [0,3.38]){
  function face(x,z,r,sections){
   let l=-sections.reduce((a,b)=>a+b[0],0)/2
   for(let [w,kind] of sections){
    let u=l+w/2;l+=w
    function part(dx,y,dz,W,H,D,c=ivory,t='wall',s=.72){
     P(x+(u+dx)*Math.cos(r)+dz*Math.sin(r),base+y,z-(u+dx)*Math.sin(r)+dz*Math.cos(r),W,H,D,c,r,t,s)
    }
    if(!kind){part(0,1.56,0,w,3.12,.24);continue}
    let sill=kind===1?.72:0,top=2.58
    if(sill)part(0,.36,0,w,.72,.24)
    part(0,2.85,0,w,.54,.24)
    let h=top-sill,y=sill+h/2
    for(let dx of [-1,1])part(dx*(w/2-.055),y,.02,.11,h,.21,trim,'detail')
    for(let yy of [sill+.05,top-.05])part(0,yy,.02,w-.22,.1,.2,trim,'detail')
    if(kind===2){
     for(let i=0;i<8;i++)part((i-3.5)*(w-.22)/8,y,0,(w-.22)/8-.009,h-.2,.11,i%2?wood:0x994827,'detail')
     part(.48,1.24,.106,.065,.65,.1,0xffbf55,'detail')
    }else{
     part(0,y,0,w-.22,h-.2,.032,sea,'glass',.46)
     part(0,y,.06,.062,h-.2,.075,iron,'detail')
     part(0,top-.56,.062,w-.22,.055,.07,iron,'detail')
     if(sill)part(0,sill-.045,.163,w+.32,.1,.23,white,'detail')
    }
    part(0,top+.04,.148,w+.34,.115,.19,white,'detail')
   }
  }
  face(0,4.38,0,[[1.1],[2.45,1],[2.25],[2.4,base?3:2],[2.25],[2.45,1],[1.1]])
  face(0,-4.38,Math.PI,[[1.5],[2,1],[2],[3,3],[2],[2,1],[1.5]])
  for(let side of [-1,1]){
   face(6.88*side,0,side*pi,[[1.13],[2,1],[2.26],[2,1],[1.13]])
   detail(6.92*side,base+3.01,0,9,.21,.28,white,pi)
   detail(0,base+3.01,side*4.45,14,.21,.24,white)
   detail(0,base+.17,side*4.45,14,.3,.17,0xd6b796)
  }
  for(let z of [-3.1,2.99])P(-2,base+1.56,z,2.5,3.12,.16,ivory,pi)
  // Living room
  for(let i=-1;i<=1;i++){
   detail(-4.54+i,base+.29,-2.33,.99,.54,1.06,0x297373)
   detail(-4.54+i,base+.8,-2.71,.99,.52,.29,0x3c8884)
  }
  for(let x of [-6.15,-2.93])detail(x,base+.39,-2.33,.22,.78,1.06,0x246463)
  detail(-4.54,base+.46,-.42,2.13,.13,1,wood,0,.52)
  for(let x of [-5.38,-3.7])for(let z of [-.75,-.09])detail(x,base+.2,z,.12,.4,.12,trim)
  detail(-4.5,base+.018,0,3.66,3.1,.034,0xc36b43,flat,.68)
  for(let i=0;i<4;i++)detail(.55,base+.45+i*.9, -3.91,2.44,.13,.65,wood)
  for(let x of [-.72,1.82])detail(x,base+1.53,-3.91,.13,3.06,.65,trim)
 }
 for(let x of [-3.53,3.53]){
  for(let i=0;i<6;i++)C(x,.36+(i+.5)*.4,6.34,.221,.4,white)
  for(let y of [.18,2.94])C(x,y,6.34,.335,.36,ivory)
  for(let y of [.34,2.78])C(x,y,6.34,.27,.09,white)
 }
 for(let i=0;i<=24;i++)detail(-3.9+i*7.8/24,3.89,6.7,.048,1.02,.048,iron)
 for(let y of [3.55,4.37]){
  detail(0,y,6.7,7.92,.07,.09,iron)
  for(let x of [-3.9,3.9])detail(x,y,5.6,2.2,.07,.09,iron,pi)
 }
 for(let x of [-3.9,3.9])for(let i=1;i<=6;i++)detail(x,3.89,6.7-i*.33,.048,1.02,.048,iron)
 for(let sign of [-1,1]){
  P(sign*6.88,7.49,0,9,1.98,.24,ivory,pi,'wall',.8,true)
  let theta=Math.atan(.44),len=5.15/Math.cos(theta),r=[sign*(pi+theta),0,0]
  // Local y runs from ridge to eave
  P(0,8.55-5.15*.22,sign*2.575,15.2,len,.19,0xbb4f2b,r,'roof',.94)
  for(let j=1;j<=14;j++){
   let z=j*5.15/14
   P(0,8.65-z*.44,sign*(z+.04),15.22,.07,.064,0xdc7040,r,'detail',1.5)
  }
  detail(0,6.21,sign*5.14,15.24,.24,.16,trim)
  for(let x of [-7.55,7.55])detail(x,7.36,sign*2.575,.14,len,.31,trim,r)
 }
 detail(0,8.69,0,15.25,.19,.23,0xd06135)
 P(-5.4,7.71,-1.6,.87,2.42,.86,0xc5815a,0,'detail')
 detail(-5.4,8.99,-1.6,1.03,.16,1.03,trim)
}
