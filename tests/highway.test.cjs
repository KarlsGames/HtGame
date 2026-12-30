const game=require('./arcade.cjs')
const assert=require('node:assert/strict')
game(async page=>{
 // One evaluate keeps the animation loop from stepping between checks.
 const result=await page.evaluate(()=>{
  const {game:g,mission:m,map}=qa
  const check=(ok,label)=>{
   if(!ok)throw Error(label+' '+JSON.stringify({wave:m.state.wave,rifts:m.state.rifts,zone:m.zone?.name,bots:g.bots.length,p:qa.state[0]}))
  }
  const run=n=>{for(let i=0;i<n;i++)qa.step(1/60)}
  const go=([x,y,z])=>qa.move(x,y+.9,z)
  const clear=label=>{
   for(let i=0;g.bots.length&&i<100;i++)g.shock(g.bots[0].m.position,1)
   run(1)
   check(!g.bots.length&&!m.zone,label+' not cleared')
  }
  const wave=(i,p)=>{
   go(p);run(1)
   check(m.zone&&g.bots.length,'wave '+(i+1)+' did not start')
   // A missing floor drops the player almost one unit in 20 steps.
   run(20)
   check(Math.abs(qa.state[0].y-p[1]-.9)<.5,'wave '+(i+1)+' floor')
   if(i===1||i===2){
    const turret=g.bots.find(b=>b.id===16)
    check(turret?.anchor&&!turret.anchor.dead&&Math.abs(turret.anchor.p.z-p[2])<6,'local turret')
    qa.explode(turret.anchor.p.clone(),.7)
    run(2)
    check(!g.bots.includes(turret),'turret survived mast')
   }
   if(i===3)check(qa.house.dynamic.filter(a=>a.p.distanceTo(g.bots[0].m.position)<12).length>=4,'bridge debris')
   clear('wave '+(i+1))
   check(m.state.wave===i+1,'wave '+(i+1)+' count')
  }
  const rift=(p,label)=>{
   go(p)
   check(m.interact()&&m.zone&&g.bots.length,label+' did not start')
  }
  const locked=(p,label)=>{go(p);check(!m.interact()&&!m.zone,label+' opened early')}
  const first=[22,4,-12],second=[-16,0,-8]
  const gate=()=>!!g.trace(qa.house.parts[0].p.clone().set(-16,2,0),qa.house.parts[0].p.clone().set(0,0,1),3,true).col

  const {x,z}=qa.state[0]
  check(Math.hypot(x,z-32)<1,'spawn')
  check(m.state.wave===0&&m.state.rifts===0&&!m.zone,'initial state')
  go([0,0,16]);run(1)
  check(!m.zone,'wave 1 started outside radius 7')

  wave(0,[0,0,8])
  check(gate(),'drain open too early')
  go([16,-3,25]);run(2)
  check(Math.hypot(qa.state[0].x,qa.state[0].z-8)<1,'fall recovery')
  wave(1,[46,4,8])
  locked(first,'rift 1')
  wave(2,[46,8,-32])

  rift(first,'rift 1')
  go([27,4,-12])
  m.tick(21)
  check(!m.zone&&!g.bots.length&&m.state.rifts===0&&m.state.wave===3,'rift 1 timeout')
  check(Math.abs(qa.body.translation().x-22)<.01&&m.interact(),'rift 1 retry at entrance')
  clear('rift 1')
  check(m.state.rifts===0,'rift 1 requires debris')
  rift(first,'rift 1 attack')
  g.select(8)
  for(let k=0;k<2;k++){
   run(30)
   const piece=qa.house.dynamic.find(a=>Math.abs(a.p.x-first[0])<5&&Math.abs(a.p.z-first[2])<5)
   check(piece,'rift debris missing')
   const pos=piece.body.translation(),origin=g.bots[0].m.position.clone().set(pos.x,pos.y,pos.z+2),dir=origin.clone().set(0,0,-1)
   g.fire(origin,dir);run(30)
   const held=piece.body.translation(),bot=g.bots[0]
   bot.m.position.set(held.x,held.y,held.z-1)
   g.fire(origin,dir,1);run(10)
   check(g.bots.length===1-k,'debris attack '+k)
  }
  run(1)
  check(m.state.rifts===1&&m.state.wave===3,'rift 1 result')

  locked(second,'rift 2')
  wave(3,[-16,0,-32])
  wave(4,[-46,12,8])
  check(document.getElementById('medal').textContent.includes('1/2'),'partial rift count')
  check(m.state.complete&&map.state.progress[0].verses.length===3,'chapter complete')
  const grade=map.state.progress[0].grade
  rift(second,'rift 2')
  clear('rift 2')
  run(2)
  check(!gate(),'drain still closed')
  check(m.state.rifts===1,'rift 2 requires dodges and shield break')
  rift(second,'rift 2 attack')
  const bot=g.bots[0]
  for(let i=0;i<2;i++){
   const p=qa.body.translation()
   bot.m.position.set(p.x+4,p.y+.73,p.z)
   bot.lock=bot.m.position.clone().set(p.x,p.y+.73,p.z);bot.cd=.1;qa.pose()
   check(g.fleet.threat(),'threat '+i)
   window.dispatchEvent(new KeyboardEvent('keydown',{code:'ShiftLeft'}));run(1)
   window.dispatchEvent(new KeyboardEvent('keyup',{code:'ShiftLeft'}));run(150)
  }
  check(qa.style.state.perfects===2,'two perfect dodges '+qa.style.state.perfects)
  g.select(7);bot.shield=true
  const origin=bot.m.position.clone().add(bot.m.position.clone().set(0,0,2))
  g.fire(origin,origin.clone().set(0,0,-1));clear('rift 2 attack')
  check(m.state.rifts===3&&m.state.wave===5&&map.state.progress[0].grade===grade,'rift 2 result')
  const saved=map.state.progress[0].rifts

  go([-46,12,32])
  check(map.interact(),'exit zipline')
  for(let i=0;i<240&&map.state.index===0;i++)run(1)
  return {saved,index:map.state.index}
 })
 assert.deepEqual(result,{saved:3,index:1})
 await page.reload()
 await page.waitForFunction(()=>window.qa)
 assert.equal(await page.evaluate(()=>qa.map.state.progress[0].rifts),3)
 await page.evaluate(()=>localStorage.setItem('faultline-coast-v1',JSON.stringify([{grade:4,rift:true,box:true,verses:[3,4,5]}])))
 await page.reload()
 await page.waitForFunction(()=>window.qa)
 assert.deepEqual(await page.evaluate(()=>qa.map.state.progress[0]),{grade:4,rifts:1,rift:true,box:true,verses:[3,4,5]})
 console.log(result)
},{mode:'coast'})
