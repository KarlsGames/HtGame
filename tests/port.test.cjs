const game=require('./arcade.cjs')
const assert=require('node:assert/strict')
const {districts}=require('../src/districts.js')
const harbor={path:[[238,0],[238,-28],[220,-28],[164,-28,6],[164,0,6],[164,28,6],[118,28],
 [118,16],[164,16],[164,28],[164,0],[140,0],[140,-43],[246,-43],[246,-28],[238,-28],[238,0]]}

game(async page=>{
 const chapters=Array.from({length:18},(_,i)=>i+1)
 const shapes=new Set(),errors=[]
 for(const n of chapters){
  const layout=districts[n]||harbor
  // Compare turn directions, ignoring mirroring, segment lengths and theme.
  const sign=Math.sign(layout.path[1][1])
  const turns=layout.path.slice(1).map(([d,u],i)=>[Math.sign(d-layout.path[i][0]),Math.sign(u-layout.path[i][1])*sign])
  const shape=turns.map(v=>v.join(',')).filter((v,i,a)=>v!==a[i-1]).join('/')
  assert.ok(!shapes.has(shape),'repeated turns '+n)
  shapes.add(shape)
  try{
   const run=await page.evaluate(({n,path,islands=[]})=>{
    const {map,body,shop,mission}=qa
    map.loadChapter(n-1)
    const start=body.translation(),goal=mission.target.clone(),balance=shop.balance
    const dx=Math.round((start.x-goal.x)/274),dz=Math.round((start.z-goal.z)/274)
    const position=()=>{
     const p=body.translation(),x=p.x-goal.x,z=p.z-goal.z
     return [x*dx+z*dz,x*dz-z*dx,p.y-start.y]
    }
    const exit=n===1?164:path.at(-1)[0],side=n===1?1:Math.sign(path.at(-2)[1])
    const gate=()=>!!qa.game.trace(goal.clone().set(goal.x+exit*dx,goal.y+1,goal.z+exit*dz),
     goal.clone().set(side*dz,0,-side*dx),10,true).col
    const key=(code,on)=>window.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code}))
    key('ShiftLeft',true)
    let prev=[274,0]
    for(const [i,[d,u,h=0,id]] of path.entries()){
     const axis=d!==prev[0]?0:1,to=[d,u][axis],sign=Math.sign(to-prev[axis])
     const codes=[]
     if(d!==prev[0])codes.push(d<prev[0]?'KeyW':'KeyS')
     if(u!==prev[1])codes.push(u<prev[1]?'KeyA':'KeyD')
     for(const code of codes)key(code,true)
     let jump=islands.includes(i)
     for(let j=0;j<1500&&(to-position()[axis])*sign>.12;j++){
      if(jump&&(position()[axis]-(to+prev[axis])/2)*sign>=-2.7){
       key('Space',true);key('Space',false);jump=false
      }
      qa.step(1/60)
     }
     for(const code of codes)key(code,false)
     for(let j=0;j<5;j++)qa.step(1/60)
     const p=position()
     if(Math.hypot(p[0]-d,p[1]-u)>.95||Math.abs(p[2]-h)>.4)
      throw Error(JSON.stringify({n,i,p,d,u,h}))
     if(!i&&!gate())throw Error('gate starts open '+n)
     if(i===1&&map.interact())throw Error('skip from exploration path '+n)
     if(id&&!(map.state.campaign[n-1].seals&(1<<(id-1))))throw Error('missing seal '+id)
     if(mission.state.pursuit)throw Error('convoy started early')
     prev=[d,u]
    }
    if(gate())throw Error('gate stayed closed')
    key('KeyW',true)
    for(let i=0;position()[0]>96&&i<1400;i++)qa.step(1/60)
    key('KeyW',false);key('ShiftLeft',false)
    if(map.state.route?.kind==='chase'&&!mission.state.pursuit)throw Error('convoy did not start')
    return [map.state.campaign[n-1].seals,shop.balance-balance]
   },{n,...layout})
   assert.deepEqual(run,[7,45])
   console.log(n,layout.name||'港城',run)
  }catch(e){console.log(n,e.message.split('\n')[0]);errors.push(n)}
 }
 assert.deepEqual(errors,[])
 await page.reload()
 await page.waitForFunction(()=>window.qa)
 assert.ok(await page.evaluate(ns=>{
  const {map,shop}=qa,before=shop.balance
  map.loadChapter(0)
  qa.move(-28,.9,228);qa.step(1/60)
  const gate=qa.game.trace(qa.house.parts[0].p.clone().set(0,1,172),qa.house.parts[0].p.clone().set(1,0,0),10,true)
  return !gate.col&&ns.every(n=>map.state.campaign[n-1].seals===7)&&shop.balance===before
 },chapters))
},{mode:''})