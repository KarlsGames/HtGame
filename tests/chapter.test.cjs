const game=require('./arcade.cjs')
const assert=require('node:assert/strict')
game(async page=>{
  const press=k=>page.keyboard.press(k)
  const state=()=>page.evaluate(()=>({...qa.mission.state,stage:qa.mission.zone?.stage,balance:qa.shop.balance}))
  const clear=()=>page.evaluate(()=>{
   const g=qa.game
   for(let i=0;i<100&&g.bots.length;i++)g.shock(g.bots[0].m.position,1)
   qa.step(1/60)
  })
  assert.equal((await state()).stage,0)
  await press('t')
  assert.equal(await page.evaluate(()=>qa.shop.opened),false)
  await page.screenshot({path:'artifacts/screenshots/courtyard.jpg'})
  const jump=await page.evaluate(()=>{
   const run=n=>{for(let i=0;i<n;i++)qa.step(1/60)}
   run(5)
   for(let i=0;i<2;i++){
    window.dispatchEvent(new KeyboardEvent('keydown',{code:'Space'}));run(22)
   }
   return qa.state[0].y
  })
  assert.ok(jump>3)
  const stomp=await page.evaluate(()=>{
   const p=qa.state[0],bot=qa.game.bots[0]
   bot.m.position.set(p.x,p.y-1,p.z)
   window.dispatchEvent(new KeyboardEvent('keydown',{code:'Space'}))
   for(let j=0;j<6;j++)qa.step(1/60)
   return qa.state[0].y-p.y
  })
  assert.ok(stomp>.75)
  await clear()
  assert.equal((await state()).next,1)
  await press('t')
  assert.ok(await page.evaluate(()=>qa.shop.opened))
  await page.screenshot({path:'artifacts/screenshots/supply.jpg'})
  await press('2')
  await press('t')
  assert.equal(await page.evaluate(()=>qa.shop.power),1.25)
  await page.evaluate(()=>{
   qa.move(-2.35,.87,6)
   qa.house.blast(qa.house.parts[0].p.clone().set(-2.35,1.5,4.38))
   qa.step(1/60)
  })
  assert.ok((await state()).open)
  await press('e')
  assert.equal((await state()).stage,3)
  const balance=(await state()).balance
  await page.evaluate(()=>qa.mission.tick(21))
  assert.equal((await state()).balance,balance)
  await press('e')
  assert.equal((await state()).stage,3)
  await clear()
  assert.ok((await state()).rift)
  await press('t');await press('1');await press('3');await press('t')
  assert.deepEqual(await page.evaluate(()=>[qa.shop.windowBonus,qa.shop.rescue]),[.06,true])
  await page.evaluate(()=>{qa.move(.4,.9,1);qa.step(1/60)})
  assert.equal((await state()).stage,1)
  const hit=await page.evaluate(()=>{
   const g=qa.game,b=g.bots[0],p=b.m.position.clone().set(.4,.9,1)
   g.shock(p,.25)
   const rescued=qa.action.slow
   b.m.position.set(.4,1.6,-1)
   const hp=b.hp
   g.select(1);g.fire(p.set(.4,1.6,1),p.clone().set(0,0,-1))
   return [rescued,hp-b.hp,b.shield]
  })
  assert.ok(hit[0]>0&&Math.abs(hit[1]-(hit[2]?9.6:30))<.01)
  await clear()
  await page.evaluate(()=>{
   qa.move(5,.9,7)
   const h=qa.house
   h.blast(h.parts[0].p.clone().set(0,7,0),7)
   qa.step(1/60)
  })
  await press('e')
  assert.equal((await state()).stage,2)
  await page.evaluate(()=>qa.move(5,.9,7))
  await press('e')
  assert.ok(await page.evaluate(()=>qa.state[0].y>7))
  const executed=await page.evaluate(()=>{
   const g=qa.game,b=g.bots[0]
   qa.move(0,12,4);b.m.position.set(0,12.73,-1);b.stun=1000
   const started=g.execute(),rocks=g.finisher?.rocks.length
   for(let i=0;i<68;i++)qa.step(1/60)
   return [started,rocks,b.hp]
  })
  assert.ok(executed[0]&&executed[1]>0&&executed[2]<=0,JSON.stringify(executed))
  await clear()
  const final=await state()
  assert.ok(final.complete&&final.results.length===3)
  await page.waitForFunction(()=>getComputedStyle(document.getElementById('medal')).opacity==='1')
  await page.screenshot({path:'artifacts/screenshots/chapter.jpg'})
  console.log({jump,stomp,hit,executed,final})
  await page.reload();await page.waitForFunction(()=>window.qa)
  assert.equal(await page.evaluate(()=>qa.shop.balance),final.balance)
  assert.equal((await state()).rift,true)
  await page.mouse.click(640,360)
  const bonus=await page.evaluate(()=>{
   const b=qa.game.bots[0]
   qa.move(7,.87,17)
   b.m.position.set(7,2,12);b.lock=b.m.position.clone().set(7,1.6,17);b.cd=.20
   window.dispatchEvent(new KeyboardEvent('keydown',{code:'ShiftLeft'}))
   qa.step(1/60)
   return qa.action.slow
  })
  assert.ok(bonus>1.7)
},{mode:'villa'})
