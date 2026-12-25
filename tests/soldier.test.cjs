const js=require('esbuild').buildSync({stdin:{contents:"export {soldier} from './src/art.js'",resolveDir:process.cwd()},platform:'browser',format:'cjs',bundle:true,write:false}).outputFiles[0].text
const obj={}
new Function('module','require',js)(obj,require)
const {g,legs}=obj.exports.soldier()
g.updateMatrixWorld()
let meshes=0,faces=0,edges=new Set(),vertices=new Map()
g.traverse(m=>{
 if(!m.geometry)return
 meshes++
 const geo=m.geometry,p=geo.attributes.position,ix=geo.index
 const ids=Array.from({length:p.count},(_,i)=>{
  let v=m.position.clone().fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld)
  if(!Number.isFinite(v.length()))throw Error('invalid point')
  let key=v.toArray().map(x=>Math.round(x*1e6)).join(',')
  if(!vertices.has(key))vertices.set(key,vertices.size)
  return vertices.get(key)
 })
 for(let i=0;i<(ix?.count??p.count);i+=3){
  const [a,b,c]=[i,i+1,i+2].map(n=>ids[ix?ix.getX(n):n])
  if(a===b||a===c||b===c)continue
  faces++
  for(let [v,w] of [[a,b],[b,c],[c,a]])edges.add(Math.min(v,w)+':'+Math.max(v,w))
 }
})
console.log({meshes,vertices:vertices.size,edges:edges.size,faces,legs:legs.length})
