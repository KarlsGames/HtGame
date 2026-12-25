const arcade=require('./arcade.cjs')
arcade(async page=>{
 await page.keyboard.down('Tab')
 await page.screenshot({path:'artifacts/screenshots/guide.jpg'})
 await page.keyboard.up('Tab')
 console.log(await page.evaluate(()=>{
  const g=qa.game,seen=new Set(),out=[]
  for(let wave=1;wave<=9;wave++){
   let list=[...g.bots]
   for(let b of list){
    seen.add(b.id);b.cd=.01
    if(b.spec.tier===2)b.hp=b.max*.45
   }
   for(let i=0;i<115;i++)g.tick(1/60)
   out.push([g.state.wave,list.map(b=>b.spec.name),g.bots.length,list.some(b=>b.rage)])
   if(wave===9)break
   for(let b of [...g.bots])g.shock(b.m.position,1)
   for(let n=0;n<25&&g.bots.length;n++)g.shock(g.bots[0].m.position,.96)
   if(g.bots.length)throw Error('wave blocked')
   for(let i=0;i<425;i++)g.tick(1/60)
  }
  return [out,seen.size,document.getElementById('bossName').textContent]
 }))
 await page.screenshot({path:'artifacts/screenshots/boss.jpg'})
 await page.keyboard.press('b')
 console.log(await page.evaluate(()=>[qa.game.state,qa.game.bots.length]))
})
