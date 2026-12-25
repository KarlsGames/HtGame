import * as T from 'three'
import {V,villaSeed} from './fracture'
import {villa} from './villa'
import {landmark,proxy} from './landmarks'
export const coast=['海岸公路','濱海別墅','港口貨櫃場','懸崖燈塔','峭壁高架橋','山頂堡壘']
const $=id=>document.getElementById(id)
const key='faultline-coast-v1'
export function sectors({scene,house,weather,game,body,shop,move,mission,reset,resume}){
 const saves=[],progress=coast.map(()=>({grade:-1})),far=coast.map((_,i)=>{
  const group=new T.Group();group.add(proxy(i));return group
 })
 let index=-1,selected=0,ride=0,dir=0,loadMs=0
 try{
  const stored=JSON.parse(localStorage.getItem(key))
  progress.forEach((a,i)=>{
   const b=stored?.[i]
   if(Number.isInteger(b?.grade)&&b.grade>=-1&&b.grade<=5)Object.assign(a,{grade:b.grade,rift:!!b.rift,box:!!b.box,verses:Array.isArray(b.verses)?b.verses.slice(0,3).filter(n=>Number.isInteger(n)&&n>=0&&n<6):[]})
  })
 }catch{}
 const persist=()=>{try{localStorage.setItem(key,JSON.stringify(progress))}catch{}}
 const unlocked=i=>i>=0&&i<6&&(i===0||progress[i-1].grade>=0||progress[i].grade>=0)
 const materials=new T.MeshLambertMaterial(),cube=new T.BoxGeometry(),rock=new T.IcosahedronGeometry(1,0)
 const matrix=new T.Matrix4(),color=new T.Color()
 const cache=new T.Mesh(new T.BoxGeometry(.66,.48,.55),new T.MeshStandardMaterial({color:0xffb21c,emissive:0x663311}))
 const pin=new T.Mesh(new T.OctahedronGeometry(.22),new T.MeshBasicMaterial({color:0xffea91}))
 pin.position.y=.74;cache.add(pin);scene.add(cache)
 const lines=[-1,1].map(side=>{
  const group=new T.Group(),mat=new T.MeshStandardMaterial({color:0xffb31f})
  function beam(x,y,w,h){const m=new T.Mesh(new T.BoxGeometry(w,h,.16),mat);m.position.set(side*x,y,12);group.add(m)}
  beam(14,2, .22,4);beam(24,4,20,.08);beam(14,3.65,.75,.25)
  scene.add(group);return group
 })
 for(const m of far)scene.add(m)
 function save(){
  const mask=new Uint8Array(Math.ceil(house.parts.length/8)),previous=saves[index]?.mask
  house.parts.forEach((a,i)=>{if(a.dead)mask[i>>3]|=1<<(i&7)})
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
 let choice=0
 function load(i,replay=false,edge=0){
  choice++
  const start=performance.now()
  if(index>=0)save()
  if(replay)saves[i]=null
  const data=saves[i]
  index=i;ride=0;reset(!edge&&!data)
  game.resetSector(i,data?.barrels)
  house.load(()=>build(i,house),data?.mask,villaSeed,i)
  debris.count=data?.rubble.length||0
  data?.rubble.forEach(([x,z],j)=>debris.setMatrixAt(j,matrix.makeScale(.35+j%4*.09,.15+j%5*.06,.5).setPosition(x,.06,z)))
  debris.instanceMatrix.needsUpdate=true
  weather.set(i)
  far.forEach((m,j)=>{m.position.x=48*(j-i);m.visible=j!==i&&Math.abs(j-i)<=3})
  lines[0].visible=i>0;lines[1].visible=i<5
  cache.position.set(i%2?-10:10,.28,-8)
  cache.visible=!progress[i].box
  mission.enter(i,data?.medal,edge!==0)
  if(edge)move(-edge*23.8,.88,12,-edge*Math.PI/2)
  else move(7,.87,17,.425,-.053)
  $('sector').textContent='0'+(i+1)+'　'+coast[i]
  game.hud()
  mission.tick(0)
  loadMs=performance.now()-start
 }
 function record(result){
  const p=progress[index]
  if(result.grade>=p.grade){p.grade=result.grade;p.verses=result.results.map(a=>a.grade)}
  p.rift||=result.rift;persist()
  if(index<5)prepare(index+1)
 }
 function show(){
  const el=$('atlas');el.hidden=false
  $('trail').innerHTML=coast.map((_,i)=>{
   const x=56+154*i,y=[62,43,58,23,39,15][i]
   return '<g transform="translate('+x+' '+y+')" fill="'+(selected===i?'#ffcc55':unlocked(i)?'#78e5d1':'#708596')+'"><circle r="13"/><text y="4" text-anchor="middle" font-size="12" fill="#0a1b30">0'+(i+1)+'</text></g>'
  }).join('')
  $('locations').innerHTML=coast.map((n,i)=>{
   const p=progress[i],available=unlocked(i)||i===index
   const medal=p.grade>=0?mission.tiers[p.grade]:available?'—':'未解鎖'
   return '<button data-zone="'+i+'" '+(!available?'disabled':'')+' class="'+(i===selected?'current':'')+'"><b>0'+(i+1)+'　'+n+'</b><em>'+medal+'</em><small>'+[0,1,2].map(k=>'V'+(k+1)+' '+(mission.tiers[p.verses?.[k]]||'—')).join('　')+'</small><small>◇ '+'裂隙'+(p.rift?' ✓':' —')+'　▣ '+'黑盒'+(p.box?' ✓':' —')+'</small></button>'
  }).join('')
 }
 async function choose(i,replay=false){
  if(!unlocked(i)&&i!==index)return
  const request=++choice
  if(i!==index){
   selected=i;show()
   $('locations').setAttribute('aria-busy','true')
   await prepare(i)
   if(request!==choice)return
  }
  $('locations').removeAttribute('aria-busy')
  $('atlas').hidden=true
  if(replay||i!==index)load(i,replay)
  resume()
 }
 $('locations').onclick=e=>{const b=e.target.closest('button');if(b)choose(+b.dataset.zone)}
 function keypress(code){
  if($('atlas').hidden){selected=index;show();return}
  if(code==='Escape'||code==='KeyG'){choice++;$('locations').removeAttribute('aria-busy');$('atlas').hidden=true}
  else if(code==='Enter'||code==='KeyR')choose(selected,code==='KeyR')
  else if(/^Digit[1-6]$/.test(code))choose(+code.at(-1)-1)
  else if(code.startsWith('Arrow')){selected=(selected+({ArrowUp:-3,ArrowDown:3,ArrowLeft:-1,ArrowRight:1}[code])+6)%6;show()}
 }
 function interact(){
  const p=body.translation(),s=Math.sign(p.x)
  if(!mission.zone&&Math.abs(Math.abs(p.x)-14)<2.4&&Math.abs(p.z-12)<2.5&&unlocked(index+s)){
   dir=s;prepare(index+dir);ride=1;return true
  }
  return false
 }
 function tick(dt,t){
  weather.tick(t)
  if(!game.state.chapter){cache.visible=false;return}
  const p=body.translation()
  if(!ride&&!mission.zone&&Math.abs(p.x)>12&&Math.abs(p.z-12)<3&&unlocked(index+Math.sign(p.x)))prepare(index+Math.sign(p.x))
  pin.rotation.y=t*2
  if(cache.visible&&cache.position.distanceTo(p)<1.6){
   progress[index].box=true;cache.visible=false;shop.earn(35);persist();game.say('黑盒　+35',3)
  }
  if(ride){
   ride=Math.max(0,ride-dt/1.4)
   move(dir*(14+(1-ride)*20),1+Math.sin(ride*Math.PI)*2.5,12,-dir*Math.PI/2)
   if(!ride){load(index+dir,false,dir);move(-dir*14,.9,12,-dir*Math.PI/2)}
  }else if(Math.abs(p.x)>=24&&unlocked(index+Math.sign(p.x)))load(index+Math.sign(p.x),false,Math.sign(p.x))
  const s=Math.sign(p.x)
  const hint=!mission.zone&&Math.abs(Math.abs(p.x)-14)<2.4&&Math.abs(p.z-12)<2.5&&unlocked(index+s)?'E / X　'+'滑索'+' → '+coast[index+s]:''
  if($('travel').textContent!==hint)$('travel').textContent=hint
 }
 function limit(p,v){
  if(Math.abs(p.x+v.x)>21&&(!unlocked(index+Math.sign(p.x))||Math.abs(p.z-12)>2.4)&&p.x*v.x>0)v.x=0
  if((Math.abs(p.z+v.z)>21&&p.z*v.z>0)||(Math.abs(p.x)>21&&Math.abs(p.z+v.z-12)>2.4&&(p.z-12)*v.z>0))v.z=0
 }
 return {load,prepare,record,interact,tick,limit,key:keypress,get opened(){return !$('atlas').hidden},get state(){return {index,loadMs,progress,ride}}}
}
