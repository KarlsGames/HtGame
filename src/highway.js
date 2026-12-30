import {districtMap} from './districtMap'
import {port} from './port'
import * as T from 'three'
import R from '@dimforge/rapier3d-compat'
import {highwayArt} from './highwayArt'
import {buildRoute,coastWaves} from './routes'
import {battlefields} from './battlefield'

export function highway(scene,world,ground){
 let mesh,update
 const live=[],moving=[],supports=[]
 function clear(){
  for(const col of live.splice(0))world.removeCollider(col,false)
  for(const [object] of moving.splice(0)){
   scene.remove(object);object.geometry.dispose();object.material.dispose()
  }
  if(mesh){scene.remove(mesh);mesh.geometry.dispose();mesh.material.dispose();mesh=null}
  update=null;supports.length=0;setHighway.mounts=[];setHighway.gate=null;setHighway.sites=null
 }
 function setHighway(active,route,entry){
  clear();ground.setEnabled(!active)
  if(!active)return
  const blocks=[],solids=[]
  const steel=0x344654,tar=0x536170,ivory=0xffedc4,amber=0xffb528,violet=0xc58aff
  function box(x,y,z,w,h,d,color,solid=false,rotation=new T.Quaternion()){
   const p=new T.Vector3(x,y,z)
   blocks.push([new T.Matrix4().compose(p,rotation,new T.Vector3(w,h,d)),new T.Color(color)])
   if(solid)solids.push(R.ColliderDesc.cuboid(w/2,h/2,d/2).setTranslation(x,y,z).setRotation(rotation))
  }
  function dynamic(x,y,z,w,h,d,color,solid=false){
   const object=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshLambertMaterial({color}))
   object.position.set(x,y,z);object.castShadow=object.receiveShadow=true;scene.add(object)
   const col=solid?world.createCollider(R.ColliderDesc.cuboid(w/2,h/2,d/2).setTranslation(x,y,z)):null
   if(col)live.push(col)
   moving.push([object,col])
   return object
  }
  function support(x,y,z){
   const post=dynamic(x,y+2,z,1.4,4,1.4,0xe74128,true)
   const cap=dynamic(x,y+4.6,z,2.2,1.2,4,amber,true)
   supports.push({post,cap,y})
   return {p:post.position,get dead(){return !post.visible}}
  }
  // The painted surface and collider use the same incline.
  function road(x,y,z,X,Y,Z,width=14,paint=amber){
   const dx=X-x,dz=Z-z,length=Math.hypot(dx,Y-y,dz)
   const q=new T.Quaternion().setFromEuler(new T.Euler(-Math.asin((Y-y)/length),Math.atan2(dx,dz),0,'YXZ'))
   function strip(a,b,c,w,h,d,color,solid=false){
    const p=new T.Vector3(a,b,c).applyQuaternion(q)
    box((x+X)/2+p.x,(y+Y)/2+p.y,(z+Z)/2+p.z,w,h,d,color,solid,q)
   }
   strip(0,-.36,0,width,.72,length,tar,true)
   for(const side of [-1,1]){
    const edge=side*(width/2-.25)
    strip(edge,.19,0,.45,.38,length,steel,true)
    strip(edge,.39,0,.35,.04,length,paint)
    strip(edge*.83,.015,0,.13,.03,length,ivory)
   }
   for(let c=2;c<length-1;c+=4)strip(0,.016,c-length/2,.19,.03,1.85,paint)
  }
  if(entry){
   const {at,dx,chapter}=entry
   const region=Math.floor((chapter-1)/3)
   const paint=[amber,0x76dfbd,0xf87845,0x81d9ff,0xffbe47,0xf46968][region]
   const from=chapter===1?30:route.kind==='boss'?16:9
   const pos=(d,u,y)=>{
    const p=at(d,u,y)
    return [p.x,p.y,p.z]
   }
   function part(d,u,y,w,h,l,c,solid=false){
    box(...pos(d,u,y),dx?l:w,h,dx?w:l,c,solid)
   }
   const ramp=(d,u,y,end,h)=>road(...pos(d,u,y),...pos(end,u,h),9,0x42e6cb)
   setHighway.gate=dynamic(...pos(...entry.gate,2),dx?10:.6,4,dx ? .6 : 10,0x208d91,true)
   if(entry.district)districtMap(entry,from,part,(a,b,w,c)=>road(...pos(...a),...pos(...b),w,c))
   else port(from,paint,part,ramp)
  }
  if(route?.chapter===14){
   const p=route.spawn
   for(const side of [-1,1])support(p.x,0,p.z+side*7)
  }
  if(route)update=buildRoute(route,box,dynamic)
  else{
   function deck(x,y,z,w,d){
    box(x,y-.4,z,w,.8,d,tar,true)
    if(y>0)for(const s of [-1,1])box(x+s*(w/2-2),y/2-.8,z,2,y,3,steel,true)
   }
   deck(0,0,5,24,30)
   road(0,0,38,0,0,20)
   road(12,0,8,20,4,8)
   deck(27,4,8,14,14)
   deck(46,4,8,24,24)
   road(46,4,-4,46,8,-20)
   deck(46,8,-32,24,24)
   road(34,8,-32,28,4,-32)
   deck(22,4,-32,12,14)
   deck(11,4,-32,10,14)
   deck(1,0,-32,10,14)
   road(16,4,-42,-4,0,-42,6,violet)
   deck(19,4,-41,6,8)
   deck(-16,0,-32,24,24)
   road(-28,0,-32,-34,0,-32)
   deck(-46,0,-34,24,20)
   road(-46,0,-24,-46,12,-1)
   deck(-46,12,9.5,24,21)
   road(-46,12,20,-46,12,39)
   road(-34,12,14,-22,18,14,7,violet)
   deck(-17,18,14,10,9)
   // Purple maintenance paths reconnect the upper and lower roads.
   const panel=dynamic(22,3.64,-22,8,.72,6,violet,true)
   const garageGate=dynamic(46,4.025,8,3,.05,3,violet)
   const tollGate=dynamic(0,.025,8,3,.05,3,violet)
   deck(22,4,-12,16,14)
   road(22,4,-5,22,4,1,8,violet)
   road(-16,0,-20,-16,0,-15,8,violet)
   deck(-16,0,-8,16,14)
   road(-16,0,-1,-16,0,4,8,violet)
   const drain=dynamic(-16,2,2,8,4,.6,steel,true)
   const latch=dynamic(-16,1.6,1.6,3,.4,.25,violet)
   deck(-16,0,8,8,8)
   for(const [x,y,z,heading] of [[0,0,23,2],[8,0,8,1],[46,4,0,2],[38,8,-32,-1],[-24,0,-32,-1],[-46,0,-27,0],[-46,12,17,0]]){
    for(const s of [-1,1]){
     const a=heading*Math.PI/2
     const q=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),a-s*Math.PI/4)
     box(x+s*Math.cos(a)*.6,y+.035,z-s*Math.sin(a)*.6,.45,.03,2.1,amber,false,q)
    }
   }
   for(const [x,y,z] of [[0,0,8],[46,4,8],[46,8,-32],[-16,0,-32],[-46,12,8]]){
    for(const s of [-1,1])for(const t of [-1,1]){
     box(x+s*9,y+.02,z+t*8,.18,.04,2,ivory)
     box(x+s*8,y+.02,z+t*9,2,.04,.18,ivory)
    }
   }
   for(const x of [-49,-43])box(x,14,32,.4,4,.4,amber,true)
   box(-46,16,32,6.4,.4,.4,amber)
   const cable=dynamic(-46,16,40,.1,.1,16,steel)
   const arm=dynamic(-60,22.7,8,1,.6,1.2,amber)
   const wire=dynamic(-54,19,8,.15,7,.15,steel)
   const hook=dynamic(-54,15.5,8,1,.4,.7,0x9e543d)
   highwayArt(box)
   setHighway.mounts[1]=support(52,4,4)
   const mast=setHighway.mounts[2]=support(51,8,-36)
   for(const side of [-1,1])support(-46+side*5,12,12)
   const span=dynamic(1,3.65,-32,10,.7,14,0x9e543d,true)
   const rails=[-1,1].map(s=>dynamic(1,4.12,-32+s*6.7,10,.24,.3,amber))
   let fall=0,turn=0,elapsed=0
   update=(dt,p,wave,game)=>{
    elapsed+=dt
    if(wave>=1&&wave<4)drain.position.x=-16+.06*Math.sin(elapsed*24)
    panel.visible=wave>=3||mast.dead
    garageGate.visible=wave>=3
    tollGate.visible=wave>=4
    cable.visible=wave>=5
    if(cable.visible)turn=Math.min(1,turn+dt/1.8)
    const u=turn*turn*(3-2*turn),angle=u*Math.atan2(24,14)
    const reach=6+u*(Math.hypot(24,14)-6),dx=Math.cos(angle),dz=Math.sin(angle)
    arm.rotation.y=-angle
    arm.scale.x=reach+8
    arm.position.set(-60+dx*(reach-6)/2,22.7,8+dz*(reach-6)/2)
    wire.position.set(-60+dx*reach,19,8+dz*reach)
    hook.position.set(wire.position.x,15.5,wire.position.z)
    if(drain.visible&&wave>=4&&Math.abs(p.x+16)<4&&p.z<1.6&&p.z>=-10&&p.y<4){
     drain.visible=latch.visible=false
     game.say('排水門已開啟，可返回收費站',2)
    }
    if(!fall&&wave>=3&&Math.abs(p.x-1)<3&&Math.abs(p.z+32)<7&&p.y>4){
     fall=.01;game.say('橋面斷裂！沿紫色坡道可返回維修棚',3)
    }
    if(fall&&span.visible){
     fall+=dt
     span.position.y=3.65-8*fall*fall
     for(const rail of rails)rail.position.y=span.position.y+.47
     if(span.position.y<0)span.visible=rails[0].visible=rails[1].visible=false
    }
   }
  }
  if(route?.chapter===14){
   const p=route.spawn,span=dynamic(p.x,p.y-.35,p.z,6,.7,18,amber,true)
   const scenery=update
   update=(dt,player,wave,game)=>{
    scenery(dt,player,wave)
    if(wave<4||supports.some(s=>s.post.visible)){
     span.position.y=p.y-.35;span.visible=true
    }else if(span.visible){
     span.position.y-=dt*9
     if(span.position.y<=.35){
      span.visible=false
      game.shock(span.position,1.6,'debris')
      game.say('橋面已落下，沿下層繼續撤離',3)
     }
    }
   }
  }
  if(entry)setHighway.sites=battlefields(entry.chapter,route?.waves||coastWaves,route?.bypass,box,dynamic)
  mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),blocks.length)
  blocks.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
  mesh.castShadow=mesh.receiveShadow=true
  scene.add(mesh)
  for(const desc of solids)live.push(world.createCollider(desc))
 }
 setHighway.blast=(p,scale)=>{
  setHighway.sites?.blast(p,scale)
  for(const {post} of supports){
   if(post.visible&&p.distanceTo(post.position)<3*scale)post.visible=false
  }
 }
 setHighway.save=()=>{
  const saved=supports.map(({post,cap})=>[post.visible,cap.position.y])
  return ()=>supports.forEach(({post,cap},i)=>{[post.visible,cap.position.y]=saved[i]})
 }
 setHighway.tick=(dt,player,wave,game,pursuit=0)=>{
  if(update)update(dt,player,wave,game,pursuit)
  for(const {post,cap,y} of supports){
   if(post.visible||cap.position.y<=y+.6)continue
   cap.position.y=Math.max(y+.6,cap.position.y-10*dt)
   if(cap.position.y===y+.6)game.shock(cap.position,1.2,'debris')
  }
  for(const [object,col] of moving)if(col){
   col.setTranslation(object.position);col.setEnabled(object.visible)
  }
 }
 return setHighway
}
