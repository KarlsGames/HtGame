const arcade=require('./arcade.cjs')
arcade(async page=>{
 await page.mouse.wheel(0,100)
 await page.waitForFunction(()=>qa.game.index===1)
 await page.keyboard.press('7')
 await page.mouse.click(576,360)
 await page.waitForFunction(()=>qa.game.charges.length===1)
 await page.keyboard.press('f')
 console.log(await page.evaluate(()=>{
 const g=qa.game
 function run(n){for(let i=0;i<n;i++)qa.step(1/60)}
 run(15)
 let left=g.props.find(a=>a.m.position.x===-5.8)
 qa.move(-5.8,.87,7.3)
 run(2)
 g.key('KeyE')
 const armed=left.armed
 run(215)
 const barrels=g.props.filter(a=>!a.med).length
 for(let b of [...g.bots])g.shock(b.m.position,1)
 run(435)
 const next=[g.state.wave,g.bots.length]
 g.key('KeyB')
 g.shock(qa.house.parts[0].p.clone().copy(qa.body.translation()),1)
 return {armed,barrels,next,charges:g.charges.length,sandbox:g.state}
 }))
})
