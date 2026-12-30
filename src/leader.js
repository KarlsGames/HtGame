import {V} from './fracture'
import {articulate} from './leaderModel'
import {arrive} from './leaderSequence'

const moves=[null,'閘線掃射','逐浪連射','車道轟炸','花瓣散射','水道突刺','蜂群夾擊','電軌點射','雙岸砲擊','吊架重砲','洞穴回音','旋光掃射','鏡面狙擊','側風衝鋒','斷橋爆破','穿橋衝鋒','城垛齊射','核心封環','撤離截擊']
const alternate={1:'交錯砲火',6:'蜂巢封鎖',9:'十字落砲',15:'橋心封鎖',17:'核心崩裂'}

export function prepare(b){
 const n=b.command
 b.alt=!!alternate[n]&&b.move===moves[n]
 b.move=b.alt?alternate[n]:moves[n]
 b.rushing=n===5||n===13||n===15&&!b.alt
 // Pure bombardments give a dodge window at impact, not at launch.
 if(b.alt)b.direct=n===15||n!==6&&b.rage
 else b.direct=n===9?b.rage:![3,14,17].includes(n)
 b.cd=b.rushing?1.25:b.spec.tier===2?1.1:.95
 b.windup=b.cd
}

// lookAt resets the body every frame. Only pose the model, never shift its hitbox.
export function telegraph(b,time){
 const {m,command:n}=b
 const t=b.lock?Math.min(1,1-b.cd/b.windup):0
 const load=Math.sin(t*Math.PI/2)
 if(b.arrivedAt!==undefined){
  if(b.cold>time)return
  for(const a of m.joints)a.rotation.set(0,0,0)
  if(b.lock||b.stun>time){
   for(const a of m.joints)a.position.y=0
   b.arrivedAt=undefined
  }
 }
 articulate(b,time,load)
 m.ring.scale.setScalar(1)
 m.ring.position.z=-.28
 m.eye.scale.setScalar(1+load*.7)
 if(b.arrivedAt!==undefined)arrive(b,time)
 if(!b.lock){
  if(b.cold<=time&&b.stun<=time&&(time<b.pulseUntil||b.rage&&time-b.openedAt<.16)){
   m.eye.material.color.setHex(0xfff8da)
   m.eye.scale.setScalar(1.28)
  }
  return
 }
 if(b.rushing){
  m.rotateX(.42*load)
  m.ring.scale.setScalar(1-.46*load)
  m.ring.position.z-=.55*load
 }else if(!b.direct||n===9||n===17){
  m.rotateX(-.28*load)
  m.ring.scale.setScalar(1+.52*load)
  m.ring.rotation.y*=1-load
 }else if(n===6){
  m.ring.scale.x=1+Math.sin(t*Math.PI)*.85
  m.ring.position.z+=.65*load
  m.rotateX(-.23*load)
 }else{
  m.rotateZ(b.side*.42*load)
  m.ring.scale.set(1+.45*load,1-.37*load,1)
 }
}

// All offsets use the locked position. Dodging after the warning never retargets a shot.
export function commandAttack(b,q,{shoot,volley,bomb,later}){
 const {command:n,alt,rage}=b
 const p=b.m.position
 const fire=(delay,x=0,z=0,dmg=10)=>later(delay,()=>shoot(b,q.clone().add(V(x,0,z)),dmg),null,0,b)
 const drop=(x,z,delay,scale=.65)=>bomb(q.clone().add(V(x,0,z)),delay,scale,b)
 const sweep=(count,gap,dmg)=>volley(b,q,count,gap,dmg)
 if(b.rushing){
  b.dash=q.clone().sub(p).normalize()
  b.travel=n===15?.62:.43
  if(n===13)fire(.56,0,0,12)
  if(n===15&&rage){drop(-3,0,1);drop(3,0,1)}
  return
 }
 switch(n){
  case 1:
   if(alt){drop(0,0,1.2);if(rage)sweep(3,.12,9)}
   else sweep(rage?7:5,.1,10)
   break
  case 2:
   for(let i=-2;i<=2;i++)fire((i+2)*.16,i*1.5,0,9)
   break
  case 3:
   for(let i=-1;i<=1;i++)drop(0,i*3,1.2+i*.25)
   break
  case 4:sweep(5,0,8);fire(.52);break
  case 6:
   if(alt){drop(0,-2,1);drop(0,2,1.3);if(rage)drop(0,0,1.6)}
   else{
    for(let i=3;i>=1;i--)for(const s of [-1,1])fire((3-i)*.14,i*s,0,10)
    fire(.45,0,0,rage?17:12)
   }
   break
  case 7:fire(0);fire(.18);fire(.36);break
  case 8:drop(-2,0,1,.8);drop(2,0,1,.8);fire(.4);break
  case 9:
   if(alt){
    for(const s of [-1,1]){drop(3*s,0,1);drop(0,3*s,1.4)}
   }else drop(0,0,1.2,1.05)
   if(rage)sweep(5,.09,10)
   break
  case 10:fire(0,0,0,13);fire(.62,0,0,13);break
  case 11:sweep(7,.12,9);break
  case 12:fire(0,0,0,16);fire(.35,-2);fire(.35,2);break
  case 14:drop(-2,-2,.95);drop(0,0,1.25);drop(2,2,1.55);break
  case 15:drop(0,0,1,.85);sweep(rage?7:3,.12,11);break
  case 16:sweep(3,.08,11);drop(0,0,1.35);break
  case 17:
   if(alt){drop(0,0,1.35,.95);if(rage)sweep(7,.07,10)}
   else for(let j=0;j<4;j++){
    const angle=j*Math.PI/2+(rage?Math.PI/4:0)
    drop(3*Math.cos(angle),3*Math.sin(angle),.9+j*.18)
   }
   break
  case 18:fire(0,0,0,15);drop(0,-2,1);drop(0,2,1.4);break
 }
}
