import * as T from 'three'

// 砲塔可掛在各建築朝向玩家的正面牆（z 約 3 至 5）。
export function landmark(h,index){
 const {panel:P}=h, pi=Math.PI/2, flat=[pi,0,0]
 const concrete=0x9b9b8c, dark=0x34434a, steel=0x536a70, rust=0xb05c3d, white=0xd9ddd1, red=0xb94d3c, glass=0x71b8c1, yellow=0xe3b443
 const wall=(x,y,z,w,ht,c=concrete,size=.43)=>P(x,y,z,w,ht,.24,c,0,'wall',size)
 const side=(x,y,z,w,ht,c=concrete,size=.43)=>P(x,y,z,w,ht,.24,c,pi,'wall',size)
 const detail=(x,y,z,w,ht,d,c=dark,r=0,size=.8)=>P(x,y,z,w,ht,d,c,r,'detail',size)
 const building=(x,z,w,d,height,c=concrete)=>{
  wall(x,height/2,z+d/2,w,height,c);wall(x,height/2,z-d/2,w,height,c)
  side(x-w/2,height/2,z,d,height,c);side(x+w/2,height/2,z,d,height,c)
 }
 const window=(x,y,z,w=1.4)=>{
  detail(x,y,z+.13,w+.18,1.03,.12,dark)
  P(x,y,z+.22,w,.85,.07,glass,0,'glass',.42)
  detail(x,y,z+.27,.07,.9,.08,white)
  detail(x,y+.46,z+.27,w+.1,.08,.08,white)
 }
 const stripe=(x,y,z,w,c=yellow)=>detail(x,y,z,w,.14,.12,c)
 const door=(x,z)=>{detail(x,1.1,z,1.3,2.2,.18,dark);detail(x,1.1,z+.12,1.05,1.95,.09,steel);detail(x+.35,1,z+.19,.1,.24,.08,yellow)}
 const parapet=(x,z,w,y)=>{detail(x,y+.18,z,w,.36,.22,dark);detail(x,y+.4,z,w,.08,.3,white)}
 if(index===0){
  wall(-16,4.6,2,8,1.2,rust,.6)
  stripe(-16,4.65,2.14,8)
  for(const x of [-20.3,-11.7])wall(x,2,2,.6,4,steel,.6)
  for(const x of [-23,-9]){
   wall(x,2,-38,3,4,steel,.65)
   stripe(x,3.6,-37.86,3)
  }
  building(-5,0,7,5,3.4); for(let x of [-7,-5,-3])window(x,2,2.54,1.3)
  stripe(-5,3,2.67,6.8,red);parapet(-5,2.5,7.2,3.4);door(-8,2.65)
  building(6,-.4,5,4,3,steel);for(let x of [4.6,7.2])window(x,1.8,1.64,1.4)
  door(6,1.75);parapet(6,1.6,5,3)
  for(let x of [-1.2,1.2]){wall(x,1.6,-2.8,.35,3.2,white,.35);stripe(x,2.1,-2.65,.4,red)}
  wall(0,3.55,-2.8,3, .7,dark,.35);stripe(0,3.65,-2.65,2.8,yellow)
  for(let x of [-8,8]){wall(x,1.25,-4.5,3,2.5,concrete);detail(x,2.65,-4.5,3.2,.3,.5,steel)}
  for(let x of [-9,-8,-7,7,8,9])detail(x,1,-4.38,.1,1.7,.1,yellow)
 }else if(index===2){
  for(let x of [-7,7]){building(x,0,5,5,3,steel);for(let z of [-2.53,2.53])for(let j=-4;j<=4;j++)detail(x+j*.48,1.5,z+(z>0?.13:-.13),.09,2.9,.12,j%2?dark:rust)}
  for(let x of [-7,7]){wall(x,4.1,0,4.8,2.2,rust);for(let j=-4;j<=4;j++)detail(x+j*.48,4.1,.15,.06,2.1,.1,dark)}
  for(let x of [-4.3,4.3]){wall(x,3.5,-3.5,.7,7,yellow,.4);detail(x,3.5,-3.3,.12,6.8,.12,dark)}
  wall(0,3.5,-3.5,.4,7,yellow,.4);wall(0,7.15,-3.5,9.3,.45,yellow,.4)
  wall(0,4.35,-3.5,2.8,2.3,red,.4)
  for(let x of [-1.1,1.1])detail(x,6,-3.48,.1,1.2,.14,dark)
  for(let x of [-7,7]){for(let j=-4;j<=4;j++)detail(x+j*.48,4.1,.15,.09,2.1,.14,dark);stripe(x,3.1,2.67,4.8,yellow)}
 }else if(index===3){
  for(let i=0;i<6;i++){let y=i*1.2; for(let z of [-1.6,1.6])wall(-5,y+.6,z,3.2,1.2,i%2?red:white);for(let x of [-6.6,-3.4])side(x,y+.6,0,3.2,1.2,i%2?red:white)}
  for(let x of [-6.6,-3.4])wall(x,8,-1.6,.3,1.6,dark,.3)
  wall(-5,8.8,-1.6,3.5,.3,dark,.35);P(-5,8,-1.6,2.9,1.2,.08,glass,0,'glass',.4)
  for(let x of [-6.6,-3.4])wall(x,8,1.6,.3,1.6,dark,.3)
  wall(-5,8.8,1.6,3.5,.3,dark,.35)
  P(-5,8,1.6,2.9,1.2,.08,glass,0,'glass',.4)
  detail(-5,8.05,1.7,1.25,.8,.14,0xffdd76)
  detail(-5,9.02,0,3.9,3.9,.25,red,flat)
  building(5,0,6,4.8,3,white);for(let x of [3,5,7])window(x,1.7,2.44,1.2)
  stripe(5,2.8,2.6,5.8,red);door(5,2.55);parapet(5,2.4,6,3)
  for(let x of [3.2,6.8]){wall(x,2.5,-1.4,.18,5,dark,.25);detail(x,5.08,-1.4,.5,.18,.5,white)}
 }else if(index===4){
  for(let x of [-7,0,7]){wall(x,2,-2.8,1.2,4,concrete);wall(x,5.7,-2.8,1.2,3.4,concrete)}
  for(let y of [4.1,7.55]){wall(0,y,-2.8,19,.4,steel,.55);stripe(0,y+.25,-2.65,19,yellow)}
  for(let x of [-8,8]){building(x,2.5,4,5,3,concrete);window(x,1.8,5.04,2);door(x+1.2,5.15);parapet(x,5,4,3)}
  for(let y of [4.1,7.55])detail(0,y,-2.8,19,2,.22,dark,flat)
  for(let x of [-5,-2.5,2.5,5]){wall(x,1.5,3.2,.25,3,steel,.3);P(x,1.5,3.2,2.35,3,.08,glass,0,'glass',.45)}
 }else if(index===5){
  building(0,-.4,14,7,4,concrete);P(0,4.05,-.4,14,7,.2,steel,flat,'roof',.65);for(let x of [-5,-2,2,5])window(x,2.2,3.14,1.8)
  stripe(0,3.6,3.18,13.7,yellow);for(let x of [-6.8,6.8])wall(x,5,-.4,.5,2,steel)
  wall(0,5.9,-.4,14,.3,steel,.4);wall(0,4.65,-.4,14,.25,steel,.4)
  for(let x of [-4.5,0,4.5]){wall(x,3,-.4,.24,6,steel,.3)}
  for(let x of [-8.5,8.5]){wall(x,3,-3.8,.45,6,steel,.35);wall(x,6.1,-3.8,1.6,.25,steel,.35)}
  door(0,3.25);parapet(0,3.1,14,4)
  for(let x of [-1,1])detail(x,4.17,0,.22,3,.1,white,flat)
  detail(0,4.17,0,2.2,.22,.1,white,flat)
 }
}

export function proxy(index){
 const boxes=[],box=(...args)=>boxes.push(args)
 const grey=0x8d9a95, dark=0x40545a, red=0xb4503f, white=0xd9ddd2
 if(index===0){box(-5,1.7,0,7,3.4,5,grey);box(6,1.5,0,5,3,4,dark);box(0,3.5,-2.8,4,.6,.5,red)}
 if(index===1){box(0,3.3,0,14,6.6,9,0xe7d3ad);box(0,7,0,15,1,10,red)}
 if(index===2){for(let x of [-7,7]){box(x,2.5,0,5,5,5,red);box(x*.6,3.5,-3.5,.7,7,.7,0xe3b443)}box(0,7,-3.5,9,.6,.7,0xe3b443)}
 if(index===3){for(let i=0;i<6;i++)box(-5,i*1.2+.6,0,3.2,1.2,3.2,i%2?red:white);box(5,1.5,0,6,3,5,white)}
 if(index===4){for(let x of [-7,0,7])box(x,3.5,-2.8,1.2,7,1.2,grey);for(let y of [4,7.5])box(0,y,-2.8,19,.5,2,dark)}
 if(index===5){box(0,2,0,14,4,7,grey);for(let x of [-8,8])box(x,3,-3,.5,6,.5,dark);box(0,5.8,0,14,.3,.5,dark)}
 const g=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial(),boxes.length)
 boxes.forEach(([x,y,z,w,h,d,c],i)=>{
  g.setMatrixAt(i,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z))
  g.setColorAt(i,new T.Color(c))
 })
 return g
}


