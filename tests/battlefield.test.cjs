const game=require('./arcade.cjs')

game(async page=>{
 await page.evaluate(()=>{
  const {game:g,mission:m,map}=qa
  const hints=new Set()
  // Hold the targets still while the director advances the real arena clock.
  const cases=[
   [0,0,0,4,.7,'hit'],[0,0,0,0,2.3,'stun'],[0,0,4,0,4,'hit'],
   [0,5.7,0,0,1,'heal'],[4,0,0,0,3,'cold'],[8,0,0,0,.5,'jam'],
   [0,0,0,0,3,'arc'],[2.8,-3.9,-2.8,0,1,'jet'],[0,0,0,0,4,'hammer'],
   [0,0,-2.5,-3.9,.5,'cold'],[0,0,0,0,3,'charge'],[3,2,-3,2,.75,'hit'],
   [4,3.2,0,0,4,'stun'],[4,3.1,0,0,1,'charge'],[8,3.5,0,0,4,'hit'],
   [0,0,0,0,2.6,'hit'],[0,0,7,0,5,'cold'],[5,0,0,0,1,'heal']
  ]
  cases.forEach(([px,pz,bx,bz,seconds,kind],chapter)=>{
   map.loadChapter(chapter)
   const {x,y,z}=chapter?map.state.route.waves[0]:{x:0,y:0,z:8}
   qa.move(x,y+.9,z)
   qa.step(1/60)
   hints.add(m.zone.hint)
   qa.move(x+px,y+.9,z+pz)
   const [b,other]=g.bots
   for(const enemy of g.bots)enemy.m.position.set(x-6,y+2,z-4)
   b.m.position.set(x+bx,y+2,z+bz)
   if(kind==='arc')other.m.position.set(x+2,y+2,z+3)
   if(kind==='heal'||kind==='jet')g.shock(b.m.position.clone().copy(qa.body.translation()),.1)
   const queen=g.bots.find(a=>a.id===13)
   if(queen)queen.summon=0
   const {energy,health}=g.state,hp=b.hp,second=other.hp
   const blast=()=>map.blast(b.m.position.clone().set(-5.5,1.7,12),1)
   if(!chapter)blast()
   for(let i=0;i<seconds*60;i++){
    if(chapter===15&&i===72)qa.move(x+5,y+.9,z)
    m.tick(1/60)
   }
   const hit=b.hp<hp,heal=g.state.health>health,charge=g.state.energy>energy
   const result={hit,heal,charge,cold:b.cold>0,stun:b.stun>0,arc:b.stun>0&&other.hp<second,
    jam:charge&&queen?.summon>=2,jet:heal&&hit,hammer:hit&&b.stun>0}
   if(!result[kind])throw Error('chapter '+(chapter+1)+' '+kind+' '+JSON.stringify({result,health,energy,id:b.id}))
   if(!chapter){
    g.onDeath()
    const fresh=g.bots[0]
    fresh.m.position.set(0,2,12)
    const before=fresh.hp
    for(let i=0;i<45;i++)m.tick(1/60)
    if(fresh.hp!==before)throw Error('unarmed barrier')
    blast()
    for(let i=0;i<45;i++)m.tick(1/60)
    if(fresh.hp>=before)throw Error('barrier did not reset')
   }
  })
  if(hints.size!==18||hints.has(undefined))throw Error('chapter hints')
 })
},{mode:''})
