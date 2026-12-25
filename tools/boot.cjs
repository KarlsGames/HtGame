const {chromium}=require('playwright-core')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:980,height:620}})
 page.on('console',m=>console.log(m.text().slice(0,800)))
 page.on('pageerror',e=>console.log(e.stack.slice(0,1400)))
 await page.addInitScript(()=>{console.error=e=>console.log(e.stack||e)})
 await page.goto(require('url').pathToFileURL(process.cwd()+'/Villa.html').href+'#qa')
 await page.waitForTimeout(1500)
 console.log(await page.evaluate(()=>[!!window.qa,document.getElementById('hint').innerText]))
 }finally{await browser.close()}
})()
