const fs=require('fs')
const shell=fs.readFileSync('src/shell.html','utf8')
const notices=['LICENSE','THIRD_PARTY_NOTICES.txt'].map(file=>fs.readFileSync(file,'utf8')).join('\n')
const banner={js:'/*!\n'+notices+'\n*/'}
const options={entryPoints:['src/main.js'],bundle:true,minify:true,format:'iife',target:'es2020',legalComments:'inline',banner}
const build=require('esbuild').buildSync
const mode=(process.argv[2]||'both').toLowerCase()
if(!['full','web','both'].includes(mode))throw Error('node build.cjs [full|web|both]')
// Bake the fixed seed's contact graph once, preserving neighbor order for collapse.
async function bundle(){
 const source=build({stdin:{contents:"export {default as R} from '@dimforge/rapier3d-compat'; export {Scene} from 'three'; export {structure,villaSeed} from './fracture'; export {villa} from './villa'; export {landmark} from './landmarks'",resolveDir:require('node:path').join(__dirname,'src')},bundle:true,platform:'browser',format:'cjs',write:false}).outputFiles[0].text
 const mod={}
 new Function('module','require',source)(mod,require)
 const {structure,villaSeed,villa,landmark}=mod.exports
 const {R,Scene}=mod.exports
 await R.init()
 const w=new R.World({x:0,y:-15,z:0})
 const h=structure(w,new Scene())
 const graphs=[]
 for(let i=0;i<6;i++){
  h.load(()=>i===1?villa(h):landmark(h,i),null,villaSeed)
  const ids=new Map(h.parts.map((p,j)=>[p,j]))
  const data=new Uint16Array(h.parts.flatMap(p=>[p.links.length,...p.links.map(n=>ids.get(n))]))
  graphs.push(Buffer.from(data.buffer).toString('base64'))
 }
 w.free()
 options.define={COAST_LINKS:JSON.stringify(graphs)}
if(mode!=='web'){
 const hangar=build({...options,entryPoints:['src/hangar.js'],loader:{'.mp3':'binary'},write:false}).outputFiles[0].text
 fs.mkdirSync('artifacts',{recursive:true})
 fs.writeFileSync('artifacts/boss-hangar.html',fs.readFileSync('src/hangar.html','utf8').replace('/*code*/',()=>hangar.replace(/<\/script/gi,'<\\/script')))
 const code=build({...options,loader:{'.mp3':'binary'},write:false}).outputFiles[0].text
 fs.writeFileSync('Villa.html',shell.replace('/*code*/',()=>code.replace(/<\/script/gi,'<\\/script')))
}
if(mode!=='full'){
 build({...options,outdir:'web',loader:{'.mp3':'file'},assetNames:'audio/[name]-[hash]'})
 fs.writeFileSync('web/index.html',shell.replace('<script>/*code*/</script>','<script src="./main.js"></script>'))
}
}
bundle().catch(e=>{console.error(e);process.exitCode=1})
