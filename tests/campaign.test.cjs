const game=require('./arcade.cjs')
const assert=require('node:assert/strict')

const CHAPTERS=18
// Chapter one has no map.state.route, so its points match tests/highway.test.cjs.
const FIRST={
 name:'收費站',
 waves:[[0,0,8],[46,4,8],[46,8,-32],[-16,0,-32],[-46,12,8]].map(([x,y,z])=>({x,y,z})),
 exit:{x:-46,y:12,z:32}
}

// One evaluate per chapter keeps the animation loop from stepping between checks.
const play=({chapter,first,last})=>{
 const {game:g,mission:m,map}=qa
 const route=chapter?map.state.route:first
 const check=(ok,label)=>{
  if(!ok)throw Error('chapter '+(chapter+1)+' '+(route?.name??'')+': '+label+' '+JSON.stringify({chapter:map.state.chapter,wave:m.state.wave,complete:m.state.complete,zone:m.zone?.name,bots:g.bots.length,ride:map.state.ride,p:qa.state[0]}))
 }
 const run=n=>{for(let i=0;i<n;i++)qa.step(1/60)}
 const go=p=>qa.move(p.x,p.y+.9,p.z)

 check(map.state.chapter===chapter,'wrong chapter')
 check(chapter?route:map.state.route===null,'route')
 check(route.waves.length>0,'no waves')
 if(chapter)check(['boss','chase','normal'].includes(route.kind),'kind '+route.kind)
 check(m.state.wave===0&&!m.state.complete,'not fresh')
 check(!(map.state.campaign[chapter]?.grade>=0),'graded before play')
 if(chapter===15){
  const origin=qa.house.parts[0].p.clone().set(0,1.5,15)
  g.select(0)
  g.fire(origin,origin.clone().set(0,0,-1))
  run(90)
  check(qa.house.parts.some(a=>a.dead&&a.type==='wall'&&Math.abs(a.p.x)<1.5&&a.p.z>2.9),'rocket missed front gate')
 }
 if(last)check(map.state.campaign[15].breach&&qa.house.parts.some(a=>a.dead&&a.type==='wall'),'fortress breach')

 route.waves.forEach((p,i)=>{
  const label='wave '+(i+1)
  if(route.kind==='chase'&&i===1)run(1000)
  go(p);run(1)
  const early=route.kind==='chase'&&i!==1
  const expected=route.kind==='chase'?(early?5:6):route.kind==='boss'?5:(chapter?[5,6,8,5,6,8]:[5,6,8,5,8])[i]
  check(g.bots.length===(early?3:4)&&g.bots.length+m.zone.reserve.length===expected,'enemy budget')
  const kills=g.state.score
  check(m.zone?.hint&&g.bots.length,label+' did not start')
  // A missing floor drops the player almost one unit in 20 steps.
  run(20)
  check(Math.abs(qa.state[0].y-p.y-.9)<.5,label+' floor')
  if(route.kind==='boss'){
   g.select(4)
   for(let n=0;g.bots.length&&n<1800;n++){
    const target=g.bots[0].m.position.clone(),eye=target.clone().copy(qa.body.translation())
    eye.y+=.73
    g.fire(eye,target.sub(eye).normalize(),1)
    run(1)
   }
  }else for(let n=0;g.bots.length&&n<100;n++)g.shock(g.bots[0].m.position,1)
  check(!g.bots.length&&g.state.score-kills>=expected,label+' not cleared')
  // The next wave may start in this step when both share an arena.
  run(1)
  check(m.state.wave===i+1,label+' count')
  check(m.state.complete===(i===route.waves.length-1),label+' complete flag')
 })
 check(!m.zone,'still locked after completion')
 const grade=map.state.campaign[chapter]?.grade
 check(Number.isInteger(grade)&&grade>=0&&grade<=5,'grade '+grade)

 if(!last){
  go(route.exit)
  check(map.interact(),'exit')
  run(120)
  check(map.state.chapter===chapter+1,'did not reach next chapter')
 }
 const distance=route.path?.slice(1).reduce((n,p,i)=>n+Math.hypot(p.x-route.path[i].x,p.z-route.path[i].z),0)
 return {name:route.name,kind:route.kind,waves:route.waves.length,grade,distance}
}

game(async page=>{
 const grades=()=>page.evaluate(()=>qa.map.state.campaign.map(a=>a.grade))
 const played=[]
 const lengths=[266,320,480,280,340,64,360,420,80,300,380,260,600,350,72,380,96,300]
 for(let chapter=0;chapter<CHAPTERS;chapter++){
  const result=await page.evaluate(play,{chapter,first:FIRST,last:chapter===CHAPTERS-1})
  if(chapter)assert.ok(Math.abs(result.distance-lengths[chapter])<.01)
  if([5,8,14,16].includes(chapter))assert.equal(result.kind,'boss')
  else assert.ok(result.waves>=5&&result.waves<=8)
  played.push(result.grade)
  console.log(chapter+1,result)
 }
 assert.deepEqual(await grades(),played,'grades after the last chapter')
 await page.reload()
 await page.waitForFunction(()=>window.qa)
 assert.deepEqual(await grades(),played,'grades after reload')
 await page.keyboard.press('g')
 await page.keyboard.press('PageDown')
 await page.keyboard.press('PageDown')
 await page.screenshot({path:'artifacts/screenshots/campaign-atlas.jpg'})
 await page.keyboard.press('6')
 await page.waitForFunction(()=>qa.map.state.chapter===17)
 assert.equal(await page.evaluate(()=>qa.map.state.campaign[15].breach),true)
 await page.evaluate(()=>{
  const {map,mission,game:g}=qa
  const {path,waves,bypass}=map.state.route
  if(!bypass)throw Error('no saved shortcut')
  const balance=qa.shop.balance
  qa.move(0,.9,path[1].z)
  qa.step(1/60)
  window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}))
  for(let n=0;n<1500&&mission.state.wave<4;n++){
   for(let j=0;g.bots.length&&j<100;j++)g.shock(g.bots[0].m.position,1)
   qa.step(1/60)
  }
  window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}))
  if(mission.state.wave!==4||waves[1]!==bypass[0]||waves[2]!==bypass[1])throw Error('breach blocked '+JSON.stringify(qa.body.translation()))
  const length=points=>points.slice(1).reduce((sum,p,i)=>sum+Math.hypot(p.x-points[i].x,p.z-points[i].z),0)
  if(length(path)-length([path[0],...waves,path.at(-1)])<60)throw Error('detour not shortened')
  for(const p of waves.slice(4)){
   qa.move(p.x,p.y+.9,p.z);qa.step(1/60)
   mission.tick(80)
   for(let n=0;g.bots.length&&n<100;n++)g.shock(g.bots[0].m.position,1)
   qa.step(1/60)
  }
  if(!mission.state.complete)throw Error('replay incomplete')
  if(qa.shop.balance!==balance)throw Error('repeated main rewards')
  for(const r of [...map.state.route.rifts].reverse()){
   qa.move(r.x,r.y+.9,r.z)
   if(!mission.interact())throw Error('reverse rift order')
   for(let n=0;g.bots.length&&n<100;n++)g.shock(g.bots[0].m.position,1)
   qa.step(1/60)
  }
  if(mission.state.rifts!==3)throw Error('lost rift')
  if(qa.shop.balance!==balance+180)throw Error('rift rewards')
  map.restart()
  if(map.state.route.waves[1].x===0)throw Error('route choice leaked into replay')
 })
 assert.deepEqual(await grades(),played,'lower replay retained best grades')
},{mode:''})
