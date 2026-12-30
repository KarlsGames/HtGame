const game=require('./arcade.cjs')
const assert=require('node:assert/strict')

game(async page=>{
 // One-unit grid. Count distinct reachable floors and check headroom across the capsule width.
 const grid=await page.evaluate(()=>{
  for(let i=0;i<3;i++)qa.step(1/60)
  const origin=qa.house.parts[0].p.clone(),down=origin.clone().set(0,-1,0),up=down.clone().negate()
  const queue=[[0,0,282]],seen=new Set(['0,0,282'])
  const directions=[[1,0],[-1,0],[0,1],[0,-1]]
  for(const [x,y,z] of queue){
   for(const [dx,dz] of directions){
    const hit=qa.game.trace(origin.set(x+dx,y+.82,z+dz),down,1.64,true)
    if(!hit.n||hit.n.y<.68)continue
    const h=hit.p.y
    const key=[x+dx,Math.round(h*10),z+dz].join(',')
    if(seen.has(key))continue
    if(h-y>.32&&hit.n.y>.999){
     const mid=qa.game.trace(origin.set(x+dx*.5,y+.82,z+dz*.5),down,1.64,true)
     if(!mid.n||mid.n.y>.999||mid.n.y<.68)continue
    }
    if(qa.game.trace(origin.set(x+dx,h+.03,z+dz),up,1.62,true).col)continue
    if(directions.some(([u,v])=>qa.game.trace(origin.set(x+dx+u*.28,h+.29,z+dz+v*.28),up,1.06,true).col))continue
    queue.push([x+dx,h,z+dz]);seen.add(key)
   }
  }
  return {area:seen.size,high:seen.has('-46,120,8'),turn:seen.has('-46,0,-32'),shed:seen.has('46,80,-32')}
 })
 console.log(grid)
 assert.ok(grid.area>=4800&&grid.high&&grid.turn&&grid.shed)
 const result=await page.evaluate(()=>{
  const {map,mission,house,body,game:g}=qa
  const step=()=>qa.step(1/60)
  const wall=x=>house.parts.find(a=>a.type==='wall'&&Math.abs(a.p.x-x)<1&&!a.dead)
  const earlier=wall(-16)
  house.strike([[earlier.p,earlier.col]],2)
  qa.move(0,.9,8);step()
  const post=earlier.p.clone().set(51,10,-36)
  const blocked=()=>!!g.trace(post.clone().add(post.clone().set(0,0,3)),post.clone().set(0,0,-1),4,true).col
  if(!blocked())throw Error('missing post')
  qa.explode(post)
  for(let i=0;i<30;i++)step()
  if(blocked())throw Error('post did not break')
  const current=wall(6)
  house.strike([[current.p,current.col]],2)
  if(!current.dead||!earlier.dead)throw Error('destruction setup')
  const p=current.p.clone().copy(body.translation())
  for(let i=0;i<3;i++)g.shock(p,.1)
  step();step()
  if(!blocked())throw Error('post did not reset')
  const retry={wave:mission.state.wave,health:g.state.health,injury:g.state.injury,
   enemies:g.bots.length,retained:earlier.dead,restored:!current.dead}
  map.restart()
  let frames=0,drop=false,longest=0
  const move=(code,axis,to,sign)=>{
   const key=(type,code)=>window.dispatchEvent(new KeyboardEvent(type,{code}))
   key('keydown',code)
   let run=0
   while((to-body.translation()[axis])*sign>.16&&frames<4500){
    step();frames++
    if(mission.zone||body.translation().z>32)run=0
    else longest=Math.max(longest,++run)
    for(let j=0;j<100&&g.bots.length;j++)g.shock(g.bots[0].m.position,1)
    const q=body.translation()
    if(q.z< -30&&q.x> -4&&q.x<4&&q.y<3)drop=true
   }
   key('keyup',code)
  }
  window.dispatchEvent(new KeyboardEvent('keydown',{code:'ShiftLeft'}))
  move('KeyW','z',8,-1);move('KeyD','x',46,1);move('KeyW','z',-32,-1)
  move('KeyA','x',-46,-1);move('KeyS','z',32,1)
  window.dispatchEvent(new KeyboardEvent('keyup',{code:'ShiftLeft'}))
  return {retry,seconds:frames/60,longest:longest/60,drop,exit:map.interact(),p:body.translation()}
 })
 console.log(result)
 assert.deepEqual(result.retry,{wave:0,health:100,injury:0,enemies:4,retained:true,restored:true})
 assert.ok(result.drop&&result.exit)
 assert.ok(result.longest<=12)
 assert.ok(Math.abs(result.seconds-68)<=6.8)
 const firstZone=()=>page.evaluate(()=>{
  const {map,game:g,shop}=qa
  map.loadChapter(1)
  for(const p of map.state.route.waves.slice(0,2)){
   qa.move(p.x,p.y+.9,p.z);qa.step(1/60)
   for(let n=0;g.bots.length&&n<100;n++)g.shock(g.bots[0].m.position,1)
   qa.step(1/60)
  }
  return {balance:shop.balance,wave:qa.mission.state.wave,paid:map.state.campaign[1].paid}
 })
 const before=await page.evaluate(()=>qa.shop.balance)
 const paid=await firstZone()
 assert.ok(paid.balance>before&&paid.wave===2&&paid.paid===1)
 await page.reload()
 await page.waitForFunction(()=>window.qa)
 assert.deepEqual(await firstZone(),paid)
},{mode:''})
