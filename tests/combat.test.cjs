const arcade=require('./arcade.cjs')
arcade(async page=>{
 await page.keyboard.press('v')
 await page.keyboard.press('2')
 await page.screenshot({path:'artifacts/screenshots/rifle.jpg'})
 console.log(await page.evaluate(()=>{
  const {game:g,house:h,step}=qa,V=h.parts[0].p.clone().set(0,0,0)
  const run=n=>{for(let j=0;j<n;j++){step(1/60);if(j%3===0)qa.pose()}}
  let out=[]
  let b=g.bots[0],p=V.clone().set(6,2,14)
  g.select(7);g.fire(p,b.m.position.clone().sub(p).normalize());out.push(['freeze',b.cold,b.hp])
  g.select(4);g.fire(p,b.m.position.clone().sub(p).normalize());out.push(['rail',g.state.score])
  run(460);out.push(['enemy damage',g.state.health])
  g.key('KeyB')
  for(let i=0;i<10;i++){
   g.select(i)
   const p=V.clone().set(i===0?2.3:-1,1,10),d=V.clone().set(0,0,-1)
   if(i===8){
    let a=h.dynamic.find(a=>a.body.translation().y<3)
    if(a){p.copy(a.body.translation());p.y+=.11;d.set(0,-1,0)}
   }
   if(i===6||i===9)d.set(0,-.35,-1).normalize()
   let fired=g.fire(p,d)
   if(i===6){out.push(['sticky',g.charges.length]);g.key('KeyF')}
   if(i===8){out.push(['grab',g.state.held]);run(18);g.fire(p,d)}
   run(i===5||i===9?150:30)
   out.push([i,fired,g.balls.length,g.fields.length,h.dynamic.length])
  }
  qa.move(4.8,.86,16);run(2);g.key('KeyE');out.push(['repair',g.props.find(a=>a.med)?.ready])
  g.key('KeyB');out.push(g.state)
  return out
 }))
 await page.screenshot({path:'artifacts/screenshots/battle.jpg'})
})
