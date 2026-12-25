const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const saveResult=require('./save-result.cjs')
const {pathToFileURL}=require('node:url')
const file=process.argv[2]||'Villa.html'
;(async()=>{
 const options=JSON.parse(process.env.GPU_OPTIONS||'{}')
 const browser=await chromium.launch({channel:'chrome',...options,args:[...(options.args||[]),'--enable-precise-memory-info','--js-flags=--expose-gc','--enable-unsafe-swiftshader']})
 try{
  const height=Number(process.argv[4]||720)
  const page=await browser.newPage({viewport:{width:Math.round(height*16/9),height}})
  const errors=[]
  // Older comparison builds predate the QA guard.
  await page.addInitScript(()=>{Element.prototype.requestPointerLock=()=>{}})
  page.on('pageerror',e=>errors.push(e.message))
  await page.context().setOffline(true)
  await page.goto(pathToFileURL(file).href+'#qa')
  await page.waitForFunction(()=>window.qa)
  await page.mouse.click(640,360)
  const result=await page.evaluate(async()=>{
   const {map,renderer,house,game}=qa,gl=renderer.getContext()
   const ext=gl.getExtension('WEBGL_debug_renderer_info')
   const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve))
   const round=x=>Math.round(x*10)/10
   async function sample(){
    const intervals=[],calls=[]
    let start=await frame(),last=start
    for(let i=0;i<120;i++){
     const t=await frame()
     intervals.push(t-last);last=t;calls.push(renderer.info.render.calls)
    }
    intervals.sort((a,b)=>a-b)
    return {fps:round(120000/(last-start)),p95:round(intervals[113]),over33:intervals.filter(x=>x>33.4).length,calls:Math.round(calls.reduce((a,b)=>a+b)/120)}
   }
   const result={gpu:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),cold:[round(map.state.loadMs)],repeat:[],gap:[],prefetch:[],firstFrame:[]}
   for(let i=0;i<60;i++)await frame()
   result.road=await sample()
   for(const [j,i] of [1,2,3,4,5,0,1,0,1,0,1,0,1,0,1].entries()){
    if(j<5){
     const start=await frame()
     let last=start,max=0,done=false,ready=0
     Promise.resolve(map.prepare?.(i)).then(()=>{ready=performance.now();done=true})
     while(!done||last-start<1000){
      const now=await frame()
      max=Math.max(max,now-last);last=now
     }
     result.prefetch.push({ms:round(ready-start),maxFrame:round(max)})
    }
    const t=await frame()
    map.load(i)
    const ms=round(map.state.loadMs)
    if(j<5)result.cold.push(ms)
    if(j>=7)result.repeat.push(ms)
    if(j<5)result.firstFrame.push(round((await frame())-t))
    else await frame()
    result.gap.push(round((await frame())-t))
    await frame()
   }
   game.clearEnemies()
   for(let i=0;i<95;i++)await frame()
   result.villa=await sample()
   const center=house.parts[0].p.clone()
   for(const x of [-5,-3,-1,1,3,5])house.blast(center.set(x,1.4,4.38))
   result.debris=house.dynamic.length
   result.collapse=await sample()
   window.gc()
   result.heapMB=round(performance.memory.usedJSHeapSize/1e6)
   return result
  })
  result.height=height
  console.log(JSON.stringify(result))
  assert.deepEqual(errors,[])
  assert.ok(result.debris>=100&&result.debris<=240&&result.repeat.length===8)
  const output=process.argv[3]||'artifacts/measurements/perf.json'
  saveResult(output,result)
 }finally{await browser.close()}
})()
