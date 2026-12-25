const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const saveResult=require('./save-result.cjs')
const assert=require('node:assert/strict')
const seconds=Number(process.argv[2]||600),file=process.argv[3]||'artifacts/measurements/stress.json'
assert.ok(Number.isFinite(seconds)&&seconds>0)
const options=JSON.parse(process.env.GPU_OPTIONS||'{}')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',...options,args:[...(options.args||[]),'--enable-precise-memory-info','--js-flags=--expose-gc']})
 const errors=[]
 try{
  const page=await browser.newPage({viewport:{width:1280,height:720}})
  await page.addInitScript(()=>{Element.prototype.requestPointerLock=()=>{}})
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{
   if(m.type()==='error')errors.push(m.text().slice(0,400))
   if(m.text().startsWith('SOAK '))console.log(m.text())
  })
  await page.context().setOffline(true)
  await page.goto(pathToFileURL(process.argv[4]||'Villa.html').href+'#qa')
  await page.waitForFunction(()=>window.qa)
  await page.mouse.click(640,360)
  const result=await page.evaluate(async seconds=>{
   const {renderer,house,map,world}=qa,gl=renderer.getContext()
   const ext=gl.getExtension('WEBGL_debug_renderer_info')
   const gpu=ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)
   console.log('SOAK '+gpu)
   const round=x=>Math.round(x*10)/10
   const heap=()=>round(performance.memory.usedJSHeapSize/1e6)
   const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve))
   const intervals=[],visits=[],spikes=[]
   let reducedFrames=0
   const start=await frame()
   let t=start,nextLog=60,peakHeap=0,peakDynamic=0
   while(t-start<seconds*1000){
    const i=visits.length%6,begin=t,first=intervals.length
    if(visits.length)map.load(i,true)
    if(map.state.index!==i)throw Error('wrong sector '+i)
    const visit={i,loadMs:round(map.state.loadMs),colliders:world.colliders.len(),parts:house.parts.length}
    visits.push(visit)
    const next=(i+1)%6
    let ready=false,blasted=false
    const preparing=Promise.resolve(map.prepare(next)).then(ok=>{ready=ok})
    while(t-begin<5000&&t-start<seconds*1000){
     if(!blasted&&t-begin>1100){
      const began=performance.now(),point=house.parts[0].p.clone()
      for(const x of [-5,-3,-1,1,3,5])house.blast(point.set(x,1.4,4.38))
      visit.debris=house.dynamic.length
      visit.blastMs=round(performance.now()-began)
      visit.blastFrame=intervals.length-first
      blasted=true
     }
     const last=t
     const offset=intervals.length-first
     t=await frame()
     if(t-last>33.4)spikes.push({visit:visits.length,i,offset,ms:round(t-last),phase:offset<2?'load':!ready?'prepare':offset-visit.blastFrame<3?'blast':'play',heap:heap(),dynamic:house.dynamic.length,priorLoopMs:visit.loopMs,loopMs:round(qa.loopMs||0)})
     visit.loopMs=round(qa.loopMs||0)
     intervals.push(t-last)
     if(renderer.getPixelRatio()<1)reducedFrames++
     if(intervals.length===first+1)visit.firstFrameMs=round(t-last)
     peakDynamic=Math.max(peakDynamic,house.dynamic.length)
     if(peakDynamic>240||gl.isContextLost())throw Error('debris limit or WebGL context lost')
    }
    visit.prepared=ready
    if(t-start<seconds*1000)await preparing
    visit.fps=round((intervals.length-first)*1000/(t-begin))
    visit.heapMB=heap()
    peakHeap=Math.max(peakHeap,visit.heapMB)
    Object.assign(visit,renderer.info.memory,{programs:renderer.info.programs.length})
    if(t-start>=nextLog*1000){
     console.log('SOAK '+nextLog+'s '+visits.length+' '+JSON.stringify(visit))
     nextLog+=60
    }
   }
   intervals.sort((a,b)=>a-b)
   const percentile=p=>round(intervals[Math.ceil(intervals.length*p)-1])
   window.gc()
   return {gpu,seconds:round((t-start)/1000),frames:intervals.length,fps:round(1000*intervals.length/(t-start)),
    p95:percentile(.95),p99:percentile(.99),maxMs:percentile(1),over33:intervals.filter(ms=>ms>33.4).length,
    over50:intervals.filter(ms=>ms>50).length,reducedFrames,peakDynamic,peakSampledHeapMB:peakHeap,finalHeapMB:heap(),visits,spikes}
  },seconds)
  result.height=720
  result.requestedSeconds=seconds
  const {visits,spikes,...summary}=result
  console.log({...summary,visits:visits.length,spikes:spikes.length,errors})
  assert.deepEqual(errors,[])
  assert.ok(visits.slice(0,-1).every(v=>v.prepared))
  assert.ok(result.seconds>=seconds-.05&&result.frames>0)
  assert.ok(visits.every(v=>v.parts>0&&v.parts<=3000&&v.colliders===visits[v.i].colliders))
  if(seconds>=30)assert.ok(result.peakDynamic>=100&&visits.length>=6)
  saveResult(file,{...result,errors})
 }finally{await browser.close()}
})()
