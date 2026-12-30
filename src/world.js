import * as T from 'three'
import {V,villaSeed} from './fracture'
import {villa} from './villa'
import {landmark,proxy} from './landmarks'
import {routes,approach,coastWaves} from './routes'
export const coast=['海岸公路','濱海別墅','港口貨櫃場','懸崖燈塔','峭壁高架橋','山頂堡壘']
const $=id=>document.getElementById(id)
const key='faultline-coast-v1'
const campaignKey='faultline-campaign-v1'
const titles=routes.map(r=>r?.name||'收費站')
const region=n=>Math.floor(n/3)
const number=n=>String(n+1).padStart(2,'0')
function readProgress(key,count){
 const list=Array.from({length:count},()=>({grade:-1,rifts:0}))
 try{
  const data=JSON.parse(localStorage.getItem(key))
  list.forEach((p,i)=>{
   const b=data?.[i]
   if(!Number.isInteger(b?.grade)||b.grade< -1||b.grade>5)return
   const mask=Number.isInteger(b.rifts)&&b.rifts>=0&&b.rifts<=3?b.rifts:b.rift?1:0
   if(i===15&&b.breach===true)p.breach=true
   if(Number.isInteger(b.seals)&&b.seals>0&&b.seals<=7)p.seals=b.seals
   if(Number.isInteger(b.paid)&&b.paid>0&&b.paid<=7)p.paid=b.paid
   Object.assign(p,{grade:b.grade,rift:!!b.rift,rifts:mask,box:!!b.box,verses:Array.isArray(b.verses)?b.verses.slice(0,3).filter(n=>Number.isInteger(n)&&n>=0&&n<6):[]})
  })
 }catch{}
 return list
}
export function sectors({practice,scene,house,weather,game,body,shop,move,mission,reset,resume,respawn,setHighway}){
 const classic=readProgress(key,6),campaign=readProgress(campaignKey,18)
 if(campaign[0].grade<0&&classic[0].grade>=0){
  const p=campaign[0],old=classic[0]
  campaign[0]={...old,seals:p.seals,rifts:p.rifts|old.rifts,rift:p.rift||old.rift,box:p.box||old.box}
 }
 let progress=classic,chapter=-1,route=null,entry=null
 const saves=[],far=coast.map((_,i)=>{
  const group=new T.Group();group.add(proxy(i));return group
 })
 let index=-1,selected=0,ride=0,dir=0,loadMs=0
 const persist=()=>{try{localStorage.setItem(chapter<0?key:campaignKey,JSON.stringify(progress))}catch{}}
 const unlocked=i=>i>=0&&i<progress.length&&(practice||i===0||progress[i-1].grade>=0||progress[i].grade>=0)
 const current=()=>chapter<0?index:chapter
 const materials=new T.MeshLambertMaterial(),cube=new T.BoxGeometry(),rock=new T.IcosahedronGeometry(1,0)
 const matrix=new T.Matrix4(),color=new T.Color()
 const cache=new T.Mesh(new T.BoxGeometry(.66,.48,.55),new T.MeshStandardMaterial({color:0xffb21c,emissive:0x663311}))
 const pin=new T.Mesh(new T.OctahedronGeometry(.22),new T.MeshBasicMaterial({color:0xffea91}))
 pin.position.y=.74;cache.add(pin);scene.add(cache)
 const gem=new T.Mesh(new T.OctahedronGeometry(.7),new T.MeshStandardMaterial({color:0x78ffdc,emissive:0x148c88}))
 gem.add(new T.Mesh(new T.TorusGeometry(1,.065,6,24),pin.material))
 const seals=[gem,gem.clone(),gem.clone()]
 for(const m of seals)m.visible=false
 scene.add(...seals)
 const countSeals=p=>(p.seals||0).toString(2).replace(/0/g,'').length
 const lines=[-1,1].map(side=>{
  const group=new T.Group(),mat=new T.MeshStandardMaterial({color:0xffb31f})
  function beam(x,y,w,h){const m=new T.Mesh(new T.BoxGeometry(w,h,.16),mat);m.position.set(side*x,y,12);group.add(m)}
  beam(14,2, .22,4);beam(24,4,20,.08);beam(14,3.65,.75,.25)
  scene.add(group);return group
 })
 for(const m of far)scene.add(m)
 function damageMask(){
  const mask=new Uint8Array(Math.ceil(house.parts.length/8))
  house.parts.forEach((a,i)=>{if(a.dead)mask[i>>3]|=1<<(i&7)})
  return mask
 }
 function saveScene(){
  const mask=damageMask(),hp=house.parts.map(a=>a.hp),restore=setHighway.save()
  return ()=>{
   restore()
   house.load(()=>build(index,house),mask,villaSeed,index)
   house.parts.forEach((a,i)=>{a.hp=hp[i]})
  }
 }
 function save(){
  const mask=damageMask(),previous=saves[index]?.mask
  const rubble=saves[index]?.rubble||[]
  for(const a of house.dynamic){
   const {x,z}=a.body.translation()
   if(Math.abs(x)<21&&Math.abs(z)<20)rubble.push([x,z])
  }
  if(rubble.length>80)rubble.splice(0,rubble.length-80)
  saves[index]={mask,rubble,barrels:game.props.filter(a=>!a.med).map(a=>a.id),medal:mission.state.complete?mission.state.medal:''}
  if(previous&&mask.every((n,i)=>n===previous[i]))return
  const m=far[index]
  m.children[0].visible=false
  const snapshot=m.children[1]||new T.InstancedMesh(cube,materials,house.parts.length)
  const size=V()
  snapshot.count=0
  for(const a of house.parts)if(!a.dead){
   a.box.getSize(size)
   snapshot.setMatrixAt(snapshot.count,matrix.makeScale(size.x,size.y,size.z).setPosition(a.p))
   snapshot.setColorAt(snapshot.count++,color.fromBufferAttribute(a.geo.attributes.color,0))
  }
  snapshot.instanceMatrix.needsUpdate=true
  if(snapshot.instanceColor)snapshot.instanceColor.needsUpdate=true
  snapshot.boundingSphere=null
  if(!snapshot.parent)m.add(snapshot)
 }
 const debris=new T.InstancedMesh(rock,new T.MeshLambertMaterial({color:0x9d9385}),80)
 debris.frustumCulled=false;scene.add(debris)
 const build=(i,h)=>i===1?villa(h):landmark(h,i)
 const prepare=i=>house.prepare(i,h=>build(i,h))
 const front=a=>a.p.z>2.9&&a.p.z<3.6&&Math.abs(a.p.x)<1.5&&a.p.y<2.8
 function rememberBreach(){
  if(chapter===15&&!campaign[15].breach&&house.parts.some(a=>a.dead&&a.type==='wall'&&front(a))){
   campaign[15].breach=true
   persist()
   game.say('外牆已破，撤離時可穿過堡壘',4)
  }
 }
 let choice=0
 function loadChapter(n,replay=false){
  load(region(n),replay,0,n)
 }
 function load(i,replay=false,edge=0,n=-1){
  choice++
  const start=performance.now()
  if(index>=0&&chapter<0)save()
  chapter=n;route=routes[n]||null
  entry=n>=0?approach(n+1,route):null
  if(practice)entry.practice=true
  if(route?.kind==='chase')route={...route,convoy:entry.at(100)}
  if(!practice&&n===17&&campaign[15].breach){
   route={...route,waves:route.waves.slice(),bypass:[
    {...route.spawn,name:'缺口前哨'},{x:0,y:0,z:-11,name:'堡壘後門'}
   ]}
  }
  progress=n<0?classic:campaign
  if(replay&&n<0)saves[i]=null
  const data=n<0?saves[i]:null
  index=i;ride=0;reset(!edge&&!data&&!entry)
  setHighway(i===0||!!route,route,entry)
  game.resetSector(i,data?.barrels,route)
  house.load(()=>build(i,house),data?.mask,villaSeed,i)
  if(!practice&&n===15&&!campaign[15].breach)game.say('第一戰後直走，炸開紅框正門為撤離開路',6)
  if(route?.bypass){
   house.strike(house.parts.filter(a=>Math.abs(a.p.x)<1.5&&a.p.y<2.8).map(a=>[a.p,a.col]),2)
   game.say('第一波後繼續直走，可穿過外牆缺口撤離',4)
  }
  debris.count=data?.rubble.length||0
  data?.rubble.forEach(([x,z],j)=>debris.setMatrixAt(j,matrix.makeScale(.35+j%4*.09,.15+j%5*.06,.5).setPosition(x,.06,z)))
  debris.instanceMatrix.needsUpdate=true
  weather.set(i,!!route)
  far.forEach((m,j)=>{m.position.x=48*(j-i);m.visible=!route&&i!==0&&j!==i&&Math.abs(j-i)<=3})
  lines[0].visible=!route&&i>0;lines[1].visible=!route&&i>0&&i<5
  if(i===0)cache.position.set(-16,18.28,14)
  else cache.position.set(i%2?-10:10,.28,-8)
  cache.visible=!practice&&!route&&!progress[current()].box
  const saved=progress[current()]
  seals.forEach((m,j)=>{
   m.visible=!practice&&!!entry&&!(saved.seals&(1<<j))
   if(entry)m.position.copy(entry.seals[j])
  })
  if(entry)setHighway.gate.visible=!(saved.seals&4)
  mission.enter(i,data?.medal,edge!==0,saved.rifts||Number(!!saved.rift),route,entry)
  if(entry){
   const {x,y,z}=practice?(route?.waves||coastWaves).at(-1):entry.start
   if(practice&&n===0)move(x,y+.9,z+3,.67,.08)
   else move(x,y+.9,z,practice?0:entry.yaw,practice?.34:-.08)
   setHighway.tick(0,body.translation(),0,game)
  }else if(i===0){
   if(data?.medal)move(-46,12.9,32)
   else move(0,.9,32,0,-.08)
  }else if(edge)move(-edge*23.8,.88,12,-edge*Math.PI/2)
  else move(7,.87,17,.425,-.053)
  $('sector').textContent=number(current())+'　'+coast[i]+(n<0?'':' · '+titles[n])
  $('travel').textContent=''
  game.hud()
  mission.tick(0)
  loadMs=performance.now()-start
 }
 function reward(stage,points){
  const p=progress[current()]
  if(stage!==3){
   if(p.grade>=0||p.paid&(1<<stage))return 0
   p.paid|=1<<stage
   persist()
  }
  shop.earn(points)
  return points
 }
 function record(result){
  const p=progress[current()]
  if(result.grade>=0)rememberBreach()
  if(index===0||route)p.rifts|=result.rifts
  if(result.grade>=0&&result.grade>=p.grade){p.grade=result.grade;p.verses=result.results.map(a=>a.grade)}
  p.rift||=result.rift;persist()
  if(result.grade>=0&&index<5&&(chapter<0||chapter%3===2))prepare(index+1)
 }
 function show(){
  const el=$('atlas');el.hidden=false
  const start=Math.floor(selected/6)*6
  const names=(chapter<0?coast:titles).slice(start,start+6)
  $('pages').hidden=chapter<0
  $('pageNo').textContent=(1+start/6)+' / 3'
  $('practice').hidden=chapter<0
  $('practice').textContent='F / LS　'+(practice?'返回戰役':'末戰練習')
  $('switchAtlas').textContent=chapter<0?'18 章戰役':'經典六區'
  $('trail').innerHTML=names.map((_,k)=>{
   const i=k+start,x=56+154*k,y=[62,43,58,23,39,15][k]
   return '<g transform="translate('+x+' '+y+')" fill="'+(selected===i?'#ffcc55':unlocked(i)?'#78e5d1':'#708596')+'"><circle r="13"/><text y="4" text-anchor="middle" font-size="12" fill="#0a1b30">'+number(i)+'</text></g>'
  }).join('')
  $('locations').innerHTML=names.map((n,k)=>{
   const i=start+k,p=progress[i],available=unlocked(i)||i===current()
   if(practice)return '<button data-zone="'+i+'" class="'+(i===selected?'current':'')+'"><b>'+number(i)+'　'+n+'</b><small>末戰練習</small></button>'
   const medal=p.grade>=0?mission.tiers[p.grade]:available?'—':'未解鎖'
   const total=i===0?2:chapter<0?1:routes[i].rifts.length
   const found=total?'◇ 裂隙 '+(total===1?Number(!!p.rift):p.rifts.toString(2).replace(/0/g,'').length)+'/'+total:''
   const extra=(chapter<0||!i?'　▣ 黑盒'+(p.box?' ✓':' —'):coast[region(i)])+(chapter<0?'':'　港印 '+countSeals(p)+'/3')
   return '<button data-zone="'+i+'" '+(!available?'disabled':'')+' class="'+(i===selected?'current':'')+'"><b>'+number(i)+'　'+n+'</b><em>'+medal+'</em><small>'+[0,1,2].map(k=>'V'+(k+1)+' '+(mission.tiers[p.verses?.[k]]||'—')).join('　')+'</small><small>'+found+'　'+extra+'</small></button>'
  }).join('')
 }
 async function choose(i,replay=false){
  if(!unlocked(i)&&i!==current())return
  const request=++choice
  if(i!==current()){
   selected=i;show()
   $('locations').setAttribute('aria-busy','true')
   await prepare(chapter<0?i:region(i))
   if(request!==choice)return
  }
  $('locations').removeAttribute('aria-busy')
  $('atlas').hidden=true
  if(replay||i!==current())restart(i,replay)
  resume()
 }
 function restart(i=current(),replay=true){
  if(chapter<0)load(i,replay)
  else loadChapter(i,replay)
 }
 $('practice').onclick=()=>{location.search=practice?'?campaign':'?practice='+(selected+1)}
 $('switchAtlas').onclick=()=>{location.search=chapter<0?'?campaign':'?coast'}
 $('prevPage').onclick=()=>keypress('PageUp')
 $('nextPage').onclick=()=>keypress('PageDown')
 $('locations').onclick=e=>{const b=e.target.closest('button');if(b)choose(+b.dataset.zone)}
 function keypress(code){
  if($('atlas').hidden){selected=current();show();return}
  if(code==='KeyF'&&chapter>=0){$('practice').click();return}
  if(code==='Escape'||code==='KeyG'){choice++;$('locations').removeAttribute('aria-busy');$('atlas').hidden=true}
  else if(code==='Enter'||code==='KeyR')choose(selected,code==='KeyR')
  else if(/^Digit[1-6]$/.test(code))choose(Math.floor(selected/6)*6+Number(code.at(-1))-1)
  else if(code.startsWith('Arrow')||code==='PageUp'||code==='PageDown'){
   const count=progress.length
   selected=(selected+({ArrowUp:-3,ArrowDown:3,ArrowLeft:-1,ArrowRight:1,PageUp:-6,PageDown:6}[code])+count)%count;show()
  }
 }
 const atExit=p=>mission.state.complete&&(route?V().copy(route.exit).distanceTo(p)<3:Math.hypot(p.x+46,p.y-13,p.z-32)<3)
 function canSkip(p){
  if(practice||!entry||mission.zone||mission.state.next)return false
  const {target,dx,dz}=entry
  return (p.x-target.x)*dx+(p.z-target.z)*dz>32&&Math.abs((p.x-target.x)*dz-(p.z-target.z)*dx)<8&&Math.abs(p.y-target.y)<3
 }
 function interact(){
  if(practice){
   if(mission.state.complete)loadChapter((chapter+1)%18)
   return true
  }
  const p=body.translation(),s=Math.sign(p.x)
  if(index===0||route){
   if(canSkip(p)){
    const q=entry.at(18)
    move(q.x,q.y+.9,q.z,entry.yaw,-.08)
    return true
   }
   if(ride||mission.zone||!atExit(p))return false
   rememberBreach()
   if(chapter===17){keypress('KeyG');return true}
   dir=1;ride=1;return true
  }
  if(!mission.zone&&Math.abs(Math.abs(p.x)-14)<2.4&&Math.abs(p.z-12)<2.5&&unlocked(index+s)){
   dir=s;prepare(index+dir);ride=1;return true
  }
  return false
 }
 function tick(dt,t){
  weather.tick(t,body.translation())
  if(!game.state.chapter){cache.visible=false;return}
  const p=body.translation()
  if(entry)seals.forEach((m,j)=>{
   if(!m.visible)return
   m.rotation.y=t*2
   if(m.position.distanceTo(p)>1.6)return
   const saved=campaign[chapter]
   saved.seals|=1<<j
   m.visible=false
   if(j===2)setHighway.gate.visible=false
   shop.earn(15);persist()
   game.say('港印 '+countSeals(saved)+'/3　+15'+(j===2?'　捷徑已開啟':''),3)
  })
  if(!route&&index&&!ride&&!mission.zone&&Math.abs(p.x)>12&&Math.abs(p.z-12)<3&&unlocked(index+Math.sign(p.x)))prepare(index+Math.sign(p.x))
  pin.rotation.y=t*2
  if(cache.visible&&cache.position.distanceTo(p)<1.6){
   progress[index].box=true;cache.visible=false;shop.earn(35);persist();game.say('黑盒　+35',3)
  }
  if(index===0||route){
   const {wave,pursuit}=mission.state
   setHighway.tick(dt,p,wave,game,pursuit)
   if(p.y< -1)respawn()
   if(ride){
    ride=Math.max(0,ride-dt/1.4)
    if(!route)move(-46,13+Math.sin(ride*Math.PI),32+(1-ride)*16,Math.PI)
    if(!ride){
     if(chapter<0)load(1,false,1)
     else loadChapter(chapter+1)
     return
    }
   }
   const hint=practice?'':canSkip(p)?'E / X　快速前往第一戰':!ride&&atExit(p)?'E / X　'+(chapter===17?'通關　G 戰術地圖':(route?'':'滑索')+' → '+(chapter<0?coast[1]:titles[chapter+1])):''
   if($('travel').textContent!==hint)$('travel').textContent=hint
   return
  }
  if(ride){
   ride=Math.max(0,ride-dt/1.4)
   move(dir*(14+(1-ride)*20),1+Math.sin(ride*Math.PI)*2.5,12,-dir*Math.PI/2)
   if(!ride){load(index+dir,false,dir);if(index)move(-dir*14,.9,12,-dir*Math.PI/2)}
  }else if(Math.abs(p.x)>=24&&unlocked(index+Math.sign(p.x)))load(index+Math.sign(p.x),false,Math.sign(p.x))
  const s=Math.sign(p.x)
  const hint=!mission.zone&&Math.abs(Math.abs(p.x)-14)<2.4&&Math.abs(p.z-12)<2.5&&unlocked(index+s)?'E / X　'+'滑索'+' → '+coast[index+s]:''
  if($('travel').textContent!==hint)$('travel').textContent=hint
 }
 function limit(p,v){
  if(index===0||route)return
  if(Math.abs(p.x+v.x)>21&&(!unlocked(index+Math.sign(p.x))||Math.abs(p.z-12)>2.4)&&p.x*v.x>0)v.x=0
  if((Math.abs(p.z+v.z)>21&&p.z*v.z>0)||(Math.abs(p.x)>21&&Math.abs(p.z+v.z-12)>2.4&&(p.z-12)*v.z>0))v.z=0
 }
 function leave(){
  for(const m of seals)m.visible=false
  ride=0;$('travel').textContent=''
  if(index===0||route){
   setHighway(false);weather.set(1);move(7,.9,17,.425,-.053)
  }
 }
 return {load,loadChapter,restart,saveScene,blast:setHighway.blast,prepare,record,reward,interact,tick,limit,leave,key:keypress,get opened(){return !$('atlas').hidden},get state(){return {index,chapter,route,campaign,loadMs,progress,ride}}}
}
