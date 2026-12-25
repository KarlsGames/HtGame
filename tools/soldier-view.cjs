const {chromium}=require('playwright-core')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:1050,height:680}})
 await page.context().setOffline(true)
 await page.goto(require('url').pathToFileURL(process.cwd()+'/Villa.html').href+'#qa')
 await page.waitForFunction(()=>window.qa)
 await page.screenshot({path:'artifacts/screenshots/soldier-game.jpg'})
 const preview=require('esbuild').buildSync({stdin:{resolveDir:process.cwd(),contents:`
 import * as T from 'three'
 import {soldier} from './src/soldier'
 import {weapon} from './src/art'
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1.5,1.5,.97,-.97,.1,30),r=new T.WebGLRenderer({antialias:true})
 r.setSize(1050,680)
 document.body.replaceChildren(r.domElement);scene.background=new T.Color(0xadc1c9)
 document.body.style.margin='0'
 camera.position.set(0,.95,5)
 scene.add(new T.HemisphereLight(0xffffff,0xbfcadb,1.9))
 const sun=new T.DirectionalLight(0xffefd9,2.6);sun.position.set(4,6,4);scene.add(sun)
 for(let [i,rot] of [[-1,.25],[0,Math.PI+.35],[1,1.3]]){
  const {g}=soldier()
  g.rotation.y=rot;g.position.set(i*.99,.03,0)
  if(i===0){const w=weapon();w.position.set(.328,1.52,-.13);g.add(w)}
  scene.add(g)
 }
 r.render(scene,camera)
 `},bundle:true,write:false}).outputFiles[0].text
 await page.goto('about:blank')
 await page.addScriptTag({content:preview})
 await page.screenshot({path:'artifacts/screenshots/soldier.jpg'})
 }finally{await browser.close()}
})()
