const game=require('./arcade.cjs')
const assert=require('node:assert/strict')
game(async page=>{
 const route=await page.evaluate(()=>{
  const {game:g,mission:m,body}=qa
  const gate=(x,wave)=>{
   if(!m.interact())throw Error('missing return gate')
   const p=body.translation()
   if(Math.abs(p.x-x)>.1||Math.abs(p.z+32)>.1||m.state.wave!==wave)throw Error('wrong return gate')
   qa.move(p.x,p.y,p.z,0)
  }
  const walk=(code,axis,end,sign)=>{
   window.dispatchEvent(new KeyboardEvent('keydown',{code}))
   for(let i=0;i<1500&&(end-body.translation()[axis])*sign>.1;i++){
    qa.step(1/60)
    for(let j=0;g.bots.length&&j<100;j++)g.shock(g.bots[0].m.position,1)
   }
   window.dispatchEvent(new KeyboardEvent('keyup',{code}))
   qa.step(1/60)
   const p=body.translation()
   if(Math.abs(p[axis]-end)>.3)throw Error(code+' to '+end+' stopped at '+JSON.stringify(p))
   return m.state.wave
  }
  const waves=[walk('KeyW','z',8,-1),walk('KeyD','x',46,1),walk('KeyW','z',-32,-1)]
  walk('KeyA','x',22,-1)
  walk('KeyS','z',-12,1)
  if(!m.interact())throw Error('maintenance path')
  walk('KeyS','z',8,1)
  walk('KeyD','x',46,1)
  gate(22,3)
  waves.push(walk('KeyA','x',-16,-1))
  walk('KeyS','z',-8,1)
  if(!m.interact())throw Error('drain path')
  walk('KeyS','z',8,1)
  walk('KeyD','x',0,1)
  gate(-16,4)
  walk('KeyA','x',-46,-1)
  waves.push(walk('KeyS','z',14,1))
  walk('KeyD','x',-16,1)
  if(!qa.map.state.progress[0].box)throw Error('lookout')
  walk('KeyA','x',-46,-1)
  walk('KeyS','z',32,1)
  return [...waves,qa.map.interact()]
 })
 assert.deepEqual(route,[1,2,3,4,5,true])
},{mode:'coast'})
