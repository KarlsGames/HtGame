import {guide,waves} from './roster'
import {names} from './gear'
import {report,download} from './report'
import {scoring} from './style'
import {director} from './director'
import {sectors} from './world'
import {highway} from './highway'
import {language,tr} from './i18n'
import {shop as supply} from './shop'
import {controller} from './xbox'
import {feedback} from './feedback'
import * as T from 'three'
import R from '@dimforge/rapier3d-compat'
import {structure,V,rand,villaSeed} from './fracture'
import {villa} from './villa'
import {combat} from './combat'
import {landscape,soldier} from './art'
const $=id=>document.getElementById(id)
async function start(){
 const modeDialog=$('switchMode')
 const cycleLanguage=language()
 const chapter=!location.search.includes('arcade')
 const practice=chapter&&Number(location.search.match(/^\?practice=([1-9]|1[0-8])$/)?.[1])||0
 const qaMode=location.hash==='#qa'
 const book=guide()
 const pad=controller()
 let usingPad=false,padBook=false,padShot=false,sprint=false,px=0,py=0,zoom=false
 const guideHint=book.querySelector('small')
 function layout(on){
  usingPad=on
  document.body.classList.toggle('xbox',on)
  guideHint.textContent=on?'放開 View 繼續':'放開 Tab 繼續'
 }
 await R.init()
 const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.shadowMap.autoUpdate=false
 let shadowAt=0,scale=1,slowFrames=0,fastFrames=0
 document.body.append(renderer.domElement)
 let scene=new T.Scene(),camera=new T.PerspectiveCamera(64,1,.034,230)
 const pixelRatio=()=>Math.min(devicePixelRatio,1.45)*scale
 onresize=()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(pixelRatio());renderer.setSize(innerWidth,innerHeight)}
 onresize()
 const world=new R.World(V(0,-15,0))
 const floor=world.createCollider(R.ColliderDesc.cuboid(34,.3,34).setTranslation(0,-.3,0))
 const house=structure(world,scene)
 const weather=landscape(scene)
 if(!chapter){weather.set(1);house.load(()=>villa(house),null,villaSeed)}
 let body=world.createRigidBody(R.RigidBodyDesc.kinematicPositionBased().setTranslation(7,.87,17))
 let player=world.createCollider(R.ColliderDesc.capsule(.53,.28),body)
 const ctrl=world.createCharacterController(.022)
 ctrl.enableAutostep(.32,.18,false);ctrl.enableSnapToGround(.29);ctrl.setMaxSlopeClimbAngle(.83)
 world.timestep=1/60;world.step()
 let {g:person,legs,knees}=soldier(),gun=new T.Group(),fp=new T.Group()
 scene.add(person,gun,camera);camera.add(fp)
 let yaw=.425,pitch=-.053,third=true,vy=0,ground=false,walk=0,active=false,locked=false,keys={},jump=0
 let pressing=false,particles=[],flash=new T.PointLight(0xff9c36,0,10)
 scene.add(flash)
 const up=V(0,1,0),forward=V(),right=V(),eye=V(),look=V(),target=V()
 function hit(p,d,l){
  return world.castRay(new R.Ray(p,d),l,true,undefined,undefined,player)?.timeOfImpact??l
 }
 function pose(){
  forward.set(-Math.sin(yaw),0,-Math.cos(yaw));right.set(-forward.z,0,forward.x)
  person.position.copy(body.translation());person.position.y-=.83;person.rotation.y=yaw
  for(let i=0;i<2;i++){
   const stride=(i? -1:1)*Math.sin(walk)
   const bend=.74*Math.max(0,stride)
   legs[i].rotation.x=.49*stride+bend*.45
   knees[i].rotation.x=-bend
  }
  eye.copy(person.position).addScaledVector(up,1.56)
  camera.rotation.set(pitch,yaw,0,'YXZ')
  let recoil=fx.pose()
  camera.getWorldDirection(look);camera.position.copy(eye)
  if(cinematic>0){
   const a=cinematic*.24
   camera.position.set(Math.sin(a)*18,7+cinematic,Math.cos(a)*19)
   camera.lookAt(sceneCenter)
   camera.getWorldDirection(look)
  }else if(third){
   let v=look.clone().multiplyScalar(-3.45).addScaledVector(right,.91).addScaledVector(up,.81),len=v.length()
   v.normalize();camera.position.addScaledVector(v,Math.max(0,hit(eye,v,len)-.12))
   if(intro>0){
    const t=intro/1.4
    camera.position.lerp(mission?.state.sector===0?V(7,14,39):V(-9,7,21),t*t*(3-2*t))
    camera.getWorldDirection(look)
    camera.lookAt(look.multiplyScalar(20).add(camera.position).lerp(V(0,3,0),t*t*(3-2*t)))
    camera.getWorldDirection(look)
   }
  }
  person.visible=gun.visible=(third||cinematic>0)&&eye.distanceTo(camera.position)>.88
  fp.visible=!gun.visible&&cinematic<=0
  fp.position.set(.309,-.269+.008*Math.sin(walk*2),-.53+recoil*.57);fp.rotation.set(.04+recoil*.46,.153,0)
  target.copy(game.trace(camera.position,look,110).p)
  gun.position.copy(eye).addScaledVector(right,.328).addScaledVector(forward,.13-recoil).addScaledVector(up,-.04)
  let aim=target.clone().sub(gun.position).normalize()
  gun.rotation.set(Math.asin(aim.y)+recoil*.6,Math.atan2(-aim.x,-aim.z),0,'YXZ')
 }
 const geo=new T.IcosahedronGeometry(1,0)
 function puff(p,v,size,life,c,fire=false){
  let mesh=new T.Mesh(geo,new T.MeshBasicMaterial({color:c,transparent:true,depthWrite:false}))
  scene.add(mesh);mesh.position.copy(p);particles.push({mesh,v,size,life,t:0,fire})
 }
 function explode(p,scale=1,source){
  map?.blast(p,scale)
  game.shock(p,scale,source)
  const broken=house.blast(p,scale)
  fx.blast(p,scale,broken);flash.position.copy(p);flash.intensity=240
  for(let i=0;i<67;i++){
   let v=V(rand()-.5,rand()-.45,rand()-.5).normalize(),fire=i<33
   puff(p.clone().addScaledVector(v,.33),v.multiplyScalar(fire?6+rand()*11:rand()*3.6),fire?.08+rand()*.38:.3+rand()*.49,fire?.12+rand()*.27:.58+rand()*.85,fire?(i%2?0xff6a12:0xffdf68):(i%2?0x918477:0xd4bc98),fire)
  }
 }
 const rays=[up,...Array.from({length:8},(_,i)=>V(Math.cos(i*Math.PI/4),.15,Math.sin(i*Math.PI/4)).normalize())]
 function enclosure(){
  return rays.filter(d=>world.castRay(new R.Ray(eye,d),7,true,R.QueryFilterFlags.EXCLUDE_DYNAMIC,undefined,player)).length/rays.length
 }
 const fx=feedback({eye,right,scene,camera,puff,pad,enclosure})
 const style=scoring($('styleRank')),shots=names.map(()=>0),dashDir=V()
 let dash=0,cool=0,buffer=0,slow=0,elapsed=0,charge=0,charging=-1,mouseAim=false
 let cycleCard,finished=0,scanTime=0,swapTime=0,swapping=false,slot=0,stop=0,wx=0,wy=0
 const sets=[0,2],overlay=new T.Group()
 scene.add(overlay)
 const shop=supply()
 let airJump=true,rescueAt=0,glide=0,cinematic=0,intro=0
 const sceneCenter=V()
 function move(x,y,z,a=0,b=0){
  vy=jump=dash=0;airJump=true
  body.setTranslation(V(x,y,z),true);body.setNextKinematicTranslation(V(x,y,z));yaw=a;pitch=b;pose()
 }
 function respawn(){
  if(game.state.chapter&&mission?.checkpoint){
   const [x,y,z,yaw]=mission.checkpoint
   move(x,y+.9,z,yaw);return
  }
  const stage=mission?.zone?.stage
  if(mission?.state.sector!==1&&stage!==undefined)move(mission.zone.x,.9,mission.zone.z+5)
  else if(stage===2)move(0,9.75,3.8,0,.13)
  else if(stage===1)move(.4,.9,1)
  else if(stage===3)move(-2,.9,12)
  else move(7,.9,17,.425,-.053)
 }
 function fault(seconds){
  slow=seconds;fx.slow(true);document.body.classList.add('fault')
 }
 function rescue(){
  if(!slow&&elapsed>=rescueAt){fault(.9);rescueAt=elapsed+15}
 }
 const game=combat({scene,world,player,body,house,eye,look,target,hit,puff,explode,gun,fp,fx,style,shop,rescue,respawn,chapter,dodging:()=>dash>0})
 function finale(i){
  sceneCenter.set(i===3?-5:0,3,i===4?-2.8:0)
  cinematic=2.2;fault(2.2)
  for(const x of [-1.5,1.5])house.blast(V(sceneCenter.x+x,1.6,sceneCenter.z),1.9)
  fx.sound('climax')
 }
 const setHighway=chapter?highway(scene,world,floor):null
 const mission=chapter?director({scene,house,game,body,style,reward:(stage,n)=>map.reward(stage,n),fx,move,finale,setHighway,record:r=>map.record(r),saveScene:()=>map.saveScene()}):null
 const map=chapter?sectors({practice,scene,house,weather,game,body,shop,move,mission,respawn,setHighway,resume:()=>{if(active)fx.unlock()},reset(preview){
  shadowAt=warningUntil=0
  intro=preview?1.4:0
  resetInput();clearScan();style.reset();elapsed=slow=cool=glide=rescueAt=stop=cinematic=0;shots.fill(0);cycleCard=null
  fx.silence();fx.slow(false);document.body.classList.remove('fault')
  for(const a of particles.splice(0)){scene.remove(a.mesh);a.mesh.material.dispose()}
 }}):null
 function atlas(code){
  if(!map||!game.state.chapter)return
  resetInput();keys={};px=py=0;map.key(code)
  if(map.opened)fx.pause()
  else if(active)fx.unlock()
 }
 function command(code){
  if(practice&&code==='KeyB')return switchMode()
  if(code==='KeyB'&&game.state.chapter){mission?.leave();map.leave();$('route').hidden=true}
  if(code==='KeyE'&&(game.execute()||mission?.interact()||game.state.chapter&&map?.interact()))return
  game.key(code)
 }
 function openShop(){
  if(practice)return
  if(mission?.zone||game.bots.length){game.say('解除封鎖後可使用補給站');return}
  resetInput();keys={};px=py=0;shop.toggle()
 }
 Array.from(document.getElementById('rack').children).forEach((el,i)=>el.style.setProperty('--angle',i*36+'deg'))
 house.onCollapse=nodes=>{
  if(scanTime)clearScan()
  if(nodes.length){game.collapse(nodes);style.collapse(nodes.length)}
  if(nodes.length>30)stop=.05
 }
 function scan(){
  const col=game.trace(camera.position,look,80,true).col
  const {piers,weak,cut,fall}=house.forecast(house.parts.find(a=>!a.dead&&a.col===col))
  clearScan()
  for(const [parts,color] of [[weak,0xffce53],[piers,0x34ffea],[fall,0xff532c],[cut?[cut]:[],0xffffff]]){
   for(const a of parts){
    const m=new T.Box3Helper(a.box,color)
    m.material.depthTest=m.material.depthWrite=false;m.renderOrder=10
    overlay.add(m)
   }
  }
  scanTime=2.5
  $('scan').textContent='青・承重柱　黃・臨界　白・模擬切點　橙・預估連鎖 '+fall.length+' 塊'
 }
 function clearScan(){
  for(const m of overlay.children){m.geometry.dispose();m.material.dispose()}
  overlay.clear();$('scan').textContent='';scanTime=0
 }
 function card(){
  const parts=house.parts.filter(a=>a.type!=='tree'&&a.type!=='paving')
  const weapons=names.filter((_,i)=>shots[i]).sort((a,b)=>shots[names.indexOf(b)]-shots[names.indexOf(a)]).slice(0,3)
  renderer.render(scene,camera)
  return report(renderer.domElement,{...game.state,sector:map?.state.index??1,chapterIndex:map?.state.chapter,medal:(practice?'末戰練習　':'')+(mission?.state.complete?mission.state.medal:'進行中'),rank:style.state.rank,chain:style.state.chain,seconds:elapsed,seed:villaSeed,weapons,percent:100*parts.filter(a=>a.dead).length/parts.length})
 }
 function muzzle(){
  const p=eye.clone().addScaledVector(right,gun.visible?.33:.19).addScaledVector(up,-.105)
  return [p,game.state.held?look.clone():target.clone().sub(p).normalize()]
 }
 function fire(power=0){
  if(!active||cinematic>0||map?.state.ride)return
  intro=0
  pose()
  const [p,d]=muzzle()
  if(game.fire(p,d,power)){
   shots[game.index]++
   fx.fire(game.index,p,target.clone().sub(p).normalize())
  }
 }
 function trigger(){
  if(game.index===4||game.index===9||game.index===8&&game.state.held){charging=game.index;charge=0}
  else fire()
 }
 function release(){
  if(charging===game.index&&book.hidden)fire(charge)
  charging=-1;charge=0
 }
 function swapStart(){swapping=true;swapTime=wx=wy=0}
 function wheel(x,y){
  const i=(10+Math.round(Math.atan2(x,-y)*5/Math.PI))%10
  if(i!==game.index)game.select(i)
 }
 function swapEnd(){
  if(!swapping)return
  swapping=false
  if(swapTime<.28){
   if(sets[1-slot]===game.index)sets[1-slot]=sets[slot]
   sets[slot]=game.index;slot=1-slot
   game.select(sets[slot])
   if(game.index===2)fire()
  }
  document.body.classList.remove('wheel')
 }
 function aim(on){zoom=on;game.aim(on)}
 function resetInput(){
  mouseAim=swapping=pressing=padShot=false;buffer=charge=0;charging=-1
  document.body.classList.remove('wheel');aim(false)
 }
 const markers=['west','east','north','south'].map($)
 const directions=['◀','▶','▲','▼']
 const offset=V(),nearest=[],urgent=[]
 function bearings(){
  for(let i=0;i<4;i++){nearest[i]=Infinity;urgent[i]=false}
  const goal=!game.bots.length&&mission?.target
  if(goal){
   offset.copy(goal).sub(eye)
   const x=offset.dot(right),z=offset.dot(forward)
   if(Math.hypot(x,z)>3)nearest[Math.abs(x)>Math.abs(z)?x<0?0:1:z>0?2:3]=offset.length()
  }
  for(const bot of game.bots){
   const p=bot.m.position
   const q=offset.copy(p).project(camera)
   if(q.z>=-1&&q.z<=1&&Math.abs(q.x)<=1&&Math.abs(q.y)<=1)continue
   const front=q.z>=-1&&q.z<=1
   const side=front?(Math.abs(q.x)>Math.abs(q.y)?(q.x<0?0:1):(q.y>0?2:3)):3
   nearest[side]=Math.min(nearest[side],p.distanceTo(eye))
   if(bot.lock&&bot.cd<=.5)urgent[side]=true
  }
  markers.forEach((el,i)=>{
   const hidden=!isFinite(nearest[i])||cinematic>0||intro>0
   if(el.hidden!==hidden)el.hidden=hidden
   if(hidden)return
   const text=directions[i]+' '+Math.ceil(nearest[i])+' m'
   el.classList.toggle('objective',!!goal)
   if(el.textContent!==text)el.textContent=text
   el.classList.toggle('hot',urgent[i])
  })
 }
 let warningUntil=0
 function warning(){
  bearings()
  const t=game.fleet.threat(),arrow=$('danger'),cross=$('cross')
  if(t)warningUntil=elapsed+.18
  arrow.hidden=!t&&(!game.bots.length||elapsed>=warningUntil)
  cross.hidden=!t
  if(!t)arrow.classList.remove('now')
  if(!t)return
  const v=t.p.clone().sub(eye)
  arrow.style.transform='rotate('+Math.atan2(v.dot(right),v.dot(forward))+'rad)'
  arrow.classList.toggle('now',t.remaining<=.16+shop.windowBonus)
  const q=t.p.clone().project(camera)
  cross.hidden=q.z>1||q.z< -1||Math.abs(q.x)>1||Math.abs(q.y)>1
  cross.style.left=(q.x+1)*50+'%';cross.style.top=(1-q.y)*50+'%'
 }
 function step(dt){
  if(map?.state.ride){map.tick(dt,elapsed);return}
  let v=forward.clone().multiplyScalar(!!keys.KeyW-!!keys.KeyS-py).addScaledVector(right,!!keys.KeyD-!!keys.KeyA+px).clampLength(0,1)
  elapsed+=dt;cool-=dt;dash-=dt
  intro=v.lengthSq()||zoom||jump>0||buffer>0?0:Math.max(0,intro-dt)
  cinematic=Math.max(0,cinematic-dt)
  if(swapping&&(swapTime+=dt)>.28)document.body.classList.add('wheel')
  if(charging!==game.index)charging=-1
  if(charging>=0)charge=Math.min(1,charge+dt)
  $('power').textContent=charging>=0?'蓄力 '+Math.round(charge*100)+'%':''
  if(scanTime>0&&(scanTime-=dt)<=0)clearScan()
  if(buffer>0&&cool<=0){
   buffer=0;dash=.3;cool=.64
   dashDir.copy(v.lengthSq()?v:right).normalize()
   const t=game.fleet.threat()
   if(!slow&&t&&t.remaining>=0&&t.remaining<=.16+shop.windowBonus){
    fault(1.8);style.perfect()
    fx.sound('zap',.77,.85)
   }else fx.sound('jet',1.8,.5)
  }
  buffer-=dt
  if(slow>0){
   slow=Math.max(0,slow-dt)
   $('timer').style.setProperty('--left',Math.min(1,slow/1.8)*360+'deg')
   if(!slow){fx.slow(false);document.body.classList.remove('fault')}
  }
  const worldDt=slow?dt*.2:dt
  style.tick(worldDt)
  if(game.finisher){
   const d=game.finisher.b.m.position.clone().sub(eye).normalize()
   const a=Math.atan2(-d.x,-d.z)-yaw
   yaw+=Math.atan2(Math.sin(a),Math.cos(a))*.23;pitch+=(Math.asin(d.y)-pitch)*.23
  }else if(zoom&&third){
   let best=.975,lock
   for(const b of game.bots){
    const d=b.m.position.clone().sub(camera.position),l=d.length(),dot=d.normalize().dot(look)
    if(dot>best&&hit(camera.position,d,l)>=l-.1){best=dot;lock=d}
   }
   if(lock){
    const a=Math.atan2(-lock.x,-lock.z)-yaw
    yaw+=Math.atan2(Math.sin(a),Math.cos(a))*.16;pitch+=(Math.asin(lock.y)-pitch)*.16
   }
  }
  let speed=zoom?2.5:keys.ShiftLeft||keys.ShiftRight||sprint?7.7:4.3
  if(jump>0&&dash>0)glide=.54
  glide-=dt
  if(dash>0||glide>0){
   v.copy(dashDir);speed=13.5
   puff(V().copy(body.translation()),V(0,.4,0),.32,.21,0x63deff,true)
  }
  const fov=T.MathUtils.lerp(camera.fov,game.finisher?38:(zoom?43:64)+(dash>0?6:0),.29)
  if(Math.abs(fov-camera.fov)>.001){camera.fov=fov;camera.updateProjectionMatrix()}
  if(v.lengthSq()&&ground)walk+=dt*speed*2.2
  else walk*=.78
  if(ground)airJump=true
  if(jump>0){
   const below=p=>eye.y-p.y>.65&&eye.y-p.y<3&&Math.hypot(eye.x-p.x,eye.z-p.z)<1.45
   const stepOff=!ground&&(game.bots.some(b=>below(b.m.position))||house.dynamic.some(a=>below(a.body.translation())))
   if(ground||airJump||stepOff){
    vy=stepOff?10:ground?6.65:7.6;jump=0
    airJump=ground||stepOff
    if(!ground){fx.sound('jet',1.6,.47);puff(eye.clone().addScaledVector(up,-1.4),V(0,-2,0),.46,.22,0x6edbff,true)}
   }
  }
  jump-=dt;vy-=17*dt;v.multiplyScalar(speed*dt);v.y=vy*dt
  let b=body.translation()
  if(mission?.zone){
   const q=V().copy(b).add(v);mission.contain(q);v.x=q.x-b.x;v.z=q.z-b.z
  }
  if(game.state.chapter)map.limit(b,v)
  else if(Math.hypot(b.x+v.x,b.z+v.z)>21&&b.x*v.x+b.z*v.z>0)v.x=v.z=0
  ctrl.computeColliderMovement(player,v,R.QueryFilterFlags.EXCLUDE_DYNAMIC)
  let delta=ctrl.computedMovement()
  ground=ctrl.computedGrounded()
  if(ground&&vy<0||vy>0&&delta.y<.001)vy=0
  body.setNextKinematicTranslation(V().copy(b).add(delta))
  world.timestep=worldDt;world.step()
  fx.tick(dt);flash.intensity*=.73
  if((pressing||padShot)&&(game.index===1||game.index===7))fire()
  const finishing=game.finisher
  game.tick(worldDt,dt)
  if(finishing&&!game.finisher)stop=.1
  mission?.tick(dt)
  map?.tick(dt,elapsed)
  const supplyText=practice?'末戰練習　不計入戰役進度':'✚ '+shop.balance+' 殘骸　'+(usingPad?'按下 LS':'T')+' 補給'
  if($('supply').textContent!==supplyText)$('supply').textContent=supplyText
  particles=particles.filter(a=>{
   let k=(a.t+=worldDt)/a.life
   if(k>=1){scene.remove(a.mesh);a.mesh.material.dispose();return false}
   a.mesh.position.addScaledVector(a.v,worldDt);a.v.multiplyScalar(.967**(worldDt*60));a.v.y+=(a.fire?-.145:.029)*worldDt*60
   a.mesh.scale.setScalar(a.size*(a.fire?1-k:k+.44));a.mesh.material.opacity=(1-k)*(a.fire?1:.63)
   return true
  })
 }
 function pause(){
  resetInput()
  px=py=jump=0;padShot=sprint=zoom=padBook=false
  pad.holdReset(false,0)
  fx.pause()
  book.hidden=true
  active=false;pressing=false;keys={};$('hint').style.display='flex';$('hint').innerHTML='<svg width="16" height="22" viewBox="0 0 16 22"><rect x="1" y="1" width="14" height="20" rx="7" stroke="white" fill="none" stroke-width="2"/><path fill="#ffb43f" d="M2 10V8Q2 2 7 2V10Z"/></svg> 點擊進入　·　左鍵發射　／　Xbox A'
 }
 if(map){
  if(practice)map.loadChapter(practice-1)
  else if(location.search.includes('villa'))map.load(1)
  else if(location.search.includes('coast'))map.load(0)
  else map.loadChapter(0)
 }
 else $('route').innerHTML='<span class="keyboardOnly">L 語言</span><span class="padOnly">Menu → 語言</span>'
 pause()
 const padHint='按 A 或 Menu 開始　·　RT 射擊\nY 切換模式　X 戰報 PNG　→ 語言'
 function switchMode(){
  resetInput();keys={};px=py=jump=0;fx.pause()
  modeDialog.returnValue='cancel';modeDialog.showModal()
 }
 function saveReport(){
  download(cycleCard||card());fx.notify('已送出戰報 PNG 下載請求')
 }
 function switchView(){
  third=!third;$('mode').textContent=third?'第一人稱':'第三人稱';pose()
 }
 function pollPad(dt){
  const {p,lost,used,down,taps,x,y,rx,ry}=pad.poll()
  if(lost){
   if(usingPad||padBook){pause();$('hint').textContent='手把已斷線　·　重新連接或點擊繼續'}
   layout(false);px=py=0;padShot=sprint=zoom=false
   return
  }
  if(!p||document.hidden||!document.hasFocus())return
  if(!usingPad&&(used||!active))layout(true)
  if(modeDialog.open){
   const [cancel,confirm]=modeDialog.querySelectorAll('button')
   if(taps[1])modeDialog.close('cancel')
   else if(taps[14])cancel.focus()
   else if(taps[15])confirm.focus()
   else if(taps[0])modeDialog.close(document.activeElement===confirm?'switch':'cancel')
   return
  }
  if(map?.opened){
   for(const [i,k] of [[0,'Enter'],[1,'Escape'],[3,'KeyR'],[10,'KeyF'],[12,'ArrowUp'],[13,'ArrowDown'],[14,'ArrowLeft'],[15,'ArrowRight']])if(taps[i])atlas(k)
   return
  }
  if(shop.opened){
   if(taps[12])shop.key('ArrowUp')
   if(taps[13])shop.key('ArrowDown')
   if(taps[0])shop.key('Enter')
   if(taps[1]||taps[10])shop.close()
   return
  }
  if(!active){
   if($('hint').textContent!==tr(padHint))$('hint').textContent=padHint
   if(taps[3])switchMode()
   else if(taps[2])saveReport()
   else if(taps[15])cycleLanguage()
   else if(taps[0]||taps[9]){active=true;fx.unlock();$('hint').style.display='none'}
   return
  }
  if(taps[9]){pause();$('hint').textContent=padHint;return}
  if(taps[8]&&down[4]&&game.state.chapter){atlas('KeyG');return}
  if(taps[8]&&book.hidden){
   resetInput();padBook=true;book.hidden=false;keys={};fx.pause()
  }
  if(padBook&&!down[8]){padBook=false;book.hidden=true;fx.unlock()}
  if(!book.hidden)return
  px=x;py=y;aim(mouseAim||down[6])
  if(taps[10]){openShop();return}
  sprint=down[5]
  if(!swapping||swapTime<.28){
   yaw-=rx*dt*(zoom?1.45:3.6)
   pitch=T.MathUtils.clamp(pitch-ry*dt*(zoom?1.05:2.58),-1.46,1.46)
  }
  if(rx||ry)pose()
  if(taps[0])jump=.16
  if(taps[1])game.key('KeyF')
  if(taps[2])command('KeyE')
  if(taps[3])switchView()
  if(taps[5])buffer=.14
  if(taps[4])swapStart()
  if(swapping&&!down[4]&&!keys.KeyQ)swapEnd()
  if(taps[11])scan()
  if(swapping&&swapTime>.28&&Math.hypot(rx,ry)>.5)wheel(rx,ry)
  if(taps[12])command('KeyB')
  if(taps[13])fx.key('KeyH')
  if(taps[14])fx.key('KeyM')
  pad.holdReset(down[15],dt)
  if(!down[7]&&padShot){padShot=false;release()}
  if(taps[7]){padShot=true;trigger()}
 }
 if(!qaMode)document.onpointerlockchange=()=>{locked=!!document.pointerLockElement;if(!locked)pause()}
 onblur=pause
 oncontextmenu=e=>e.preventDefault()
 modeDialog.onclose=()=>{
  if(modeDialog.returnValue==='switch')location.search=game.state.chapter?'?arcade':'?campaign'
  else if(active)fx.unlock()
 }
 onmousedown=e=>{
  if(modeDialog.open)return
  if(shop.opened||map?.opened)return
  if(e.button===2&&active&&book.hidden){layout(false);mouseAim=true;aim(true);return}
  if(e.button!==0)return
  if(!book.hidden)return
  layout(false);fx.unlock()
  if(active&&(qaMode||locked)){pressing=true;trigger();return}
  if(active){pressing=true;trigger()}
  active=true;$('hint').style.display='none'
  if(!qaMode)renderer.domElement.requestPointerLock?.()?.catch(()=>{})
 }
 onmouseup=e=>{
  if(e.button===0&&pressing){pressing=false;release()}
  if(e.button===2){mouseAim=false;aim(false)}
 }
 onwheel=e=>{if(active&&!modeDialog.open&&book.hidden&&!shop.opened&&!map?.opened){layout(false);pressing=false;game.select(game.index+Math.sign(e.deltaY))}}
 onmousemove=e=>{
  if(modeDialog.open||!active||!book.hidden||shop.opened||map?.opened||(!locked&&usingPad))return
  if(swapping&&swapTime>.28){
   wx+=e.movementX;wy+=e.movementY
   if(Math.hypot(wx,wy)>12)wheel(wx,wy)
   return
  }
  const sensitivity=zoom?.0012:.0022
  yaw-=e.movementX*sensitivity;pitch=T.MathUtils.clamp(pitch-e.movementY*sensitivity,-1.46,1.46)
 }
 onkeydown=e=>{
  if(modeDialog.open)return
  if(map?.opened||e.code==='KeyG'&&!shop.opened&&book.hidden&&game.state.chapter){if(!e.repeat)atlas(e.code);return}
  if(shop.opened){e.preventDefault();if(!e.repeat)shop.key(e.code==='KeyT'?'Escape':e.code);return}
  if(padBook)return
  layout(false)
  if(e.code==='Tab'){e.preventDefault();resetInput();book.hidden=false;keys={};fx.pause();return}
  fx.key(e.code)
  if(!book.hidden)return
  if(e.repeat)return
  if(e.code==='KeyJ')return switchMode()
  if(active&&e.code==='KeyT'){openShop();return}
  keys[e.code]=true
  if(active&&e.code.startsWith('Shift'))buffer=.14
  if(active&&e.code==='KeyQ')swapStart()
  if(active&&e.code==='KeyC')scan()
  if(e.code==='KeyP')saveReport()
  if(e.code.startsWith('Digit'))pressing=false
  if(active||e.code==='KeyB'||e.code.startsWith('Digit'))command(e.code)
  if(e.code==='KeyV')switchView()
  if(e.code==='KeyR'){
   if(game.state.chapter)map.restart()
   else location.reload()
  }
  if(e.code==='Space')jump=.16
  if(e.code==='Escape')pause()
 }
 onkeyup=e=>{keys[e.code]=false;if(e.code==='KeyQ')swapEnd();if(e.code==='Tab'&&!padBook){book.hidden=true;if(active)fx.unlock()}}
 let last=performance.now(),acc=0
 function loop(now){
  const started=performance.now()
  let dt=Math.min(.083,(now-last)/1000);last=now
  pollPad(dt)
  if(modeDialog.open){requestAnimationFrame(loop);return}
  if(active&&book.hidden&&!shop.opened&&!map?.opened){
   // React to sustained pressure, not a single build or explosion.
   slowFrames=dt>.021?slowFrames+1:Math.max(0,slowFrames-1)
   fastFrames=dt<.018?fastFrames+1:Math.max(0,fastFrames-20)
   if((scale===1&&slowFrames>=8)||(scale<1&&fastFrames>=300)){
    scale=scale===1?.75:1
    renderer.setPixelRatio(pixelRatio())
    fastFrames=slowFrames=0
   }
   // Amortize a missed frame without stacking five physics steps onto the next draw.
   acc=Math.min(acc+dt,5/60)
   const budget=acc>=4/60?3:2
   for(let steps=0;acc>=1/60&&steps<budget;steps++){
    if(stop>0)stop-=1/60
    else step(1/60)
    acc-=1/60
   }
   house.sync()
  }
  if(active&&!shop.opened&&!map?.opened||needsFrame){
   if(now>=shadowAt||needsFrame){
    renderer.shadowMap.needsUpdate=true
    shadowAt=now+(scale<1?60:dash>0?16:30)
   }
   pose();game.preview(...muzzle());renderer.render(scene,camera);warning();needsFrame=false
   const {wave,sandbox}=game.state
   if(game.state.chapter&&mission.state.complete){cycleCard??=card()}
   else if(game.state.chapter||sandbox||game.bots.length){cycleCard=null;finished=0;$('result').hidden=true}
   else if(wave%waves.length===0&&finished!==wave){
    finished=wave;cycleCard=card();$('result').hidden=false
   }
  }
  if(window.qa)window.qa.loopMs=performance.now()-started
  requestAnimationFrame(loop)
 }
 let needsFrame=true
 addEventListener('resize',()=>needsFrame=true)
 addEventListener('keydown',()=>needsFrame=true)
 pose();requestAnimationFrame(loop)
 if(qaMode)window.qa={fx,game,house,world,body,step,pose,fire,explode,renderer,style,card,mission,shop,move,get action(){return {dash,slow,charge,zoom,elapsed}},get state(){return [body.translation(),target.toArray(),house.parts.filter(a=>a.dead).length,house.dynamic.length,ground]}}
 if(window.qa)window.qa.map=map
}
start().catch(e=>{$('hint').textContent='啟動失敗　'+e.message;console.error(e)})
