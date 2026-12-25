const arcade=require('./arcade.cjs')
arcade(async page=>{
 await page.mouse.click(490,310)
await page.keyboard.down('Shift');await page.keyboard.down('w')
console.log(await page.evaluate(()=>{qa.step(1/60);qa.step(1/60);return qa.state}))
await page.keyboard.press('Space')
console.log(await page.evaluate(()=>{for(let i=0;i<20;i++)qa.step(1/60);return qa.state}))
await page.keyboard.up('w');await page.keyboard.up('Shift')
console.log(await page.evaluate(()=>{
let h=qa.house;qa.move(8,.87,17,.44,.095)
const result=[]
function blow(x,z){
let start=performance.now()
h.blast(h.parts[0].p.clone().set(x,1.13,z))
let elapsed=performance.now()-start
for(let i=0;i<8;i++){qa.step(1/60);h.sync()}
result.push([elapsed.toFixed(1),h.dynamic.length,h.parts.filter(a=>!a.dead&&a.p.y>3&&a.type!=='tree').length])
}
for(let z of [6.35])for(let x of [-3.53,3.53])blow(x,z)
for(let z of [4.38,-4.38])for(let x=-6.6;x<7;x+=2.2)blow(x,z)
for(let x of [-6.88,6.88,-2,4])for(let z=-2.5;z<3;z+=2.5)blow(x,z)
let start=performance.now()
for(let i=0;i<130;i++){qa.step(1/60);h.sync()}
return [result,(performance.now()-start)/130,h.parts.filter(a=>!a.dead&&a.p.y>3&&a.type!=='tree').slice(0,3).map(a=>[a.type,a.p])]
}))
await page.screenshot({path:'artifacts/screenshots/collapse.jpg'})
},{compact:true})
