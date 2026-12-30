const assert=require('node:assert/strict')
require('./arcade.cjs')(async page=>{
 await page.waitForFunction(()=>qa.fx.state.seconds)
 const result=await page.evaluate(async()=>{
  const {game:g,mission:m,map}=qa
  const before=JSON.stringify(localStorage),balance=qa.shop.balance
  const frame=()=>qa.step(1/60)
  const start=AudioBufferSourceNode.prototype.start
  const tones=[]
  let loaded=false
  AudioBufferSourceNode.prototype.start=function(...args){
   if(args[2]===1.6&&this.buffer.duration>28)loaded=true
   if(this.buffer.duration>28&&args[2]<1)tones.push([args[1],Math.round(this.playbackRate.value*100)])
   return start.apply(this,args)
  }
  const fights=[],names=new Set()
  for(let n=1;n<=18;n++){
   frame()
   const check=(ok,msg)=>{if(!ok)throw Error(n+' '+msg)}
   check(m.zone?.leader===n&&g.bots[0].command===n,'wrong fight')
   check(m.zone.hint&&g.bots.length<=5,'arena')
   g.hud()
   names.add(document.getElementById('bossName').textContent.split('　')[1])
   g.onDeath()
   const b=g.bots[0]
   check(b.command===n,'retry')
   if(b.spec.tier===2){
    for(let j=0;!loaded&&j<200;j++)await new Promise(resolve=>setTimeout(resolve,10))
    check(loaded,'cue bank')
    for(const a of g.bots)a.cd=60
    b.m.position.set(m.zone.x,m.zone.y+3,m.zone.z-4)
    for(let i=0;i<2;i++){
     b.cd=0
     g.tick(1/60)
     check(b.lock&&b.alt===!!i,'windup '+i+' '+b.cd)
     g.tick(1/60)
     b.lock=null;b.cd=60
     for(let j=0;j<32;j++)g.tick(1/60)
    }
    check(JSON.stringify(tones.splice(0))===JSON.stringify([136,85,72].map(r=>[(n-1)*1.6,r])),'tone sequence')
   }
   let count=0
   while(g.bots.length&&count++<25)g.terrainEffect({bot:g.bots[0]},'hit',9999)
   frame()
   check(m.state.complete&&!m.zone&&m.state.results.length===1,'finish')
   fights.push(count)
   map.interact()
  }
  frame()
  return [names.size,fights.length,m.zone?.leader,before===JSON.stringify(localStorage),balance===qa.shop.balance]
 })
 assert.deepEqual(result,[18,18,1,true,true])
 await page.keyboard.press('r')
 await page.keyboard.press('g')
 assert.equal(await page.locator('#locations button:enabled').count(),6)
 await page.keyboard.press('f')
 await page.waitForURL('**?campaign#qa')
 await page.waitForFunction(()=>window.qa&&qa.map.state.chapter===0)
 await page.keyboard.press('g')
 assert.equal(await page.locator('#locations button:enabled').count(),1)
 await page.keyboard.press('ArrowRight')
 await page.keyboard.press('f')
 await page.waitForURL('**?practice=2#qa')
 await page.waitForFunction(()=>window.qa&&qa.map.state.chapter===1)
},{mode:'practice=1',audio:true})
