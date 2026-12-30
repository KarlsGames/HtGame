const game=require('./arcade.cjs')
const assert=require('node:assert/strict')
const fs=require('fs')
const http=require('http')
const path=require('path')
game(async page=>{
 const server=http.createServer((req,res)=>{
  if(req.url==='/favicon.ico'){res.writeHead(204).end();return}
  const file=path.resolve('web','.'+req.url)
  if(!file.startsWith(path.resolve('web')+path.sep)||!fs.existsSync(file)){res.writeHead(404).end();return}
  res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':file.endsWith('.mp3')?'audio/mpeg':'text/html;charset=utf-8')
  res.end(fs.readFileSync(file))
 })
 try{
  const key=k=>page.keyboard.press(k)
  await key('g')
  assert.equal(await page.locator('#locations button:disabled').count(),5)
  await key('g')
  const history=[]
  for(let i=0;i<6;i++){
   if(i>0){
    await key('g')
    await key(String(i+1))
   }
   await page.waitForFunction(i=>qa.map.state.index===i,i,{timeout:5000})
   await page.screenshot({path:'artifacts/screenshots/coast-'+i+'.jpg'})
   const r=await page.evaluate(i=>{
    const {house:h,game:g,mission:m,map}=qa
    const tick=()=>qa.step(1/60)
    const clear=()=>{
     for(let k=0;g.bots.length&&k<100;k++)g.shock(g.bots[0].m.position,1)
     tick()
    }
    const n=h.parts.length
    const baked=h.parts.map(a=>a.links.splice(0))
    h.connect()
    if(h.parts.some((a,j)=>a.links.length!==baked[j].length||a.links.some((b,k)=>b!==baked[j][k])))throw Error('support graph '+i)
    clear()
    if(i===0){
     for(const [x,y,z] of [[0,0,8],[46,4,8],[46,8,-32],[-16,0,-32]]){
      qa.move(x,y+.9,z);tick();clear()
     }
    }else if(i!==1){
     const wall=h.parts.filter(a=>a.type==='wall'&&a.p.y>.8&&a.p.y<2.2).reduce((a,b)=>a.p.z>b.p.z?a:b)
     h.strike([[wall.p,wall.col]],2)
     qa.move(wall.p.x,.9,wall.p.z+1)
     if(!m.interact()||m.zone?.stage!==3)throw Error('rift entrance '+i)
     clear()
     if(!m.state.rift)throw Error('rift result '+i)
    }
    if(i===0)qa.move(-46,12.9,8)
    else if(i===1)qa.move(.4,.87,1)
    else qa.move(-5,.87,8)
    tick()
    const gun=g.bots.find(b=>b.id===16)
    if(gun?.anchor){h.strike([[gun.anchor.p,gun.anchor.col]],2);tick();if(gun.hp>0)throw Error('turret survived')}
    if(i)clear()
    if(i===1){qa.move(5,.9,7);m.interact()}
    else if(i){qa.move(6,.9,7);tick()}
    const team=g.bots.map(b=>b.id)
    clear()
    if(!m.state.complete)throw Error('incomplete '+i)
    if(i===0){
     const balance=qa.shop.balance
     qa.move(-16,18.9,14);tick();tick()
     if(!map.state.progress[i].box||qa.shop.balance!==balance+35)throw Error('black box')
     const tank=g.fleet.create(17,h.parts[0].p.clone().set(0,6,12),0)
     for(let j=0;j<95;j++)tick()
     if(tank.m.position.y>1.5||tank.hp>=tank.max)throw Error('fall '+tank.m.position.y+' '+tank.hp)
     g.clearEnemies()
    }
    const a=h.parts.find(a=>!a.dead&&a.type==='wall')
    h.blast(a.p.clone());h.sync()
    const dead=h.parts.filter(a=>a.dead).length
    return {i,n,team,dead,ms:Math.round(map.state.loadMs),active:h.dynamic.length}
   },i)
   console.log(r);history.push(r)
   assert.ok(r.n<=3000&&r.dead>0&&r.active<=240)
   if(i>=3)assert.ok(r.team.includes(i+10))
  }
  await key('g')
  await page.screenshot({path:'artifacts/screenshots/atlas.jpg'})
  // Interrupt one in-progress preparation. It must not switch maps or leave live colliders.
  const isolated=await page.evaluate(async()=>{
   const {map,world}=qa
   const count=()=>{let n=0;world.colliders.forEach(c=>{if(c.isEnabled())n++});return n}
   const before=count()
   map.key('Digit2')
   await new Promise(requestAnimationFrame)
   map.key('KeyG')
   const opened=map.opened
   // Keep physics paused while counting so a falling group cannot split between samples.
   map.key('KeyG')
   await map.prepare(2)
   const active=count(),total=world.colliders.len()
   await map.prepare(5)
   return {before,active,total,left:world.colliders.len(),index:map.state.index,opened}
  })
  assert.equal(isolated.index,5)
  assert.equal(isolated.opened,false)
  assert.equal(isolated.active,isolated.before)
  assert.equal(isolated.left,isolated.before)
  assert.equal(isolated.total-isolated.active,history[2].n)
  await key('1')
  await page.waitForFunction(()=>qa.map.state.index===0)
  const metrics=await page.evaluate(()=>{
   const {map,house:h,world}=qa
   const check=()=>{
    if(!qa.mission.state.medal)throw Error('lost medal')
    window.gc()
    return {index:map.state.index,dead:h.parts.filter(a=>a.dead).length,colliders:world.colliders.len(),heap:performance.memory.usedJSHeapSize}
   }
   const list=[check()]
   qa.move(-46,12.9,32)
   if(!map.interact())throw Error('zipline')
   for(let j=0;j<90;j++)qa.step(1/60)
   list.push(check())
   qa.move(-23.99,.9,12)
   window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyA'}))
   for(let j=0;j<4;j++)qa.step(1/60)
   list.push(check())
   for(let j=0;j<6;j++){map.load((j+1)%2);qa.step(1/60);list.push(check())}
   return list
  })
  console.log(metrics)
  for(const [j,r] of metrics.entries()){
   assert.equal(r.index,j%2);assert.equal(r.dead,history[r.index].dead)
   assert.equal(r.colliders,metrics[r.index].colliders)
   assert.ok(r.heap<metrics[r.index].heap+16*1024*1024)
  }
  await page.context().setOffline(false)
  await new Promise(r=>server.listen(0,'127.0.0.1',r))
  await page.goto('http://127.0.0.1:'+server.address().port+'/index.html#qa')
  await page.waitForFunction(()=>window.qa)
  await page.mouse.click(640,360)
  await page.waitForFunction(()=>qa.fx.state.radio&&qa.fx.state.seconds)
  for(const lang of ['en','ja']){
   await key('l')
   await page.waitForFunction(l=>document.documentElement.lang===l&&window.qa,lang)
   await page.screenshot({path:'artifacts/screenshots/coast-'+lang+'.jpg'})
   console.log(lang,await page.locator('#sector').textContent())
  }
 }finally{server.close()}
},{mode:'coast',args:['--enable-precise-memory-info','--js-flags=--expose-gc']})
