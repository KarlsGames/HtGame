import {arena} from './arena'
import {V} from './fracture'
import {coast} from './world'
const $=id=>document.getElementById(id)
const stages=[
 {name:'庭院',x:1,z:10,y:0,r:11,team:[[0,3,2.5,10],[1,-4,3,9],[2,8,3,7],[0,-2,4,15]]},
 {name:'客廳',x:0,z:0,y:0,r:7,team:[[8,2,1.8,-2],[1,-1,2,3],[6,-.8,1.7,-2]]},
 {name:'屋頂',x:0,z:0,y:6,r:10,team:[[13,0,11,-3],[1,-5,9,1],[9,5,10,-2]]},
 {name:'斷層裂隙',x:-2,z:8,y:0,r:8,team:[[6,-4,2,9],[6,1,2,8],[2,-6,3,11]]}
]
const tiers=['礫岩','青銅','精鋼','黃金','白金','純白金']
const metals=['#999792','#e29760','#c2d0da','#ffcb46','#93eae8','#fff']
const squads=[
 [[0,1,0],[16,2,1],[17,3]],
 null,
 [[1,2,6],[16,17,4],[10,8,9]],
 [[3,4,16],[10,5,6],[13,1,9]],
 [[17,3,2],[12,16,6],[14,7,8]],
 [[16,17,7],[11,9,12],[15,6,7]]
]
export function director({scene,house,game,body,style,shop,fx,move,record,finale}){
 const field=arena(scene),door=V(-2.35,0,4.55),lift=V(5,0,7),room=V(.4,0,1)
 let wall=[],sector=0,waiting=false
 const rendezvous=[V(7,0,15),V(-5,0,8),V(6,0,7)]
 let zone=null,next=0,rift=false,time=0,base=0,injury=0,stamp=0,complete=false,medal=''
 const results=[]
 function enter(i,done='',walking){
  sector=i;zone=null;next=done?3:0;waiting=walking&&!done
  complete=!!done;rift=false;results.length=0;stamp=time=0;medal=done
  field.seal(null);field.rift(null,false);field.guide(waiting?rendezvous[0]:null);$('medal').hidden=true
  const walls=house.parts.filter(a=>a.type==='wall'&&a.p.y>.8&&a.p.y<2.2)
  const center=i===1?V(-2.35,1.5,4.38):walls.reduce((a,b)=>a.p.z>b.p.z?a:b).p
  door.set(center.x,0,center.z+.2)
  wall=walls.filter(a=>a.box.distanceToPoint(center)<.46)
  if(!done&&!walking)start(0)
 }
 function start(stage){
  waiting=false
  zone={...stages[stage],stage}
  if(sector!==1&&stage!==3){
   const slots=[[-4,2.2,9],[3,3.4,8],[0,3,14]]
   const team=squads[sector][stage].map((id,j)=>[id,...(id===16?[4,2,5]:id===17?[2,1,7]:id>=13?[0,7,5]:slots[j])])
   zone={stage,x:0,z:5,r:16,y:0,name:coast[sector]+' · '+(stage+1),team}
  }
  if(stage===3){zone.x=door.x;zone.z=door.z+3;zone.team=zone.team.map(([id,x,y,z])=>[id,x+door.x+2,y,z+door.z-4])}
  time=0;base=style.state.score;injury=game.state.injury
  field.seal(zone);field.guide(null);field.rift(null,false)
  $('medal').hidden=true
  zone.team.forEach(([id,x,y,z],i)=>game.fleet.create(id,V(x,y,z),i))
  if(stage)fx.speak(({13:'queen',14:'fort',15:'eclipse'})[zone.team[0][0]]||'wave')
 }
 function award(){
  const {stage,name}=zone,combo=style.state.score-base,damage=game.state.injury-injury
  const fast=time<=(stage===2?75:35),strong=combo>=(stage===2?900:450)
  const grade=(damage===0?2:damage<35?1:0)+(fast?1:0)+(strong?2:combo>=200?1:0)
  const points=stage===3?90:40+grade*5+Math.min(30,Math.floor(combo/100))
  shop.earn(points)
  if(stage===3)rift=true
  else {results.push({grade,combo,damage,time});next++}
  complete=next===3
  const level=complete?Math.floor(results.reduce((n,a)=>n+a.grade,0)/3):grade
  medal=tiers[level]
  if(complete){
   record({grade:level,rift,results})
   if(sector>=3)finale(sector)
  }
  const el=$('medal')
  el.style.setProperty('--metal',metals[level])
  el.innerHTML='<strong>'+medal+'</strong><div><b>'+(complete?'0'+(sector+1)+'　'+coast[sector]+'　章節完成':name+'　解除封鎖')+
   '</b><p>'+name+' · '+tiers[grade]+'　'+Math.ceil(time)+' 秒　受傷 '+damage+'　連段 '+combo+'</p>殘骸 +'+points+
   (complete?'<p>'+results.map((a,i)=>'V'+(i+1)+' '+tiers[a.grade]).join(' ／ ')+'　裂隙'+(rift?'完成':'未完成')+'</p>P 戰報　G 戰術地圖　E 收起':'　補給站可用')+'</div>'
  el.hidden=false;stamp=complete?Infinity:3.2
  fx.sound('medal')
 }
 function end(success){
  if(success)award()
  else game.say('試煉逾時 · 回到裂隙可重試',3)
  game.clearEnemies()
  zone=null;field.seal(null)
  field.guide(complete?null:sector!==1?rendezvous[next]:next===1?room:lift)
 }
 function opened(){return wall.length>0&&wall.some(a=>a.dead)}
 function near(p,r){return p.distanceTo(body.translation())<r}
 function interact(){
  if(complete&&!$('medal').hidden){$('medal').hidden=true;return true}
  if(sector===1&&zone?.stage===2&&body.translation().y<6&&near(lift,3)){
   move(0,9.75,3.8,0,.13);return true
  }
  if(!game.state.chapter||zone||complete)return false
  if(!rift&&opened()&&near(door,3)){start(3);return true}
  if(sector===1&&next===2&&near(lift,3)){move(0,9.75,3.8,0,.13);start(2);return true}
  return false
 }
 function contain(p){
  if(!zone)return
  const {x,z,r}=zone,dx=p.x-x,dz=p.z-z,d=Math.hypot(dx,dz)
  if(d>r-.35){p.x=x+dx*(r-.35)/d;p.z=z+dz*(r-.35)/d}
 }
 function tick(dt){
  field.tick(dt)
  if(!game.state.chapter)return
  if(stamp>0&&(stamp-=dt)<=0)$('medal').hidden=true
  if(zone){
   time+=dt
   if(sector===1&&zone.stage===2)field.guide(body.translation().y<6?lift:null)
   for(const b of game.bots){
    if(!b.anchor)contain(b.m.position)
    if(sector===1&&zone.stage===2&&!b.fall)b.m.position.y=Math.max(9.6,b.m.position.y)
   }
   if(!game.bots.length)end(true)
   else if(zone.stage===3&&time>=20)end(false)
  }else if(!complete){
   if(!rift)field.rift(door,opened())
   if(sector!==1||waiting){if(near(rendezvous[next],2.5))start(next)}
   else if(next===1&&near(room,2.5))start(1)
   else if(next===2&&body.translation().y>7&&Math.hypot(body.translation().x,body.translation().z)<9)start(2)
  }
  const use=document.body.classList.contains('xbox')?'X':'E'
  let msg=complete?sector===5?'通關　G 戰術地圖':'→ 前往下一區　G':sector!==1||waiting?'進入黃標　V'+(next+1):next===1?'打穿正門，進入客廳':'前院黃標按 '+use+' 登頂'
  if(zone)msg=zone.stage===3?'限時清場　'+Math.ceil(20-time)+' 秒':zone.name+'　消滅敵機'
  else if(!rift&&opened()&&near(door,3)&&!complete)msg=use+'　挑戰斷層裂隙'
  if(sector===1&&zone?.stage===2&&body.translation().y<6)msg='前院黃標按 '+use+' 返回屋頂'
  const panel=$('mission')
  panel.style.borderColor=zone?zone.stage===3?'#9b5cff':'#ff5a4e':'#3ddc97'
  const text='◆'.repeat(next)+'◇'.repeat(3-next)+'　'+msg
  if(panel.textContent!==text)panel.textContent=text
 }
 function leave(){
  zone=null;field.seal(null);field.guide(null);field.rift(null,false)
  $('mission').textContent='';$('medal').hidden=true
 }
 return {tick,contain,interact,leave,enter,tiers,get zone(){return zone},get state(){return {sector,next,rift,complete,results,medal,open:opened(),time}}}
}
