const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
require('./arcade.cjs')(async page=>{
 // Step only the hangar clock, sampling its WebGL canvas before the browser clears it.
 await page.addInitScript(()=>{window.requestAnimationFrame=callback=>{window.renderNext=callback}})
 await page.goto(pathToFileURL('artifacts/boss-hangar.html').href+'#qa')
 const result=await page.evaluate(()=>{
  const by=id=>document.getElementById(id)
  by('turn').value='0'
  const canvas=document.querySelector('canvas')
  const surface=document.createElement('canvas')
  surface.width=surface.height=9
  const ctx=surface.getContext('2d',{willReadFrequently:true})
  let ms=0
  const draw=(dt=80)=>window.renderNext(ms+=dt)
  function count(arriving=false){
   ctx.drawImage(canvas,Math.floor(canvas.width/2)-4,Math.floor(canvas.height/2)-4,9,9,0,0,9,9)
   const data=ctx.getImageData(0,0,9,9).data
   let visible=0
   for(let i=0;i<324;i+=4){
    const white=data[i+1]>230&&data[i+2]>192
    const red=data[i+1]<90&&data[i+2]<90
    if(data[i]>240&&(white||arriving&&red))visible++
   }
   return visible
  }
  const result=[]
  for(const button of by('grid').children){
   button.click()
   if(new URL(by('practice').href).search!=='?practice='+(result.length+1))throw Error('practice link')
   for(let i=0;i<58;i++){
    draw(20)
    if(count(true)<70)throw Error(button.textContent+' core obscured at '+(i+1)*20+'ms')
   }
   const row=[button.textContent,count()]
   if(!by('phase').textContent.includes('待機'))throw Error('arrival time')
   if(!by('rage').hidden){
    by('rage').click()
    draw()
    row.push(count())
   }
   by('defeat').click()
   draw()
   if(!by('phase').textContent.includes('擊破'))throw Error('breakup')
   by('arrival').click()
   draw()
   if(!by('phase').textContent.includes('登場'))throw Error('replay')
   result.push(row)
  }
  return result
 })
 assert.equal(result.length,18)
 assert.equal(result.filter(row=>row.length===3).length,5)
 for(const [name,...samples] of result)assert.ok(samples.every(x=>x>=70),name+' '+samples)
 console.log(result)
 const preview=await page.evaluate(async()=>{
  const notes=[],start=AudioBufferSourceNode.prototype.start
  let tracks=0
  AudioBufferSourceNode.prototype.start=function(...args){
   if(this.loop)tracks++
   if(this.buffer.duration>28)notes.push(Math.round(this.playbackRate.value*100))
   return start.apply(this,args)
  }
  const by=id=>document.getElementById(id)
  by('grid').firstChild.click()
  by('sound').click()
  for(let i=0;(!tracks||!notes.length)&&i<250;i++)await new Promise(r=>setTimeout(r,10))
  let ms=100000
  const draw=()=>window.renderNext(ms+=80)
  for(let i=0;i<69;i++)draw()
  for(let i=0;i<2;i++){by('defeat').click();draw()}
  by('rage').click()
  draw()
  await new Promise(resolve=>setTimeout(resolve,50))
  return {tracks,notes}
 })
 assert.deepEqual(preview,{tracks:1,notes:[100,136,122,85,72,122,78,78,148]})
},{mode:''})
