const game=require('./arcade.cjs')
const assert=require('node:assert/strict')

game(async page=>{
 for(let chapter=0;chapter<18;chapter++){
  const result=await page.evaluate(chapter=>{
   const {map,body,mission}=qa
   map.loadChapter(chapter)
   const key=(type,code)=>window.dispatchEvent(new KeyboardEvent(type,{code}))
   const start=body.translation(),target=mission.target.clone()
   const distance=p=>Math.hypot(p.x-target.x,p.z-target.z)
   const initial=distance(start)
   key('keydown','ShiftLeft');key('keydown','KeyW')
   const patrols=[]
   let count=0
   let previous=initial,lastSecond=initial,at30=0,n=0
   while(!mission.zone&&n<2200){
    qa.step(1/60);n++
    const p=body.translation(),remaining=distance(p)
    if(!mission.zone){
     const bots=qa.game.bots
     if(!count&&bots.length)patrols.push([Math.round(n/60),bots.length])
     count=bots.length
    }
    if(previous<=remaining||Math.abs(p.y-start.y)>.4||n%60===0&&lastSecond-remaining<7.3)
     throw Error(JSON.stringify({chapter:chapter+1,n,start,p,previous,remaining}))
    if(n%60===0)lastSecond=remaining
    if(n===1800)at30=initial-remaining
    previous=remaining
   }
   key('keyup','KeyW');key('keyup','ShiftLeft')
   return {chapter:chapter+1,at30,patrols,seconds:n/60,battle:!!mission.zone}
  },chapter)
  console.log(result)
  assert.deepEqual(result.patrols,[[7,2],[17,3],[27,3]])
  assert.ok(result.at30>=230&&result.battle&&result.seconds>30)
 }
},{mode:''})
