const game=require('./arcade.cjs')
const assert=require('node:assert/strict')

game(async page=>{
 for(let chapter=1;chapter<18;chapter++){
  const result=await page.evaluate(chapter=>{
   const {map,mission,game:g,body}=qa
   map.loadChapter(chapter)
   if(!map.interact())throw Error('missing quick entry '+(chapter+1))
   if(chapter===17&&map.state.route.bypass)throw Error('shortcut without breach')
   const {path,rifts}=map.state.route
   const step=()=>{
    qa.step(1/60)
    for(let n=0;g.bots.length&&n<100;n++)g.shock(g.bots[0].m.position,1)
   }
   const key=(code,on)=>window.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code}))
   let longest=0,jumps=0,mainFrames=0
   const walk=(q,jumpAfter=Infinity)=>{
    const p=body.translation(),distance=()=>Math.hypot(body.translation().x-q.x,body.translation().z-q.z)
    qa.move(p.x,p.y,p.z,Math.atan2(p.x-q.x,p.z-q.z))
    key('KeyW',true)
    const eye=qa.house.parts[0].p.clone(),dir=eye.clone().copy(q).sub(p)
    dir.y=0;dir.normalize()
    let frames=0,run=0
    const midpoint=distance()/2,limit=Math.ceil(distance()*12)+90
    while(distance()>.28&&frames<limit){
     eye.copy(body.translation());eye.y-=.2
     if(frames===jumpAfter){key('Space',true);key('Space',false)}
     if(midpoint>42&&Math.abs(distance()-midpoint)<4&&run>45&&qa.game.trace(eye,dir,2.65,true).col&&qa.state[4]){
      key('Space',true);key('Space',false);jumps++;run=0
     }
     step();frames++
     longest=Math.max(longest,++run)
    }
    key('KeyW',false)
    for(let i=0;i<8;i++)step()
    const end=body.translation()
    if(distance()>.6||Math.abs(end.y-q.y-.84)>.5)throw Error(JSON.stringify({chapter:chapter+1,p,q,end}))
    return frames
   }
   key('ShiftLeft',true)
   step()
   for(const [i,p] of path.entries()){
    if(!i)continue
    mainFrames+=walk(p)
    if(chapter===10&&i===6){
     walk({x:0,y:18.8,z:p.z})
     walk(path[1],50)
     if(!mission.interact()||Math.abs(body.translation().y-p.y-.9)>.1)throw Error('tower return lift')
    }
    if(chapter===13&&i===5){
     const below={x:-30,y:0,z:path[0].z},above={...path[0],x:-6}
     walk({x:-30,y:0,z:p.z});walk(below);walk(above);walk(path[0])
     walk(above);walk(below);walk({x:-30,y:0,z:p.z});walk(p)
     const origin=qa.house.parts[0].p.clone().set(0,1,path[0].z)
     const overhead=()=>g.trace(origin,origin.clone().set(0,1,0),6,true).col
     if(!overhead())throw Error('missing upper deck')
     for(const side of [-1,1]){
      qa.explode(origin.clone().set(0,2,path[0].z+side*7))
      for(let n=0;n<50;n++)step()
      if(!!overhead()!==(side<0))throw Error('bridge support '+side)
     }
     walk({x:0,y:0,z:path[0].z});walk(p)
    }
    if((chapter===6||chapter===7)&&i===3){
     const r=rifts[0],x=r.x+3,corner={x,y:p.y,z:p.z}
     const mid={x,y:chapter===6?16:0,z:(r.z+p.z)/2},entry={x,y:r.y,z:r.z}
     walk(corner);walk(mid);walk(entry);walk(r)
     walk(entry);walk(mid);walk(corner);walk(p)
    }
    if(chapter===4&&(i===1||i===6)){
     const origin=qa.house.parts[0].p.clone().set(0,2,path[1].z+7)
     const closed=!!g.trace(origin,origin.clone().set(0,0,1),3,true).col
     if(closed!==(i===1))throw Error('reservoir gate at wave '+i)
    }
    if(chapter===4&&i===6){
     const z=path[1].z+28
     const upper={x:p.x,y:4,z},stairs={x:0,y:4,z}
     walk(upper);walk(stairs);walk(path[1])
     walk(stairs);walk(upper);walk(p)
    }
    const portal=i===2?rifts[0]:i===5?rifts[1]:null
    if(portal){
     walk(portal)
     if(!mission.interact())throw Error('rift '+(chapter+1)+' / '+i)
     step();step()
     walk(p)
    }
   }
   key('ShiftLeft',false)
   return {seconds:mainFrames/60,longest:longest/60,jumps,complete:mission.state.complete,rifts:mission.state.rifts,expected:(1<<rifts.length)-1}
  },chapter)
  console.log(chapter+1,result)
  assert.ok(result.complete&&result.rifts===result.expected)
  assert.ok(result.longest<=12)
  if(chapter===2||chapter===12)assert.equal(result.jumps,chapter===2?2:3)
 }
},{mode:''})
