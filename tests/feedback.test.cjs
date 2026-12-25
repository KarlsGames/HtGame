const arcade=require('./arcade.cjs')
arcade(async page=>{
 await page.waitForFunction(()=>qa.fx.state.seconds>0)
 await page.keyboard.press('2')
 await page.mouse.down()
 await page.waitForFunction(()=>qa.fx.state.played>=3&&window.level()>0.001)
 console.log(await page.evaluate(()=>[qa.fx.state,window.level(),window.vibrations.length]))
 await page.mouse.up()
 await page.keyboard.press('m')
 await page.keyboard.press('h')
 await page.keyboard.press('h')
 await page.waitForTimeout(450)
 console.log(await page.evaluate(()=>[qa.fx.state,window.level()]))
 await page.keyboard.press('m')
 await page.keyboard.press('h')
 console.log(await page.evaluate(()=>{
 const b=qa.game.bots[0]
 qa.game.select(4)
 const p=b.m.position.clone();p.z+=2
 qa.game.fire(p,b.m.position.clone().sub(p).normalize())
 qa.explode(p)
 return qa.fx.state
 }))
 await page.screenshot({path:'artifacts/screenshots/feedback.jpg'})
},{audio:true})
