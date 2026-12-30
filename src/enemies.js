import * as T from 'three'
import {V} from './fracture'
import {drone} from './gear'
import {roster,waves} from './roster'
import {prepare,commandAttack,telegraph} from './leader'
export function enemies({scene,bots,eye,hit,beam,hurt,damage,explode,dispose,say,fx,house}){
 let time=0,events=[],nextPacedLock=0
 function create(id,pos,j,anchor,command){
  const spec=roster[id],m=drone(spec,command),max=spec.hp
  m.position.copy(pos)
  if(id===16&&!anchor){
   anchor=house?.parts.filter(a=>!a.dead&&a.type==='wall'&&a.p.y>1&&a.p.y<6).sort((a,b)=>a.p.distanceToSquared(pos)-b.p.distanceToSquared(pos))[0]
   if(anchor){
    const size=anchor.box.getSize(V()),normal=size.x<size.z?V(Math.sign(anchor.p.x)||1,0,0):V(0,0,Math.sign(anchor.p.z)||1)
    m.position.copy(anchor.p).addScaledVector(normal,.8)
   }else m.position.y=.8
  }
  scene.add(m)
  const b={m,spec,id,max,hp:max,cold:0,stun:0,cd:3+j*.52,phase:j*1.83,side:j%2?1:-1,lock:null,radius:m.scale.x*(spec.tier===2?.87:.64),summon:6,warp:3,anchor}
  if(command){
   b.command=command
   fx.boss?.start(command)
   b.arrivedAt=time
   telegraph(b,time)
  }
  bots.push(b)
  return b
 }
 function spawn(wave){
  let ids=waves[(wave-1)%waves.length]
  ids.forEach((id,j)=>{
   let a=2*Math.PI*j/ids.length+.28
   create(id,V(12*Math.sin(a),id>=13?5:2.6+j%3,10*Math.cos(a)),j)
  })
 }
 function reset(){
  for(let e of events)if(e.mark)dispose(e.mark)
  events=[]
  nextPacedLock=0
 }
 function later(delay,fn,mark,radius,owner){events.push({at:time+delay,fn,mark,radius,owner})}
 function bomb(q,delay,scale,owner){
  let p=q.clone(),down=V(0,-1,0)
  p.y-=hit(p,down,Math.max(.01,p.y))
  p.y+=.08
  const mark=new T.Mesh(new T.RingGeometry(2.8*scale,3*scale,36),new T.MeshBasicMaterial({color:owner?0xff268c:0xff321a,side:T.DoubleSide}))
  mark.rotation.x=-Math.PI/2;mark.position.copy(p);scene.add(mark)
  if(owner){
   const timer=new T.Mesh(new T.RingGeometry(2.47*scale,2.65*scale,36),new T.MeshBasicMaterial({color:0xffefbd,side:T.DoubleSide}))
   mark.add(timer)
   mark.duration=delay
  }
  later(delay,()=>{beam(p.clone().add(V(0,12,0)),p,0xff5326,.09,.25);explode(p,scale,null)},mark,3*scale,owner)
 }
 function clear(p,q){
  let d=q.clone().sub(p),l=d.length()
  return l>.01&&hit(p,d.normalize(),l)>=l-.06
 }
 function threat(){
  let first
  function consider(p,remaining){
   if(remaining>=0&&remaining<=.5&&(!first||remaining<first.remaining))first={p,remaining}
  }
  for(let b of bots){
   if(!b.lock||b.hp<=0||b.cold>time||b.stun>time||b.cd>.5)continue
   if(b.command?!b.direct:b.id===7||b.id===12||b.id===14&&!b.rage)continue
   const p=b.m.position
   if(b.id===4?p.distanceTo(eye)<2.5:b.lock.distanceTo(eye)<([2,9,13,14].includes(b.id)?3.8:1)&&clear(p,b.lock))consider(p,b.cd)
  }
  for(let e of events)if(e.mark){
   const p=e.mark.position
   if(Math.hypot(p.x-eye.x,p.y-eye.y+.73,p.z-eye.z)<e.radius)consider(p,e.at-time)
  }
  return first
 }
 function warn(p,rate=1){
  fx.sound('warning',rate,1.1,p)
  for(const axis of [V(.85,0,0),V(0,.85,0),V(0,0,.85)])beam(p.clone().sub(axis),p.clone().add(axis),0xffee88,.045,.17)
 }
 function shoot(b,q,dmg,width=.86){
  if(b.hp<=0||b.cold>time||b.stun>time)return
  let p=b.m.position,d=q.clone().sub(p),len=d.length()
  if(len<.01)return
  d.normalize()
  let end=hit(p,d,len),impact=p.clone().addScaledVector(d,end)
  beam(p,impact,b.spec.color,dmg>=17?.073:.043,.18)
  fx.sound('zap',1.52,.48,p)
  if(end>=len-.1&&impact.distanceTo(eye)<width)hurt(dmg)
 }
 function volley(b,q,n,gap,dmg){
  let side=V(q.z-b.m.position.z,0,b.m.position.x-q.x).normalize()
  for(let i=0;i<n;i++){
   const t=q.clone().addScaledVector(side,(i-(n-1)/2)*1.21)
   later(i*gap,()=>shoot(b,t,dmg,.74),null,0,b)
  }
 }
 function attack(b,q){
  let p=b.m.position,id=b.id
  if(b.command){fx.boss?.fire();return commandAttack(b,q,{shoot,volley,bomb,later})}
  switch(id){
   case 16:shoot(b,q,13);later(.2,()=>shoot(b,q,13),null,0,b);break
   case 17:volley(b,q,3,.14,12);break
   case 1:shoot(b,q,5);later(.23,()=>shoot(b,q,5),null,0,b);break
   case 2:volley(b,q,5,0,10);break
   case 3:case 11:shoot(b,q,id===3?18:15);break
   case 4:{
    const center=p.clone();damage(b,999,null);explode(center,.76,null);break
   }
   case 6:b.dash=q.clone().sub(p).normalize();b.travel=.45;break
   case 7:bomb(q,1.2,.65,b.paced?b:null);break
   case 9:volley(b,q,5,.13,9);break
   case 12:case 14:{
    bomb(q,.98,.82,b.paced?b:null);bomb(q.clone().add(V(2,0,0)),1.32,.83,b.paced?b:null)
    if(id===14){bomb(q.clone().add(V(-2,0,0)),1.6,.88);if(b.rage)volley(b,q,7,.08,11)}
    break
   }
   case 13:volley(b,q,7,.06,12);if(b.rage)bomb(q,1.05,.75);break
   case 15:
    for(let j=0;j<5;j++){
     let a=j*2*Math.PI/5
     bomb(q.clone().add(V(2.8*Math.sin(a),0,2.8*Math.cos(a))),1+j*.13,.68)
    }
    shoot(b,q,13)
    if(b.rage){b.dash=q.clone().sub(p).normalize();b.travel=.55}
    break
   default:shoot(b,q,id===8?12:7)
  }
 }
 function update(dt,now){
  time=now
  for(let e of [...events]){
   const b=e.owner
   if(b?.paced&&(b.hp<=0||b.stun>time||b.cold>time)){
    events.splice(events.indexOf(e),1)
    if(e.mark)dispose(e.mark)
    continue
   }
   if(e.mark?.duration)e.mark.children[0].scale.setScalar(Math.max(0,(e.at-time)/e.mark.duration))
   if(e.mark&&!e.warned&&e.at-time<=.5){warn(e.mark.position,e.owner?.paced ? .76 : 1);e.warned=true}
   if(time>=e.at){events.splice(events.indexOf(e),1);if(e.mark)dispose(e.mark);e.fn()}
  }
  for(let b of [...bots]){
   if(b.hp<=0)continue
   let {m,spec,id}=b,p=m.position
   if(id===16&&b.anchor?.dead){damage(b,9999,null);continue}
   if(spec.tier===2&&b.hp<=b.max/2&&!b.rage){b.rage=true;if(b.command)fx.boss?.phase(true);b.summon=0;say(spec.name+' 進入第二階段',2);fx.speak('rage')}
   m.lookAt(eye)
   if(b.command&&b.cold>time){
    b.poseDelay=(b.poseDelay||0)+dt
    if(b.arrivedAt!==undefined)b.arrivedAt+=dt
   }else if(m.ring)m.ring.rotation.y=Math.sin((time-(b.poseDelay||0))*2)*.48

   b.shield=!!m.shield&&time%6<3&&b.cold<=time&&b.stun<=time
   if(m.shield)m.shield.visible=b.shield
   if(id===14&&b.shield&&!b.reported){fx.speak('fort');b.reported=true}
   m.eye.material.color.setHex(b.stun>time?0xffae27:b.cold>time?0x27eaff:b.lock?0xfff079:0xff2520)
   if(b.command)telegraph(b,time)
   if(b.stun>time||b.cold>time){
    b.lock=null;b.travel=0
    if(b.stun>time){
     b.fall=Math.min(12,(b.fall||0)+dt*15)
     const floor=hit(p,V(0,-1,0),b.radius+b.fall*dt)
     p.y-=Math.max(0,floor-b.radius)
     m.rotation.z=.42
    }
    continue
   }
   if(id!==17&&!(id===16&&!b.anchor))b.fall=0
   if(b.travel>0){
    const len=dt*24
    if(hit(p,b.dash,len+.43)<len+.43||p.y<(b.ground??0)+.75)b.travel=0
    else{p.addScaledVector(b.dash,len);b.travel-=dt}
    if(p.distanceTo(eye)<b.radius+.55){hurt(id===15?20:13);b.travel=0}
    continue
   }
   if((id===10||id===13)&&(b.summon-=dt)<=0&&(!b.paced||bots.length<5)){
    b.summon=id===10?12:b.rage?5:9
    for(let j=0;j<(id===13?2:1)&&bots.length<(b.paced?5:9);j++){
     let spot=p.clone().add(V(j?-2:2,1,0))
     if(id===13&&b.ground===undefined){
      const walls=house?.parts.filter(a=>!a.dead&&a.type==='wall'&&a.p.distanceTo(p)<18)||[]
      if(!walls.length)break
      const wall=walls[(Math.random()*walls.length)|0],size=wall.box.getSize(V())
      const normal=size.x<size.z?V(Math.sign(wall.p.x)||1,0,0):V(0,0,Math.sign(wall.p.z)||1)
      spot.copy(wall.p).addScaledVector(normal,1.1)
     }
     if(clear(p,spot)){
      const escort=create(id===13&&j?4:1,spot,j)
      escort.ground=b.ground
      if(b.paced)escort.paced=true
      if(id===13&&!b.reported){fx.speak('queen');b.reported=true}
     }
    }
   }
   if((id===11||id===15)&&!b.lock&&(b.warp-=dt)<0){
    b.warp=id===11?5.8:4.5
    let a=time*1.7,spot=eye.clone().add(V(Math.sin(a)*9,0,Math.cos(a)*9))
    if(b.ground!==undefined)spot.y=b.ground+3.3
    else if(id===15){
     const roofs=house?.parts.filter(a=>!a.dead&&a.type==='roof')||[]
     if(roofs.length){const roof=roofs.reduce((a,b)=>a.p.distanceToSquared(spot)<b.p.distanceToSquared(spot)?a:b);spot.copy(roof.p).add(V(0,1.6,0))}
     else spot.y=1.5
    }else spot.y=3.3
    if((b.ground!==undefined||Math.hypot(spot.x,spot.z)<21)&&clear(eye,spot)){
     beam(p,spot,spec.color,.075,.28);p.copy(spot)
     if(id===15&&!b.reported){fx.speak('eclipse');b.reported=true}
    }
   }
   let v=eye.clone().sub(p),distance=v.length();v.normalize()
   let move=V(-v.z,0,v.x).multiplyScalar(b.side*(id===4?0:spec.speed*.57)).addScaledVector(v,T.MathUtils.clamp(distance-spec.range,-spec.speed,spec.speed))
   move.y=(b.ground??0)+(id===4?1.48:spec.tier===2?4.5:id===3?5:2.6)+Math.sin(time+b.phase)*.69-p.y
   if(id===15&&b.ground===undefined&&!house?.parts.some(a=>!a.dead&&a.type==='roof'))move.y=1.5-p.y
   if(id===16)move.set(0,0,0)
   if(id===17||id===16&&!b.anchor){
    move.y=0
    const floor=hit(p,V(0,-1,0),Math.max(.1,p.y+1))
    if(floor>b.radius+.08){b.fall=Math.min(18,(b.fall||0)+dt*15);p.y-=Math.min(floor-b.radius,b.fall*dt)}
    else if(b.fall){if(b.fall>5)damage(b,(b.fall-5)*12,null);b.fall=0}
   }
   let margin=b.radius+.12
   if(id===17||id===16){
    if(move.lengthSq()&&hit(p,move.clone().normalize(),margin)<margin)b.side*=-1
    else p.addScaledVector(move,dt)
   }else if(move.lengthSq()>.0001&&hit(p,move.clone().normalize(),margin)<margin){
    b.climb=time+2.8
    if(hit(p,V(0,1,0),margin)>=margin&&p.y<(b.ground??0)+11)p.y+=dt*2.6
    else b.side*=-1
   }else{
    if(b.climb>time&&p.y<(b.ground??0)+10)move.y=2.6
    p.addScaledVector(move,dt*(b.lock?.16:b.rage?1.3:1))
   }
   b.cd-=dt
   if(b.lock&&b.cd<=.5&&!b.warned){warn(p,b.rushing?1.45:1);b.warned=true}
   if((id===5||id===10)&&b.cd<=0&&!b.lock&&(!b.command||b.canHeal)){
    let targets=bots.filter(n=>n!==b&&n.hp<n.max&&n.m.position.distanceTo(p)<13&&clear(p,n.m.position)).slice(0,id===5?1:4)
    for(let n of targets){
     n.hp=Math.min(n.max,n.hp+35);n.m.health.scale.x=n.hp/n.max;beam(p,n.m.position,0x51ff92,.051,.53)
    }
    if(targets.length){b.cd=spec.delay;b.canHeal=false}
   }
   if(!b.lock&&b.cd<=0&&distance<(id===4?1.95:id===6?9:29)){
    if(b.paced&&(time<nextPacedLock||bots.filter(n=>n.paced&&(n.lock||n.travel>0||events.some(e=>e.owner===n))).length>=2))continue
    if(!clear(p,eye))continue
    if(b.paced)nextPacedLock=time+.5
    b.lock=eye.clone();b.warned=false;b.cd=id===3?1.25:id===4?.85:.72
    if(b.command){prepare(b);fx.boss?.windup(b.alt)}
    if(id===10&&b.command)b.canHeal=true
    beam(p,b.lock,b.rushing?0xff8b21:b.command?0xff268c:id===3?spec.color:0xff3628,b.rushing?.095:.015,b.cd)
    if(b.rushing){
     const d=b.lock.clone().sub(p).normalize(),side=V(-d.z,0,d.x)
     for(const s of [-1,1])beam(b.lock,b.lock.clone().addScaledVector(d,-1.5).addScaledVector(side,s*.8),0xff8b21,.075,b.cd)
    }
   }
   if(b.lock&&b.cd<=0){
    let q=b.lock;b.lock=null;b.cd=spec.delay*(b.rage?.65:1)+Math.random()*.5
    if(b.command)b.firedAt=time
    attack(b,q)
   }
  }
 }
 return {spawn,update,reset,create,threat}
}
