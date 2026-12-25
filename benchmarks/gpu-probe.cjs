const {chromium}=require('playwright-core')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const args=process.argv.slice(2)
 const browser=await chromium.launch({channel:'chrome',args})
 try{
  const page=await browser.newPage()
  await page.context().setOffline(true)
  await page.goto(pathToFileURL('Villa.html').href+'#qa')
  await page.waitForFunction(()=>window.qa,null,{timeout:10000})
  const gpu=await page.evaluate(()=>{
   const gl=qa.renderer.getContext()
   const ext=gl.getExtension('WEBGL_debug_renderer_info')
   return ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)
  })
  console.log(JSON.stringify({args,gpu}))
  if(!/RX 9060 XT/i.test(gpu))process.exitCode=1
 }finally{await browser.close()}
})()
