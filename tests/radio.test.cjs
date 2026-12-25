const arcade=require('./arcade.cjs')
arcade(async page=>{
 await page.waitForFunction(()=>qa.fx.state.radio>10&&window.level()>.001)
 console.log(await page.evaluate(()=>[qa.fx.state,window.level(),document.getElementById('radio').textContent]))
 await page.screenshot({path:'artifacts/screenshots/radio.jpg'})
 console.log(await page.evaluate(()=>{
  const {fx,game:g}=qa,events=[]
  fx.silence()
  g.key('KeyB');g.key('KeyB');g.tick(.016)
  events.push(fx.state.line)
  fx.speak('low');events.push(fx.state.line)
  fx.speak('wave');events.push(fx.state.line)
  qa.move(-5.8,.87,7.3);qa.step(1/60);qa.pose();g.key('KeyE')
  events.push(fx.state.line)
  fx.key('KeyM');events.push(document.getElementById('radio').textContent)
  return events
 }))
},{audio:true})
