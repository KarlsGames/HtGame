import {coastWaves} from './routes'
import {arena} from './arena'
import {encounters} from './encounters'
import {V} from './fracture'
import {coast} from './world'
const $=id=>document.getElementById(id)
const stages=[
 {name:'庭院',x:1,z:10,y:0,r:11,team:[[0,3,2.5,10],[1,-4,3,9],[2,8,3,7],[0,-2,4,15]]},
 {name:'客廳',x:0,z:0,y:0,r:7,team:[[8,2,1.8,-2],[1,-1,2,3],[6,-.8,1.7,-2]]},
 {name:'屋頂',x:0,z:0,y:6,r:10,team:[[13,0,11,-3],[1,-5,9,1],[9,5,10,-2]]},
 {name:'斷層裂隙',x:-2,z:8,y:0,r:8,team:[[6,-4,2,9],[6,1,2,8],[2,-6,3,11]]}
]
const coastRifts=[V(22,4,-12),V(-16,0,-8)]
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
export function director({scene,house,game,body,style,reward,fx,move,record,finale,setHighway,saveScene}){
 const field=arena(scene),door=V(-2.35,0,4.55),lift=V(5,0,7),room=V(.4,0,1)
 let wall=[],sector=0,waiting=false,rifts=0,trial=-1
 const rendezvous=[V(7,0,15),V(-5,0,8),V(6,0,7)]
 let zone=null,next=0,rift=false,time=0,base=0,injury=0,stamp=0,complete=false,medal=''
 const results=[]
 let restoreStyle,route=null,retryStyle,retryGame,retryScene,shieldBroken=false
 let pursuit=0,approach
 const fights=encounters(game)
 game.onKill=()=>fights.reinforce(zone,time)
 const group=i=>route?Math.floor(i*3/route.waves.length):sector===0?Math.ceil(i/2):i
 function enter(i,done='',walking,savedRifts=0,chapterRoute=null,entry=null){
  approach=entry;fights.reset()
  route=chapterRoute
  pursuit=0
  restoreStyle=null
  sector=i;zone=null;next=done?(route?route.waves.length:i===0?5:3):0;waiting=walking&&!done;rifts=savedRifts||0;trial=-1
  if(entry?.practice)next=(route?.waves||coastWaves).length-1
  complete=!!done;rift=!!rifts;results.length=0;stamp=time=0;medal=done
  field.seal(null);field.rift(null,false);field.guide(waiting?rendezvous[0]:null);$('medal').hidden=true
  const walls=house.parts.filter(a=>a.type==='wall'&&a.p.y>.8&&a.p.y<2.2)
  const center=i===1?V(-2.35,1.5,4.38):walls.reduce((a,b)=>a.p.z>b.p.z?a:b).p
  door.set(center.x,0,center.z+.2)
  wall=walls.filter(a=>a.box.distanceToPoint(center)<.46)
  if(route){field.guide(done?route.exit:route.spawn);return}
  if(i===0){field.guide(done?V(-46,12,32):V(0,0,8));return}
  if(!done&&!walking)start(0)
 }
 function start(stage){
  waiting=false
  if(approach&&!stage&&!zone){fights.withdraw();style.reset()}
  if(route||sector===0){
   restoreStyle?.();restoreStyle=null
   const wave=(route?.waves||coastWaves)[stage]
   const early=route?.kind==='chase'&&pursuit<1
   zone={...wave,stage:group(stage),r:route?.kind==='boss'?14:9,...fights.plan(wave,route,stage,early,approach)}
   if(approach)zone.hint=setHighway.sites.start(wave)
  }else if(sector!==1&&stage!==3){
   const slots=[[-4,2.2,9],[3,3.4,8],[0,3,14]]
   const team=squads[sector][stage].map((id,j)=>[id,...(id===16?[4,2,5]:id===17?[2,1,7]:id>=13?[0,7,5]:slots[j])])
   zone={stage,x:0,z:5,r:16,y:0,name:coast[sector]+' · '+(stage+1),team}
  }else zone={...stages[stage],stage}
  if(!route&&zone.stage===3){zone.x=door.x;zone.z=door.z+3;zone.team=zone.team.map(([id,x,y,z])=>[id,x+door.x+2,y,z+door.z-4])}
  time=0;base=style.state.score;injury=game.state.injury
  retryStyle=style.save();retryGame=game.save();retryScene=saveScene?.()
  field.seal(zone);field.guide(null);field.rift(null,false)
  $('medal').hidden=true
  zone.team.forEach(([id,x,y,z],i)=>{
   const mount=id===16&&setHighway.mounts[stage]
   const bot=game.fleet.create(id,mount?mount.p.clone().add(V(-1.5,1,0)):V(x,y,z),i,mount||undefined,i===0?zone.leader:null)
   if(route||sector===0)bot.ground=zone.y
   if(approach){bot.paced=true;bot.cd=1.5+i*.65}
  })
  if(!route&&sector===0&&stage===3)game.trialDebris(zone)
  if(stage||route?.kind==='boss')fx.speak(({13:'queen',14:'fort',15:'eclipse'})[zone.team[0][0]]||'wave')
 }
 function award(){
  const {stage,name}=zone,combo=style.state.score-base,damage=game.state.injury-injury
  const fast=time<=(stage===2?75:35),strong=combo>=(stage===2?900:450)
  const grade=(damage===0?2:damage<35?1:0)+(fast?1:0)+(strong?2:combo>=200?1:0)
  if(approach?.practice){
   complete=true
   medal=tiers[grade]
   results.push({grade,combo,damage,time})
   fx.sound('medal')
   return
  }
  const settled=stage===3||next+1===route?.waves.length||group(next+1)!==stage
  const points=settled?reward(stage,stage===3?90:40+grade*5+Math.min(30,Math.floor(combo/100))):0
  if(stage===3){
   rift=true
   if(trial>=0){
    rifts|=1<<trial;trial=-1
    record({grade:-1,rift,rifts})
    game.say(name+' · '+tiers[grade]+'　殘骸 +'+points,3)
    return
   }
   record({grade:-1,rift,rifts:1})
  }else{
   const a=results[stage]
   if(a){
    a.sum+=grade;a.count++;a.grade=Math.floor(a.sum/a.count);a.combo+=combo;a.damage+=damage;a.time+=time
   }else results.push({grade,combo,damage,time,sum:grade,count:1})
   next++
   pursuit=0
  }
  complete=next===(route?route.waves.length:sector===0?5:3)
  const level=complete?Math.floor(results.reduce((n,a)=>n+a.grade,0)/results.length):grade
  medal=tiers[level]
  if(complete){
   record({grade:level,rift,results,rifts})
   if(!route&&sector>=3)finale(sector)
  }
  const el=$('medal')
  el.style.setProperty('--metal',metals[level])
  const title=route?String(route.chapter).padStart(2,'0')+'　'+route.name:'0'+(sector+1)+'　'+coast[sector]
  const total=route?route.rifts.length:sector===0?2:1
  const cleared=total===1?Number(rift):(rifts&1)+(rifts>>1&1)
  el.innerHTML='<strong>'+medal+'</strong><div><b>'+(complete?title+'　章節完成':name+'　解除封鎖')+
   '</b><p>'+name+' · '+tiers[grade]+'　'+Math.ceil(time)+' 秒　受傷 '+damage+'　連段 '+combo+'</p>'+(points?'殘骸 +'+points:'戰區獎勵已領取')+
   (complete?'<p>'+results.map((a,i)=>'V'+(i+1)+' '+tiers[a.grade]).join(' ／ ')+(total?'　裂隙 '+cleared+'/'+total:'')+'</p>P 戰報　G 戰術地圖　E 收起':'　補給站可用')+'</div>'
  el.hidden=!settled;stamp=complete&&sector!==0&&!route?Infinity:3.2
  fx.sound('medal')
 }
 function end(success){
  setHighway.sites?.stop()
  if(success)award()
  else {
   if(zone.entry){
    const {x,y,z}=zone.entry
    retryGame()
    move(x,y,z,Math.atan2(x-zone.x,z-zone.z))
   }
   game.say(time>=20?'試煉逾時 · 回到裂隙可重試':'招式條件未達成 · 可重試',3);trial=-1
  }
  if(route||sector===0){
   if(zone.stage===3)restoreStyle?.()
   else restoreStyle=style.save()
  }
  game.clearEnemies();game.clearTrialDebris()
  zone=null;field.seal(null)
  field.guide(route||sector===0?null:complete?null:sector!==1?rendezvous[next]:next===1?room:lift)
 }
 function opened(){return wall.length>0&&wall.some(a=>a.dead)}
 function near(p,r){
  const {x,y,z}=body.translation()
  return Math.hypot(p.x-x,p.y-y,p.z-z)<r
 }
 const returns=[
  {from:coastWaves[0],wave:4,to:coastWaves[3],name:'排水門返回橋底'},
  {from:coastWaves[1],wave:3,to:{x:22,y:4,z:-32},name:'檢修門返回維修棚西側'}
 ]
 const returnGate=()=>returns.find(g=>next>=g.wave&&near(g.from,2.5))
 function interact(){
  if(approach?.practice)return false
  if((route||sector===0)&&!zone&&game.state.chapter){
   const gate=!route&&returnGate()
   if(gate){
    const {x,y,z}=gate.to
    move(x,y+.9,z,Math.PI/2)
    return true
   }
   if(route?.chapter===11&&complete&&near(route.path[1],3)){
    const top=route.path[6]
    move(top.x,top.y+.9,top.z)
    return true
   }
   const portals=route?route.rifts:coastRifts
   const index=portals.findIndex((p,i)=>(route?next>=Math.min(route.waves.length,i?5:2):next>=i+3)&&!(rifts&(1<<i))&&near(p,3))
   if(index<0){
    if(complete)$('medal').hidden=true
    return false
   }
   restoreStyle??=style.save()
   style.reset()
   trial=index;shieldBroken=false;const p=portals[index],ids=route?[1,2,6]:index?[8]:[0,1]
   zone={name:'隱藏裂隙 '+(index+1),stage:3,x:p.x,y:p.y,z:p.z,r:7,entry:body.translation()}
   time=0;base=style.state.score;injury=game.state.injury;retryStyle=style.save();retryGame=game.save();retryScene=saveScene?.();field.seal(zone);field.guide(null);field.rift(null,false)
   ids.forEach((id,j)=>{const a=j*Math.PI*2/ids.length;game.fleet.create(id,V(p.x+Math.sin(a)*3,p.y+2.6,p.z+Math.cos(a)*3),j).ground=p.y})
   if(!route&&index===0)game.trialDebris(p)
   return true
  }
  if(complete&&!$('medal').hidden){$('medal').hidden=true;return true}
  if(!route&&sector===1&&zone?.stage===2&&body.translation().y<6&&near(lift,3)){
   move(0,9.75,3.8,0,.13);return true
  }
  if(!game.state.chapter||zone||complete)return false
  if(!rift&&opened()&&near(door,3)){start(3);return true}
  if(!route&&sector===1&&next===2&&near(lift,3)){move(0,9.75,3.8,0,.13);start(2);return true}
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
  if(approach?.practice&&!zone&&!complete&&dt>0)start(next)
  if(!zone&&approach&&!next)fights.patrol(approach,body.translation())
  if(zone){
   time+=dt
   if(zone.hint)setHighway.sites.tick(time,dt,body.translation(),game)
   fights.reinforce(zone,time)
   if(!route&&sector===1&&zone.stage===2)field.guide(body.translation().y<6?lift:null)
   for(const b of game.bots){
    if(!b.anchor)contain(b.m.position)
    if(!route&&sector===1&&zone.stage===2&&!b.fall)b.m.position.y=Math.max(9.6,b.m.position.y)
   }
   if(!game.bots.length)end(trial<0||route||trial===0&&style.state.debrisKills>=2||trial===1&&style.state.perfects>=2&&shieldBroken)
   else if(zone.stage===3&&time>=20)end(false)
  }else if(!route&&sector!==0&&!complete){
   if(!rift)field.rift(door,opened())
   if(sector!==1||waiting){if(near(rendezvous[next],2.5))start(next)}
   else if(next===1&&near(room,2.5))start(1)
   else if(next===2&&body.translation().y>7&&Math.hypot(body.translation().x,body.translation().z)<9)start(2)
  }
  const use=document.body.classList.contains('xbox')?'X':'E'
  let msg=complete?sector===5?'通關　G 戰術地圖':'→ 前往下一區　G':sector!==1||waiting?'進入黃標　V'+(next+1):next===1?'打穿正門，進入客廳':'前院黃標按 '+use+' 登頂'
  if(zone){
   const rule=route||trial<0?'限時清場':trial===0?'重力槍投擲擊落 '+style.state.debrisKills+'/2':style.state.perfects<2?'極限閃避 '+style.state.perfects+'/2':shieldBroken?'擊落鋼盾':'趁藍盾亮起時冰封'
   msg=zone.stage===3?rule+'　'+Math.ceil(20-time)+' 秒':zone.name+'　'+(zone.hint||'消滅敵機')+(zone.reserve?.length?'　增援 '+zone.reserve.length:'')
  }
  else if(approach?.practice)msg=complete?medal+'　'+Math.ceil(time)+' 秒　受傷 '+results[0].damage+'　'+use+' 下一場　'+(use==='X'?'LB + View':'R 重試'):'末戰練習'
  else if(route)msg=routeGuide(use,dt)
  else if(sector===0)msg=coastGuide(use)
  else if(!rift&&opened()&&near(door,3)&&!complete)msg=use+'　挑戰斷層裂隙'
  if(!route&&sector===1&&zone?.stage===2&&body.translation().y<6)msg='前院黃標按 '+use+' 返回屋頂'
  const panel=$('mission')
  panel.style.borderColor=zone?zone.stage===3?'#9b5cff':'#ff5a4e':'#3ddc97'
  const text=approach?.practice?msg:'◆'.repeat(next)+'◇'.repeat((route?route.waves.length:sector===0?5:3)-next)+'　'+msg
  if(panel.textContent!==text)panel.textContent=text
 }
 function routeGuide(use,dt){
  const portal=route.rifts.find((q,i)=>next>=(i?5:2)&&!(rifts&(1<<i))&&near(q,30))
  field.rift(portal||null,!!portal)
  const p=body.translation()
  if(route.bypass&&next===1&&near(route.spawn,7))route.waves.splice(1,2,...route.bypass)
  const target=complete?route.exit:route.waves[next]
  field.guide(target)
  if(!next&&approach?.district&&(p.x-target.x)*approach.dx+(p.z-target.z)*approach.dz>=approach.district.path[0][0]-3&&Math.abs((p.x-target.x)*approach.dz-(p.z-target.z)*approach.dx)<9)
   return approach.district.name+'　◇ 港印 '+(approach.district.path[1][1]<0?'←':'→')
  const chasing=!complete&&route.kind==='chase'
  if(chasing){
   const a=next?route.path[next]:route.convoy
   if(!next&&!pursuit&&Math.hypot(target.x-p.x,target.z-p.z)>100)return '離開探索區後追擊藍車'
   pursuit=Math.min(1,pursuit+dt*5.8/(Math.hypot(target.x-a.x,target.z-a.z)-8))
  }
  if(!complete&&Math.hypot(p.x-target.x,p.z-target.z)<7&&Math.abs(p.y-target.y)<4)start(next)
  if(chasing)return pursuit<1?'搶先抵達黃標，攔截藍車增援':'藍車已抵達，前往黃標迎擊增援'
  if(route.bypass&&next===1)return '沿黃標繞外牆，或走綠框正門穿過缺口'
  if(portal&&near(portal,3))return use+'　挑戰隱藏裂隙'
  if(route.chapter===11&&complete){
   if(near(route.path[1],3))return use+'　搭升降機返回塔頂'
   if(near(route.path[1],18)){
    field.guide(route.path[1])
    return '前往青色升降台返回塔頂'
   }
   if(near(route.path[6],26))return '前往出口，或從青色標線跳回下層'
  }
  if(route.chapter===14&&next===5)return '前往黃標，或炸斷橋下兩根紅柱'
  return complete?'前往出口':'前往黃標　'+target.name
 }
 function coastGuide(use){
  const p=body.translation(),wave=coastWaves[next]
  const portal=coastRifts.find((q,i)=>next>=i+3&&!(rifts&(1<<i))&&near(q,30))
  field.rift(portal,true)
  const turn=next===4&&p.x>-42&&p.z< -20
  field.guide(complete?V(-46,12,32):turn?V(-46,0,-32):wave)
  if(wave&&Math.hypot(p.x-wave.x,p.z-wave.z)<7&&Math.abs(p.y-wave.y)<4)start(next)
  if(portal&&near(portal,3))return use+'　挑戰隱藏裂隙'
  const gate=returnGate()
  if(gate)return use+'　'+gate.name
  if(complete)return '前往吊臂出口　未完成裂隙 '+(2-(rifts&1)-(rifts>>1&1))+'/2'
  if(turn)return '先向西到轉角，再沿坡向南'
  return '前往黃標　'+wave.name
 }
 game.onDeath=()=>{
  if(!zone){fights.withdraw();return}
  const previous=zone,oldTrial=trial
  game.clearTrialDebris();retryScene?.();retryGame?.();retryStyle?.();game.clearEnemies()
  if(oldTrial>=0){
   trial=oldTrial;shieldBroken=false;if(!route&&trial===0)game.trialDebris(previous);time=0;base=style.state.score;injury=game.state.injury
   const ids=route?[1,2,6]:oldTrial?[8]:[0,1]
   ids.forEach((id,j)=>{const a=j*Math.PI*2/ids.length;game.fleet.create(id,V(previous.x+Math.sin(a)*3,previous.y+2.6,previous.z+Math.cos(a)*3),j).ground=previous.y})
  }else start(next)
 }
 game.onShieldBreak=()=>{if(trial===1&&style.state.perfects>=2)shieldBroken=true}
 function leave(){
  zone=null;game.clearTrialDebris();field.seal(null);field.guide(null);field.rift(null,false)
  $('mission').textContent='';$('medal').hidden=true
 }
 return {tick,contain,interact,leave,enter,tiers,get zone(){return zone},
  get target(){return field.target},
  get checkpoint(){
   if(!route&&sector!==0)return null
   if(approach&&!zone&&!next){
    const {x,y,z}=approach.start
    return [x,y,z,approach.yaw]
   }
   const p=zone||(route?route.waves[next-1]||route.spawn:coastWaves[next-1])
   return p?[p.x,p.y,p.z]:[0,0,32]
  },
  get state(){return {sector,next,pursuit,wave:route||sector===0?next:undefined,rifts,rift,complete,results,medal,open:opened(),time}}}
}
