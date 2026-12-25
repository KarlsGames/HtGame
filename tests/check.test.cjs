const arcade=require('./arcade.cjs')
arcade(async(page,log)=>{
 console.log(await page.evaluate(()=>{
let h=qa.house;h.support(h.parts[0].p)
return [h.dynamic.length,h.dynamic.slice(0,12).map(a=>[a.type,...a.p.toArray().map(v=>+v.toFixed(1)),a.links.length])]
}))
await page.mouse.click(490,310)
await page.keyboard.press('v')
await page.evaluate(()=>{qa.move(2.26,.86,9,0,-.1);qa.step(1/60);qa.fire();for(let i=0;i<80;i++)qa.step(1/60)})
await log();await page.screenshot({path:'artifacts/screenshots/hole.jpg'})
await page.keyboard.down('w')
console.log(await page.evaluate(()=>{for(let i=0;i<90;i++)qa.step(1/60);return qa.state}))
await page.keyboard.up('w')
await page.screenshot({path:'artifacts/screenshots/inside.jpg'})
},{compact:true})
