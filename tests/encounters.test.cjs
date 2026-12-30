const game=require('./arcade.cjs')
const assert=require('node:assert/strict')

game(async page=>{
 const result=await page.evaluate(()=>{
  const {map,mission,game:g}=qa
  const step=()=>qa.step(1/60)
  const visit=(x,z)=>{qa.move(x,.9,z);step()}
  map.loadChapter(0)
  visit(0,228)
  if(g.bots.length!==2||mission.zone)throw Error('missing free patrol')
  visit(-14,236);visit(0,228)
  if(g.bots.length)throw Error('patrol respawned')
  visit(0,8)
  let peak=0,firstBackup=0,previous=[],last=-100,starts=0
  for(let frame=1;frame<=360;frame++){
   step()
   const locks=g.bots.filter(b=>b.lock)
   for(const b of locks)if(!previous.includes(b)){
    if(frame-last<30)throw Error('overlapping lock starts')
    last=frame;starts++
   }
   previous=locks
   peak=Math.max(peak,locks.length)
   if(g.bots.length>5||g.bots.some(b=>!b.paced))throw Error('unbounded squad')
   if(!firstBackup&&g.bots.length===5)firstBackup=frame
  }
  map.restart()
  visit(0,8)
  for(let i=0;g.bots.length>2&&i<10;i++){
   g.shock(g.bots[0].m.position,1)
   if(!mission.zone.reserve.length)break
  }
  const immediate=g.bots.length===3&&!mission.zone.reserve.length
  map.loadChapter(5)
  const p=map.state.route.waves[0]
  visit(p.x,p.z)
  const boss=g.bots.find(b=>b.id===13)
  boss.summon=0
  step()
  return {peak,starts,firstBackup,immediate,summon:g.bots.length,paced:g.bots.every(b=>b.paced)}
 })
 console.log(result)
 assert.ok(result.starts>=3&&result.peak<=2)
 assert.ok(result.firstBackup===300||result.firstBackup===301)
 assert.ok(result.immediate&&result.paced&&result.summon===5)
},{mode:''})