const assert=require('node:assert/strict')
require('./arcade.cjs')(async page=>{
 await page.waitForFunction(()=>qa.fx.state.seconds)
 await page.evaluate(()=>{
  const start=AudioBufferSourceNode.prototype.start
  window.loops=[]
  window.cues=[]
  AudioBufferSourceNode.prototype.start=function(...args){
   if(this.loop)window.loops.push(this)
   if(args[2]===1.6&&this.buffer.duration>28)window.cues.push([args[1],this.playbackRate.value])
   return start.apply(this,args)
  }
 })
 const samples=[]
 for(let n=18;n>=1;n--){
  await page.evaluate(n=>{
   const g=qa.game
   g.clearEnemies()
   g.fleet.create(13,qa.body.translation(),0,null,n)
  },n)
  await page.waitForFunction(n=>window.loops.length===19-n&&window.cues.length===19-n,n,{timeout:5000})
  samples.push(await page.evaluate(()=>window.loops.at(-1).buffer.getChannelData(0).slice(4800,4816).join()))
 }
 assert.equal(new Set(samples).size,18)
 assert.deepEqual(await page.evaluate(()=>window.cues),Array.from({length:18},(_,i)=>[(17-i)*1.6,1]))
 await page.evaluate(()=>{
  const bot=qa.game.bots[0]
  bot.hp=bot.max*.45
  qa.game.tick(1/60)
 })
 await page.waitForFunction(()=>window.loops.at(-1).playbackRate.value>1.08&&window.level()>.001)
 await page.evaluate(()=>{
  window.loops.at(-1).onended=()=>{window.stopped=true}
  qa.game.terrainEffect({bot:qa.game.bots[0]},'hit',9999)
 })
 await page.waitForFunction(()=>window.stopped)
 assert.deepEqual(await page.evaluate(()=>window.cues.slice(-2).map(c=>Number(c[1].toFixed(2)))),[1.48,.78])
 // Queue silent effects far enough ahead to fill every ordinary voice.
 await page.waitForFunction(()=>{
  for(const name of ['shot','zap','glass','metal','jet','stone'])qa.fx.sound(name,1,0,null,5)
  return qa.fx.state.active===22
 })
 assert.equal(await page.evaluate(()=>{
  const {fx}=qa
  fx.slow(true)
  fx.speak('low')
  const before=fx.state.played
  fx.sound('warning',1,1,qa.house.parts[0].p)
  return fx.state.played-before
 }),1)
},{mode:'',audio:true})
