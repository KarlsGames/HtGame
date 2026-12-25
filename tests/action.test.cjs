const game=require('./arcade.cjs')
const assert=require('node:assert/strict')
game(async page=>{
  await page.keyboard.press('c')
  assert.match(await page.locator('#scan').textContent(),/預估連鎖/)
  await page.mouse.down({button:'right'})
  assert.ok(await page.evaluate(()=>qa.action.zoom))
  await page.mouse.up({button:'right'})
  await page.keyboard.press('5')
  await page.mouse.down()
  const result=await page.evaluate(()=>{
   const {game:g,house:h,step,body,world,fx}=qa
   const run=n=>{for(let j=0;j<n;j++){step(1/60);qa.pose()}}
   const key=(code,down)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code}))
   qa.move(7,.87,17);run(3)
   const b=g.bots[0]
   b.m.position.set(7,2,12);b.lock=b.m.position.clone().set(7,1.56,17);b.cd=.12
   const pre=qa.action.charge
   h.blast(b.m.position.clone().set(-3.53,1,6.34))
   key('ShiftLeft',true);run(10);key('ShiftLeft',false)
   const during={...qa.action,x:body.translation().x,dt:world.timestep,filter:fx.state.slowed}
   run(96)
   const speed=()=>Math.max(...h.dynamic.map(a=>{const {x,y,z}=a.body.linvel();return Math.hypot(x,y,z)}))
   const before=speed()
   run(5)
   const after=speed(),normal=world.timestep
   qa.move(-4,.9,1);run(20)
   const inside=fx.state.enclosure
   // 西北角外牆會失去支撐，爆心附近則是直接炸碎。
   b.m.position.set(-8.5,2.7,-4)
   b.lock=b.m.position.clone();b.cd=.4
   const distant=g.bots[1]
   distant.m.position.set(14,4,12)
   h.blast(b.m.position.clone().set(-4,2,1),3.4)
   const stunned=b.stun>0&&!b.lock&&!distant.stun
   run(25)
   const fallen=b.m.position.y
   g.key('KeyB')
   const open=fx.state.enclosure
   h.sync()
   const report=qa.card()
   return {pre,during,before,after,normal,inside,open,stunned,fallen,style:qa.style.state,size:[report.width,report.height]}
  })
  console.log(result)
  assert.ok(result.during.slow>0&&result.during.filter&&result.during.charge>result.pre)
  assert.ok(result.during.x>8.8&&Math.abs(result.during.dt-1/300)<1e-6)
  assert.ok(Math.abs(result.normal-1/60)<1e-6&&result.after<result.before+20)
  assert.ok(result.inside>result.open&&result.style.chain>0)
  assert.ok(result.stunned&&result.fallen<2.7)
  assert.deepEqual(result.size,[1200,630])
  await page.mouse.up()
  await page.keyboard.down('q')
  await page.waitForFunction(()=>document.body.classList.contains('wheel'))
  await page.keyboard.up('q')
  assert.equal(await page.evaluate(()=>qa.game.index),4)
  await page.keyboard.press('q')
  assert.equal(await page.evaluate(()=>qa.game.index),2)
  const [file]=await Promise.all([page.waitForEvent('download'),page.keyboard.press('p')])
  assert.ok(file.suggestedFilename().endsWith('.png'))
  await page.reload()
  await page.waitForFunction(()=>window.qa)
  await page.mouse.click(576,360)
  await page.evaluate(()=>{
   const b=qa.game.bots[0]
   qa.move(7,.87,17,.425,.02)
   b.m.position.set(3,2,10);b.lock=b.m.position.clone().set(7,1.56,17);b.cd=.12
   window.dispatchEvent(new KeyboardEvent('keydown',{code:'ShiftLeft'}))
   qa.step(1/60)
   window.dispatchEvent(new KeyboardEvent('keyup',{code:'ShiftLeft'}))
   qa.explode(b.m.position.clone().set(3.53,1,6.34))
  })
  await page.waitForFunction(()=>document.body.classList.contains('fault'))
  assert.ok(await page.evaluate(()=>Number(getComputedStyle(document.querySelector('aside')).zIndex)>0))
  await page.screenshot({path:'artifacts/screenshots/faultline.jpg'})
  const wave=await page.evaluate(()=>{
   const g=qa.game
   for(let n=1;n<=9;n++){
    for(let i=0;i<100&&g.bots.length;i++)g.shock(g.bots[0].m.position,1)
    if(n<9)g.tick(7.1)
   }
   return g.state.wave
  })
  assert.equal(wave,9)
  await page.waitForFunction(()=>!document.getElementById('result').hidden,null,{timeout:5000})
})
