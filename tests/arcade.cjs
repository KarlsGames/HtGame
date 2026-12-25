const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')

const {basename}=require('node:path')

const mockGamepad=xbox=>{
 const vibrations=window.vibrations=[]
 const vibrationActuator={playEffect:async(type,params)=>vibrations.push(params),reset:async()=>{}}
 const pad=window.pad=xbox?{
  mapping:'standard',index:0,id:'Xbox',connected:true,axes:[.08,.05,.04,-.09],
  buttons:Array.from({length:17},()=>({pressed:false,value:0})),vibrationActuator
 }:{vibrationActuator}
 Object.defineProperty(navigator,'getGamepads',{value:()=>pad.connected===false?[]:[pad]})
}

const audioProbe=()=>{
 let meter
 const orig=AudioNode.prototype.connect
 AudioNode.prototype.connect=function(dest,...a){
  if(dest instanceof AudioDestinationNode){
   meter=this.context.createAnalyser()
   meter.fftSize=8192
   orig.call(this,meter)
  }
  return orig.call(this,dest,...a)
 }
 window.level=()=>{let arr=new Float32Array(meter.fftSize);meter.getFloatTimeDomainData(arr);return Math.max(...arr.map(Math.abs))}
 }

module.exports=async function game(run,{mode='arcade',audio=false,compact=false,xbox=false,args=[]}={}){
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader',...args]})
 let page
 try{
  const viewport=compact?{width:980,height:620}:{width:mode==='arcade'?1152:1280,height:720}
  page=await browser.newPage({viewport})
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,700))})
  page.on('framenavigated',frame=>{
   if(frame===page.mainFrame()&&new URL(frame.url()).hash!=='#qa')errors.push('Missing #qa in '+frame.url())
  })
  await page.context().setOffline(true)
  await page.addInitScript(()=>{
   Element.prototype.requestPointerLock=()=>console.error('Unexpected requestPointerLock in #qa')
   document.addEventListener('pointerlockchange',()=>{
    if(document.pointerLockElement)console.error('Pointer locked in #qa')
   })
  })
  if(xbox||audio)await page.addInitScript(mockGamepad,xbox)
  if(audio)await page.addInitScript(audioProbe)
  await page.goto(pathToFileURL('Villa.html').href+(mode?'?'+mode:'')+'#qa')
  await page.waitForFunction(()=>window.qa)
  if(!compact&&!xbox)await page.mouse.click(viewport.width/2,viewport.height/2)
  const log=async()=>console.log(await page.evaluate(()=>[qa.state,qa.renderer.info.render.calls,qa.house.parts.length]))
  await run(page,log)
  assert.equal(await page.evaluate(()=>document.pointerLockElement),null)
  assert.deepEqual(errors,[])
 }catch(error){
  const path='artifacts/screenshots/'+basename(process.argv[1],'.test.cjs')+'-failed.jpg'
  if(page)await page.screenshot({path,timeout:5000}).catch(console.error)
  throw error
 }finally{await browser.close()}
}
