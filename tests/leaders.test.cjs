const game=require('./arcade.cjs')
const assert=require('node:assert/strict')

game(async page=>{
 const result=await page.evaluate(()=>{
  const {map,mission:m,game:g}=qa
  const moves=[],openings=[],patrols=[],shapes=[],motions=[]
  const entries=[],defeats=[]
  const frame=()=>qa.step(1/60)
  const tick=n=>{for(let i=0;i<n;i++)g.tick(1/60)}
  for(let n=1;n<=18;n++){
   const check=(ok,msg)=>{if(!ok)throw Error('chapter '+n+' '+msg)}
   map.loadChapter(n-1)
   const route=map.state.route
   const waves=route?.waves||[[0,0,8],[46,4,8],[46,8,-32],[-16,0,-32],[-46,12,8]].map(([x,y,z])=>({x,y,z}))
   const start=qa.body.translation(),first=waves[0],ids=[]
   for(const d of [219,141,63]){
    qa.move(first.x+(start.x-first.x)*d/274,start.y,first.z+(start.z-first.z)*d/274)
    frame()
    ids.push(...g.bots.map(b=>b.id))
   }
   check(ids.length===8,'patrol size')
   patrols.push(ids.join())
   for(const p of waves){
    qa.move(p.x,p.y+.9,p.z)
    frame()
    if(p===first)openings.push([...m.zone.team,...m.zone.reserve].map(a=>a[0]).join())
    if(p===waves.at(-1))break
    check(!g.bots.some(b=>b.command),'early leader')
    for(let i=0;g.bots.length&&i<100;i++)g.terrainEffect({bot:g.bots[0]},'hit',9999)
    frame()
   }
   const b=g.bots[0],p=waves.at(-1)
   check(b.command===n,'leader')
   const model=b.m
   check(!!model.shield===[5,9,10,16].includes(n),'shield preserved')
   check(g.bots.slice(1).every(a=>!a.m.joints),'leader-only parts')
   const shape=model.joints.map(a=>a.children.filter(part=>part.isMesh).map(part=>[part.geometry.type,...part.position.toArray(),...part.scale.toArray()]))
   shapes.push(JSON.stringify(shape))
   const pose=()=>JSON.stringify(model.joints.map(a=>a.rotation.toArray().slice(0,3).map(x=>x.toFixed(3))))
   const idle=pose()
   // Isolate the leader without advancing arena hazards or reinforcement timers.
   for(const a of g.bots)a.cd=60
   b.m.position.set(p.x,p.y+3,p.z-4)
   b.cd=0
   tick(1)
   check(b.lock&&b.move&&b.cd>=.9,'windup')
   moves.push(b.move)
   tick(28)
   const windup=pose()
   check(windup!==idle,'joint windup')
   motions.push(windup)
   check(b.m.eye.scale.x>1&&b.m.ring.scale.x!==1,'visible charge')
   if(n===15||n===17)check(n===15?b.m.ring.scale.x<1:b.m.ring.scale.x>1,'eclipse silhouette')
   const marks=()=>b.m.parent.children.filter(a=>a.geometry?.type==='RingGeometry'&&a.material.color.getHex()===0xff268c)
   const rings=()=>marks().length
   tick(Math.ceil(b.cd*60)+1)
   check(!b.lock,'release')
   const release=pose()
   tick(3)
   check(pose()!==release&&b.firedAt!==undefined,'follow through')
   if([5,13,15].includes(n))check(b.travel>0,'dash')
   if(n===9||n===17){
    check(rings()===(n===9?1:4),'marked bombs')
    const timer=marks()[0].children[0],scale=timer.scale.x
    tick(6)
    check(timer.scale.x<scale,'countdown')
    g.terrainEffect({bot:b},'stun',.6)
    tick(1)
    check(!rings()&&b.firedAt===undefined,'interrupt')
   }
   if(b.spec.tier===2){
    const panels=model.joints.map(a=>a.getObjectByName('phaseTwo'))
    check(panels.every(a=>!a.visible),'folded armour')
    tick(105)
    b.hp=b.max*.45
    b.cd=0;b.warp=10
    b.m.position.set(p.x,p.y+3,p.z-4)
    tick(1)
    check(b.rage&&b.lock&&b.move!==moves.at(-1),'phase two')
    tick(15)
    check(panels.every(a=>a.visible&&a.scale.x>0&&a.scale.x<1),'opening armour')
    tick(55)
    check(panels.every(a=>a.visible&&a.scale.x===1),'deployed armour')
    check(rings()==={1:1,6:3,9:4,15:1,17:1}[n],'alternate pattern')
    if(n===6){
     check(g.bots.length===5,'summon cap')
     b.summon=0
     tick(2)
     check(b.summon<=0,'summon lost')
     g.terrainEffect({bot:g.bots[1]},'hit',9999)
     tick(1)
     check(g.bots.length===5&&b.summon>0,'pending summon')
    }
   }
   g.terrainEffect({bot:b},'freeze',.5)
   const frozen=pose()
   tick(5)
   check(frozen===pose()&&b.firedAt===undefined,'freeze holds joints')
   g.onDeath()
   const fresh=g.bots[0].m
   if(b.spec.tier===2)check(fresh.joints.every(a=>!a.getObjectByName('phaseTwo').visible),'reset armour')
   check(fresh.joints[0]!==model.joints[0]&&fresh.eye.material!==model.eye.material,'independent retry')
   check(fresh.joints[0].children[0].geometry===model.joints[0].children[0].geometry,'cached retry')
   check(g.bots[0].command===n&&!g.bots[0].move&&!g.bots[0].rage,'retry')
   const aim=target=>{
    const eye=target.position.clone()
    eye.z+=2.4
    return g.trace(eye,eye.clone().set(0,0,-1),3).bot
   }
   const kill=bot=>g.terrainEffect({bot},'hit',9999)
   const firstFrame=g.bots[0],score=g.state.score
   check(aim(fresh)===firstFrame,'targetable on arrival')
   const waiting=m.zone.reserve.length
   kill(firstFrame);kill(firstFrame)
   check(g.state.score===score+1&&!g.bots.includes(firstFrame)&&aim(fresh)!==firstFrame,'instant kill counted once')
   if(g.bots.length>2&&m.zone.reserve.length===waiting)kill(g.bots[0])
   frame()
   check(fresh.parent&&!m.state.complete&&m.zone.reserve.length<waiting&&g.bots.length<=5&&!g.bots.some(a=>a.command),'reinforce during breakup')
   g.onDeath()
   check(!fresh.parent,'retry removed debris')
   const leader=g.bots[0],body=leader.m
   const sample=()=>body.joints.flatMap(a=>[...a.position.toArray(),...a.rotation.toArray().slice(0,3),a.scale.x]).map(x=>x.toFixed(3)).join()
   const startPose=sample()
   tick(23)
   entries.push(sample())
   check(startPose!==sample()&&body.eye.visible&&!leader.lock,'arrival in progress')
   if(n===4||n===13){
    const mid=sample()
    g.terrainEffect({bot:leader},'freeze',1.6)
    tick(95)
    check(sample()===mid,'arrival frozen')
    tick(2)
    check(leader.arrivedAt!==undefined&&sample()!==mid,'resume arrival')
   }
   tick(48)
   check(leader.arrivedAt===undefined&&!leader.lock&&leader.cd>0,'arrival before lock')
   check(body.eye.visible&&body.eye.material.color.getHex()===0xfff8da,'core visible after arrival')
   for(let i=0;g.bots.length>1&&i<15;i++)kill(g.bots[1])
   check(g.bots.length===1&&!m.zone.reserve.length,'last enemy')
   kill(leader)
   frame()
   check(!m.zone&&m.state.complete&&!g.bots.length&&body.parent,'clear during breakup')
   check(body.health.visible===false&&body.eye.visible===false&&(!body.shield||body.shield.visible===false),'defeated indicators')
   const atDeath=sample()
   tick(14)
   defeats.push(sample())
   check(body.parent&&atDeath!==sample(),'moving debris')
   tick(23)
   check(!body.parent,'debris lifetime')
  }
  return {moves,openings,patrols,shapes,motions,entries,defeats}
 })
 for(const [name,list] of Object.entries(result))assert.equal(new Set(list).size,18,name)
},{mode:''})
