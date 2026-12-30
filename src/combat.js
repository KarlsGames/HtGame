import {enemies} from './enemies'
import {breakApart,breakTime} from './leaderSequence'
import {leaders} from './leaderGuide'
import {ranks} from './roster'
import * as T from 'three'
import R from '@dimforge/rapier3d-compat'
import {V} from './fracture'
import {gear,prop,names,colors} from './gear'
const $=id=>document.getElementById(id)
const times=[1.45,.115,.68,.34,1.15,1,.42,.29,.25,5]
const hints=['瞄準預覽爆破範圍 · 留意近距自傷','按住連射 · 集中火力打碎構件','瞄準收束散射 · 快速破門','瞄準預測兩次反彈','長按蓄力 · 貫穿多層掩體','拋射後反彈 · 延時爆炸','瞄準標定 · 最多六枚 · F 依序引爆','冰封敵機 · 讓建材變脆','瞄準碎塊抓取 · 再按一次投擲','吸引敵機與碎片 · 瞄準提前引爆']
export function combat({scene,world,player,body,house,eye,look,target,hit,puff,explode,gun,fp,fx,style,shop,rescue,respawn,chapter,dodging=()=>false}){
 let injury=0,energy=0,finisher=null
 const weapons=names.map((_,i)=>gear(i)),views=weapons.map(m=>m.clone())
 let index=0,clock=0,weaponClock=0,health=100,score=0,wave=0,sandbox=false,next=0,notice='',until=0,invuln=0,held=null,flash=0,aiming=false
 const trialPieces=[]
 const ready=times.map(()=>0),bots=[],props=[],effects=[],charges=[],pending=[],balls=[],fields=[],thrown=[]
 $('rack').innerHTML=names.map((n,i)=>'<span><b>'+((i+1)%10)+'</b>'+n+'</span>').join('')
 function select(i){
  if(index!==(i+10)%10)fx.sound('swap',1.12,.54)
  index=(i+10)%10
  gun.clear().add(weapons[index]);fp.clear().add(views[index])
  if(index!==8)held=null
  Array.from($('rack').children).forEach((s,j)=>s.classList.toggle('chosen',j===index))
  $('name').textContent=names[index];hud()
 }
 function say(msg,time=1.45){notice=msg;until=clock+time}
 function dispose(m){
  scene.remove(m)
  if(m.ownPaint){m.ownPaint.dispose();return}
  m.traverse(n=>{n.geometry?.dispose();n.material?.dispose()})
 }
 function orb(p,c,r){
  let m=new T.Mesh(new T.IcosahedronGeometry(r,1),new T.MeshBasicMaterial({color:c}))
  m.position.copy(p);scene.add(m);return m
 }
 function beam(p,q,c,r=.014,life=.1){
  let v=q.clone().sub(p)
  if(v.length()<.001)return
  let m=new T.Mesh(new T.CylinderGeometry(r,r,v.length(),5),new T.MeshBasicMaterial({color:c,transparent:true}))
  m.position.lerpVectors(p,q,.5);m.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());scene.add(m);effects.push({m,end:clock+life,life})
 }
 function place(x,z,med=false,y=0){
  let m=prop(med);m.position.set(x,y+(med?.43:.54),z);scene.add(m)
  let col=world.createCollider((med?R.ColliderDesc.cuboid(.5,.42,.385):R.ColliderDesc.cylinder(.53,.39)).setTranslation(...m.position.toArray()))
  props.push({m,col,med,ready:0})
 }
 function resetSector(i,remaining,route){
  clearEnemies();clearTrialDebris();held=null;health=100;energy=score=until=invuln=injury=0;ready.fill(0)
  for(const a of props.splice(0)){world.removeCollider(a.col,false);dispose(a.m)}
  for(const list of [effects,charges,balls,fields])for(const a of list.splice(0))dispose(a.m)
  pending.length=thrown.length=0
  if(route){
   route.waves.forEach(({x,y,z},j)=>{
    place(x+(j%2?-5:5),z-5,false,y);props.at(-1).id=j
    if(j===1||j===4)place(x-5,z+5,true,y)
   })
   return
  }
  const layout=i===1?[[-5.8,5.3],[-4.1,6.7],[5.65,5.45],[7.9,2],[-8,0],[1,-5.4],[1.6,1],[-5,-3.6]]:[[-7,6],[-5,6.4],[-3,6],[6,6],[8,6.3],[10,6],[1,-6]]
  if(i===0)layout.push([51,5,4],[40,11,4],[41,-36,8],[51,-29,8],[-21,-35],[-11,-34],[-51,5,12],[-40,11,12])
  layout.forEach(([x,z,y],id)=>{if(!remaining||remaining.includes(id)){place(x,z,false,y);props.at(-1).id=id}})
  place(4.8,14.4,true);place(-10,-6,true)
  if(i===0){place(38,-25,true,8);place(-51,-29,true)}
 }
 const fleet=enemies({scene,bots,eye,hit,beam,hurt,damage,explode,dispose,say,fx,house})
 let firstContact=true
 function spawn(){fleet.spawn(++wave);if(wave>1)fx.speak('wave')}
 function hurt(n){
  if(sandbox||clock<invuln||dodging()||finisher)return
  injury+=Math.min(n,health)
  if(shop.rescue)rescue()
  let previous=health
  health=Math.max(0,health-n);flash=.35;fx.hurt();style?.hurt()
  if(previous>30&&health>0&&health<=30)fx.speak('low')
  if(!health){
   fx.speak('back')
   health=100;invuln=clock+4;api.onDeath?.();respawn();say('已重生 · 4 秒防護',4)
  }
 }
 function damage(b,n,source=index){
  if(b.hp<=0||finisher?.b===b)return
  if(typeof source==='number')n*=shop.power
  if(source!==null&&source!=='climax')energy=Math.min(100,energy+Math.min(b.hp,n)*.16)
  b.hp-=n*(b.cold>clock?2:b.stun>clock?1.6:b.shield?.32:1);b.m.health.scale.x=Math.max(.001,b.hp/b.max)
  if(source!==null)style?.hit(source===8?'debris':source,b.hp<=0)
  if(b.shield&&(source===7||source===8||b.hp<=0))api.onShieldBreak?.()
  $('aim').style.stroke='#ff693d';b.blink=clock+.14;fx.hit(b.m.position,b.hp<=0,b.shield&&b.cold<=clock&&!(b.stun>clock),b.command)
  if(b.hp<=0){
   bots.splice(bots.indexOf(b),1)
   if(b.command){
    fx.boss?.stop(true)
    const animate=breakApart(b)
    animate(0)
    effects.push({m:b.m,end:clock+breakTime,life:breakTime,animate})
   }else{
    for(let i=0;i<12;i++)puff(b.m.position,V(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(9),.21,.49,0xff9726,true)
    dispose(b.m)
   }
   score++;say('擊落'+b.spec.name+'　＋1',.75)
   if(b.spec.tier===2)fx.speak('win')
   api.onKill?.()
   if(!bots.length){next=clock+7;fx.speak('clear')}
  }
 }
 function terrainEffect({bot},kind,value){
  if(kind==='heal'){health=Math.min(100,health+value);return}
  if(kind==='charge'){energy=Math.min(100,energy+value);return}
  if(bot.hp<=0||finisher?.b===bot)return
  if(kind==='jam'){bot.summon=Math.max(bot.summon,value);return}
  if(kind==='arc'){
   const p=bot.m.position
   const other=bots.find(b=>b!==bot&&b.m.position.distanceTo(p)<6)
   if(other){
    beam(p,other.m.position,0x61f4ff,.08,.2)
    damage(other,value,null)
   }
   kind='stun';value=.7
  }
  if(kind==='hit'){damage(bot,value,null);return}
  const field=kind==='freeze'?'cold':'stun'
  bot[field]=Math.max(bot[field],clock+value)
  bot.lock=null;bot.travel=0;bot.shield=false
 }
 function collapse(nodes){
  energy=Math.min(100,energy+nodes.length*1.5)
  if(nodes.length<12)return
  for(let b of [...bots]){
   const p=b.m.position
   if(!nodes.some(a=>a.p.y>p.y-1.5&&Math.hypot(a.p.x-p.x,a.p.z-p.z)<2.2+b.radius))continue
   b.stun=clock+1.8;b.lock=null;b.travel=0;b.shield=false
   damage(b,18,'debris')
   if(b.hp>0)say('坍塌砸暈 · 傷害 ×1.6')
  }
 }
 function clearTrialDebris(){
  if(trialPieces.includes(held))held=null
  for(const a of trialPieces.splice(0)){
   const i=house.dynamic.indexOf(a)
   if(i>=0){house.dynamic.splice(i,1);world.removeRigidBody(a.body);scene.remove(a.mesh);a.geo.dispose();a.mat.dispose()}
  }
 }
 function trialDebris(p){
  clearTrialDebris()
  for(let i=0;i<4;i++){
   const geo=new T.BoxGeometry(.7,.7,.7),mat=new T.MeshStandardMaterial({color:0x9c8875}),mesh=new T.Mesh(geo,mat)
   const body=world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(p.x-2+i*1.2,p.y+.5,p.z+1))
   world.createCollider(R.ColliderDesc.cuboid(.35,.35,.35),body);scene.add(mesh)
   const a={geo,mat,mesh,body,p:V(p.x-2+i*1.2,p.y+.5,p.z+1)}
   house.dynamic.push(a);trialPieces.push(a)
  }
 }
 function clearEnemies(){
  fx.boss?.stop()
  finisher=null
  for(const b of bots.splice(0))dispose(b.m)
  fleet.reset()
 }
 function vulnerable(){
  return bots.find(b=>{
   if(!b.spec.tier||!(b.stun>clock||b.cold>clock||b.hp<=b.max*.35))return false
   const d=b.m.position.clone().sub(eye),l=d.length()
   return l<18&&d.normalize().dot(look)>.6&&hit(eye,d,l)>=l-b.radius
  })
 }
 function execute(){
  const b=energy>=100&&vulnerable()
  if(!b||finisher)return false
  energy=0;held=null;b.stun=clock+1.6;b.lock=null;b.travel=0
  finisher={b,t:0,rocks:house.dynamic.filter(a=>b.m.position.distanceTo(a.body.translation())<18).slice(0,28)}
  fx.sound('jet',.75,.95)
  return true
 }
 function finish(dt){
  const {b,rocks}=finisher,p=b.m.position,t=finisher.t+=dt
  const q=p.clone();q.y+=Math.max(0,3-t*3)
  for(const a of rocks)if(house.dynamic.includes(a))
   a.body.setLinvel(q.clone().sub(a.body.translation()).multiplyScalar(7).clampLength(0,32),true)
  if(t<1.05){
   const v=V().randomDirection()
   puff(q.clone().addScaledVector(v,3),v.multiplyScalar(-12),.28,.36,0xffc954,true)
   return
  }
  finisher=null;fx.sound('climax');damage(b,b.max*5,'climax')
  invuln=clock+.3
  health=Math.min(100,health+35);say('結構處決 · 回復 35 生命',2)
  explode(p.clone(),1.15,'climax')
 }
 function queue(p,delay=.1,scale=.95,source='barrel'){pending.push({p:p.clone(),at:clock+delay,scale,source})}
 function removeProp(a){
  if(!props.includes(a))return
  if(!a.med)queue(a.m.position,.14)
  world.removeCollider(a.col,true);dispose(a.m);props.splice(props.indexOf(a),1)
 }
 function shock(p,k,source){
  for(let b of [...bots]){
   let d=p.distanceTo(b.m.position);if(d<4.6*k)damage(b,Math.ceil(195*(1-d/(4.6*k))),source)
  }
  for(let a of [...props])if(a.m.position.distanceTo(p)<2.9*k)removeProp(a)
  let d=p.distanceTo(body.translation());if(d<3*k)hurt(Math.ceil(42*(1-d/(3*k))))
 }
 function trace(p,d,range=80,ignoreBots=false){
  const h=world.castRayAndGetNormal(new R.Ray(p,d),range,true,undefined,undefined,player)
  let dist=h?.timeOfImpact??range,bot
  if(!ignoreBots)for(let b of bots){
   let v=b.m.position.clone().sub(p),t=v.dot(d),delta=b.radius**2-v.lengthSq()+t*t
   if(delta<0||t<0)continue
   let l=Math.max(.001,t-Math.sqrt(delta))
   if(l<dist){bot=b;dist=l}
  }
  return {p:p.clone().addScaledVector(d,dist),dist,bot,col:bot?null:h?.collider,n:h?V().copy(h.normal):null}
 }
 const marker=new T.Mesh(new T.RingGeometry(.96,1,48),new T.MeshBasicMaterial({color:0xffbd53,side:T.DoubleSide,transparent:true,depthTest:false,depthWrite:false}))
 const rays=Array.from({length:3},()=>new T.Mesh(new T.CylinderGeometry(.015,.015,1,5),new T.MeshBasicMaterial({color:colors[3],transparent:true,opacity:.8,depthWrite:false})))
 scene.add(marker,...rays)
 function aim(on){
  if(on&&!aiming&&index===9)for(let a of fields)a.end=clock
  aiming=on
  if(!on)for(let m of [marker,...rays])m.visible=false
 }
 aim(false)
 function preview(p,dir){
  marker.visible=false
  for(let ray of rays)ray.visible=false
  if(!aiming)return
  if(index===0||index===6){
   const h=trace(p,dir,index===0?137.8:78)
   if(!h.bot&&!h.col)return
   marker.visible=true;marker.position.copy(h.p);marker.scale.setScalar(index===0?1.75:.14)
   marker.material.color.setHex(colors[index])
   marker.quaternion.setFromUnitVectors(V(0,0,1),h.bot?dir:h.n)
  }
  if(index===3){
   let d=dir.clone()
   for(let ray of rays){
    const h=trace(p,d,78)
    ray.visible=true;ray.position.lerpVectors(p,h.p,.5);ray.scale.y=h.dist;ray.quaternion.setFromUnitVectors(V(0,1,0),d)
    if(h.bot||!h.n)break
    d.reflect(h.n);p=h.p.addScaledVector(d,.035)
   }
  }
 }
 function interactable(){
  let a=props.filter(a=>a.m.position.distanceTo(eye)<3.1).sort((a,b)=>a.m.position.distanceTo(target)-b.m.position.distanceTo(target))[0]
  if(!a)return
  let v=a.m.position.clone().sub(eye),dist=v.length()
  if(trace(eye,v.normalize(),dist,true).col===a.col)return a
 }
 function key(code){
  if(/^Digit[0-9]$/.test(code))select(+code.at(-1)-1)
  if(code==='KeyB'){
   chapter=false
   sandbox=!sandbox;health=100
   fx.silence();firstContact=!sandbox
   clearEnemies();if(!sandbox){wave=0;spawn()}
   say(sandbox?'自由拆除 · 無敵人、無自傷':'防衛模式 · 無人機來襲')
  }
  if(code==='KeyE'){
   let a=interactable()
   if(!a)return
   if(a.med){
    if(clock>=a.ready){health=100;a.ready=clock+12;say('已恢復全部生命');fx.speak('heal')}
   }else if(!a.armed){a.armed=clock+3;say('油桶已點燃 · 快離開！');fx.speak('oil')}
  }
  if(code==='KeyF'){
   for(let a of fields)a.end=clock
   charges.splice(0).forEach(({m},i)=>{queue(m.position,i*.09,1.13,6);dispose(m)})
  }
  hud()
 }
 function fire(p,dir,charge=0){
  if(finisher||ready[index]>weaponClock)return false
  ready[index]=weaponClock+times[index]
  let color=colors[index],points=[]
  if(index===0||index===5){
   let v=dir.clone().multiplyScalar(index===0?53:18)
   if(index===5)v.y+=5
   balls.push({m:orb(p,color,.096),v,end:clock+(index===0?2.6:1.65),grenade:index===5})
  }else if(index===8){
   if(held&&house.dynamic.includes(held)){
    held.body.setLinvel(dir.clone().multiplyScalar(32+28*charge),true);thrown.push({a:held,end:clock+1,charge});held=null
   }else{
    let h=trace(p,dir,16)
    held=house.dynamic.find(a=>a.body===h.col?.parent())
    if(!held)say('先炸開牆面，再瞄準碎塊')
    beam(p,h.p,color)
   }
  }else if(index===9){
   let h=trace(p,dir,26),q=h.p.addScaledVector(dir,-.32)
   beam(p,q,color,.055);fields.push({m:orb(q,color,.29),end:clock+2.1,charge})
  }else{
   for(let i=0;i<(index===2?11:1);i++){
    let d=dir.clone(),from=p.clone()
    if(i)d.add(V(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(aiming?.047:.185)).normalize()
    for(let pass=0;pass<(index===3?4:index===4?5:1);pass++){
     let h=trace(from,d,index===2?20:78),q=h.p
     beam(from,q,color,index===4?.04:.012,index===4?.24:.09)
     if(!h.bot&&!h.col)break
     let prop=props.find(a=>a.col===h.col)
     if(index===6){
      if(charges.length===6){let old=charges.shift();dispose(old.m)}
      let anchor=h.col?.parent()||null
      let node=!anchor&&h.col?house.parts.find(a=>!a.dead&&a.col===h.col):null
      let offset=h.bot?q.clone().sub(h.bot.m.position):node?q.clone().sub(node.p):anchor?q.clone().sub(anchor.translation()).applyQuaternion(new T.Quaternion().copy(anchor.rotation()).invert()):null
      charges.push({m:orb(q,0xff2414,.134),b:h.bot,offset,anchor,node})
     }else if(index===7){
      if(h.bot){h.bot.cold=clock+(h.bot.spec.tier===2?.6:h.bot.spec.tier?1.6:3);damage(h.bot,6)}
      for(let a of house.parts)if(!a.dead&&a.box.distanceToPoint(q)<1.1)a.hp=Math.min(.12,a.hp)
      for(let j=0;j<12;j++)puff(q,V(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(2),.22,.6,color)
     }else{
      if(h.bot)damage(h.bot,[0,24,14,55,175+150*charge][index])
      else if(prop)removeProp(prop)
      else if(h.col.parent())h.col.parent().setLinvel(d.clone().multiplyScalar(10),true)
      else {
       if(!points.length||index!==2)fx.impact(q,house.parts.find(a=>!a.dead&&a.col===h.col)?.type)
       points.push([q,h.col])
      }
      puff(q,V(0,.9,0),.12,.22,color,true)
     }
     if(index===3&&!h.bot&&h.n){d.reflect(h.n);from=q.clone().addScaledVector(d,.035)}
     else if(index===4)from=q.clone().addScaledVector(d,h.bot?h.bot.radius*2+.12:.64)
     else break
    }
   }
   if(points.length)house.strike(points,[0,.26,.39,.55,1.2][index])
  }
  return true
 }
 function hud(){
  const put=(id,msg)=>{if($(id).textContent!==msg)$(id).textContent=msg}
  let a=interactable()
  let boss=bots.find(n=>n.spec.tier===2||n.command)
  let focus=eye.distanceToSquared(target)>.0001&&trace(eye,target.clone().sub(eye).normalize()).bot
  let label=focus?ranks[focus.spec.tier]+' · '+focus.spec.name+'　'+Math.ceil(focus.hp)+' / '+focus.max+(focus.stun>clock?'　暈眩':focus.shield?'　護盾':''):''
  put('focus',label)
  $('boss').hidden=!boss
  if(boss){
   const rank=boss.spec.tier===2?'首領':'菁英'
   const action=boss.lock&&boss.move?boss.move:boss.rage?'第二階段':boss.spec.tier===2?'第一階段':''
   put('bossName',rank+'　'+(boss.command?leaders[boss.command-1][1]:boss.spec.name)+'　'+action+(boss.shield?'　護盾':'')+'　'+Math.ceil(boss.hp)+' / '+boss.max)
   $('bossHp').style.transform='scaleX('+boss.hp/boss.max+')'
  }
  let desc=a?(a.med?(a.ready>clock?'補給冷卻 '+Math.ceil(a.ready-clock)+' 秒':'E　補滿生命'):a.armed?'油桶倒數 '+Math.ceil(a.armed-clock):'E　點燃油桶'):held?'長按左鍵蓄力投擲碎塊':hints[index]
  let tip=(clock<until?notice:desc)+(charges.length?'　｜　F 引爆 × '+charges.length:'')
  if(document.body.classList.contains('xbox'))tip=tip.replace('E　','X　').replaceAll('F ','B ').replace('左鍵','RT ')
  put('tip',tip)
  put('stats',sandbox?'自由拆除　｜　無敵':(chapter?(bots.length?(bots[0].patrol?'巡邏隊　':'封鎖戰　剩 ')+bots.length+' 架':'自由探索'):bots.length?'第 '+wave+' 波　剩 '+bots.length+' 架':'下一波 '+Math.max(0,Math.ceil(next-clock))+' 秒')+'　擊落 '+score+'　生命 '+health)
  put('energy',sandbox?'':finisher?'結構處決':energy>=100&&vulnerable()?(document.body.classList.contains('xbox')?'X':'E')+'　結構處決':'處決 '+Math.floor(energy)+'%')
  $('hp').style.transform='scaleX('+health/100+')'
  $('bar').style.transform='scaleX('+(1-Math.max(0,ready[index]-weaponClock)/times[index])+')'
 }
 function tick(dt,realDt=dt){
  if(firstContact&&!sandbox){firstContact=false;fx.speak('start')}
  clock+=dt;weaponClock+=realDt
  if(!chapter&&!sandbox&&!bots.length&&clock>=next)spawn()
  if(finisher)finish(realDt)
  flash=Math.max(0,flash-realDt);document.querySelector('aside').style.boxShadow=flash?'inset 0 0 110px rgba(255,30,0,'+flash*2+')':''
  $('aim').style.stroke=bots.some(b=>b.blink>clock)?'#ff693d':'white'
  for(let a of [...props])if(a.armed){
   a.m.children[0].material.emissive.setHex(Math.sin(clock*20)>0?0xff4100:0)
   if(a.armed<=clock)removeProp(a)
  }
  for(let a of charges){
   if(a.b)a.m.position.copy(a.b.m.position).add(a.offset)
   let anchor=a.anchor||a.node?.body
   if(anchor?.isValid())a.m.position.copy(a.offset).applyQuaternion(anchor.rotation()).add(anchor.translation())
  }
  let i=pending.findIndex(a=>a.at<=clock)
  if(i>=0){let a=pending.splice(i,1)[0];explode(a.p,a.scale,a.source)}
  for(let a of [...balls]){
   let p=a.m.position
   if(a.grenade)a.v.y-=14*dt
   let d=a.v.clone().normalize(),len=a.v.length()*dt,h=trace(p,d,len)
   puff(p,V(0,.16,0),.1,.37,0xffebca);p.copy(h.p)
   if(h.bot||h.col&&!a.grenade||clock>=a.end){
    if(a.grenade||h.bot||h.col)explode(p,a.grenade?.82:1,a.grenade?5:0)
    dispose(a.m);balls.splice(balls.indexOf(a),1)
   }else if(h.col){a.v.reflect(h.n).multiplyScalar(.59);p.addScaledVector(h.n,.024)}
  }
  for(let a of [...fields]){
   let p=a.m.position
   a.m.scale.setScalar(1+Math.sin(clock*13)*.26)
   for(let b of bots)if(b.m.position.distanceTo(p)<9)b.m.position.lerp(p,1-.955**(60*dt))
   let count=0
   for(let n of house.dynamic){
    let v=p.clone().sub(n.body.translation())
    if(v.length()<8&&count++<60)n.body.setLinvel(v.multiplyScalar(4),true)
   }
   puff(p.clone().add(V(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(4)),V(0,.6,0),.19,.36,colors[9])
   if(clock>a.end){dispose(a.m);fields.splice(fields.indexOf(a),1);explode(p,1.32+.35*a.charge,9)}
  }
  if(held){
   if(!house.dynamic.includes(held))held=null
   else held.body.setLinvel(eye.clone().addScaledVector(look,3).sub(held.body.translation()).multiplyScalar(9).clampLength(0,27),true)
  }
  for(let t of [...thrown]){
   if(!house.dynamic.includes(t.a)||clock>t.end){thrown.splice(thrown.indexOf(t),1);continue}
   const p=V().copy(t.a.body.translation())
   let b=bots.find(b=>b.m.position.distanceTo(p)<1.1)
   if(b){
    if(t.charge>.5){b.shield=false;b.stun=clock+1.8}
    damage(b,160+120*t.charge,8);thrown.splice(thrown.indexOf(t),1)
   }else if(t.charge>.5){
    const wall=house.parts.find(a=>!a.dead&&a.type==='wall'&&a.box.distanceToPoint(p)<.6)
    if(wall){house.strike([[p,wall.col]],1.2);thrown.splice(thrown.indexOf(t),1)}
   }
  }
  fleet.update(dt,clock)
  for(let a of [...effects]){
   if(clock>=a.end){dispose(a.m);effects.splice(effects.indexOf(a),1)}
   else if(a.animate)a.animate(1-(a.end-clock)/a.life)
   else a.m.material.opacity=(a.end-clock)/a.life
  }
  hud()
 }
 if(!chapter){resetSector(1);spawn()}
 select(0)
 const api={fleet,tick,key,select,fire,trace,shock,hud,bots,props,charges,balls,fields,aim,preview,collapse,clearEnemies,clearTrialDebris,trialDebris,resetSector,say,execute,terrainEffect,save(){
  const saved={health,score,injury,energy},items=props.map(a=>({x:a.m.position.x,z:a.m.position.z,y:a.m.position.y-(a.med?.43:.54),med:a.med,id:a.id,ready:a.ready,armed:a.armed}))
  return ()=>{
   ;({health,score,injury,energy}=saved)
   for(const a of props.splice(0)){world.removeCollider(a.col,false);dispose(a.m)}
   for(const a of items){place(a.x,a.z,a.med,a.y);Object.assign(props.at(-1),{id:a.id,ready:a.ready,armed:a.armed})}
   for(const list of [effects,charges,balls,fields])for(const a of list.splice(0))dispose(a.m)
   pending.length=thrown.length=0;held=null
  }
 },get finisher(){return finisher},get index(){return index},get state(){return {health,wave,score,sandbox,chapter,energy,injury,held:!!held}}}
 return api
}
