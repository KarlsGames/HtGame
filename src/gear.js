import * as T from 'three'
import {weapon} from './art'
import {leaderModel} from './leaderModel'
export const names=['火箭筒','步槍','霰彈槍','跳彈槍','磁軌槍','榴彈炮','黏彈槍','冷凍槍','重力槍','奇點炮']
export const colors=[0xffb245,0xffcf60,0xff8242,0x71ff97,0xf654ef,0xe4bd55,0xff4848,0x59dcff,0x3cf4cf,0xa270ff]
const ink=0x192532,gray=0x45505c
function part(g,geo,c,x,y,z,lit=false){
 let m=new T.Mesh(geo,lit?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c}))
 g.add(m);m.position.set(x,y,z);m.castShadow=!lit;return m
}
const box=(g,c,x,y,z,w,h,d,l)=>part(g,new T.BoxGeometry(w,h,d),c,x,y,z,l)
const tube=(g,c,x,y,z,r,h,l)=>part(g,new T.CylinderGeometry(r,r,h,16).rotateX(Math.PI/2),c,x,y,z,l)
export function gear(i){
 if(!i)return weapon()
 const g=new T.Group(),c=colors[i],len=[0,.54,.65,.42,.78,.32,.36,.38,.46,.5][i]
 box(g,ink,0,0,.025,.141,.15,.58)
 box(g,gray,0,.04,-.1,.17,.095,.39)
 box(g,ink,0,-.11,-.07,.095,.23,.13).rotation.x=-.23
 box(g,0x372d29,0,-.125,-.32,.14,.12,.17)
 for(let x of [-.086,.086])box(g,c,x,.041,-.1,.011,.023,.3,true)
 if(i===1||i===2||i===4){
  for(let x of i===1?[0]:[-.041,.041]){
   tube(g,ink,x,0,-.23-len/2,.038,len)
   tube(g,gray,x,0,-.2-len,.044,.095)
  }
  if(i===2)box(g,0xa15428,0,-.028,-.46,.171,.111,.28)
  else {tube(g,ink,0,.145,-.08,.061,.28);tube(g,c,0,.145,.066,.044,.015,true)}
  if(i===4)for(let j=0;j<6;j++)box(g,c,0,.04,-.4-j*.09,.166,.033,.025,true)
 }else{
  tube(g,gray,0,0,-.24-len/2,.112,len)
  for(let j=0;j<4;j++)tube(g,c,0,0,-.28-len*j/4,.118,.021,true)
  tube(g,ink,0,0,-.24-len,.13,.077)
  if(i===5||i===6)part(g,new T.CylinderGeometry(.146,.146,.24,12).rotateZ(Math.PI/2),i===5?0x646932:0x933f33,0,-.085,-.2)
  if(i===7)for(let x of [-.11,.11])tube(g,c,x,.077,-.14,.043,.32,true)
  if(i>=8)for(let a=0;a<3;a++){
   let x=Math.cos(a*2.094)*.14,y=Math.sin(a*2.094)*.14
   box(g,ink,x,y,-.29-len,.065,.065,.36);box(g,c,x,y,-.48-len,.064,.064,.06,true)
  }
 }
 return g
}
// Each actor owns its eye or barrel paint. Other materials and geometry live with the template.
const templates=new Map()
function instance(key,build){
 if(!templates.has(key))templates.set(key,build(key))
 const model=templates.get(key),g=model.clone()
 for(const name of ['eye','health','ring','shield']){
  if(model[name])g[name]=g.children[model.children.indexOf(model[name])]
 }
 const paint=g.eye||g.children[0]
 g.ownPaint=paint.material=paint.material.clone()
 return g
}
export function drone(spec,chapter){
 if(!chapter)return instance(spec,makeDrone)
 const m=instance('leader'+chapter,()=>leaderModel(chapter,spec,{part,box,tube}))
 m.joints=m.children.filter(child=>child.isGroup)
 return m
}
export const prop=med=>instance(med,makeProp)
function makeDrone({id,tier,color}){
 const g=new T.Group()
 box(g,ink,0,0,0,.76,.32,.6)
 box(g,color,0,.12,0,.68,.19,.55)
 g.eye=tube(g,0xff2520,0,0,.317,.112,.067,true)
 for(let x of [-.52,.52]){
  box(g,gray,x,0,0,.35,.14,.22)
  part(g,new T.TorusGeometry(.254,.047,6,18).rotateX(Math.PI/2),ink,x,.075,0)
  part(g,new T.CylinderGeometry(.214,.214,.022,12),color,x,.082,0,true)
  if([1,6,9,11,13,15].includes(id))box(g,color,x*1.27,.04,-.12,.16,.095,.97).rotation.y=-x*.95
  if([2,7,9,12,14].includes(id)){
   tube(g,gray,x,-.16,.14,.116,.64)
   tube(g,color,x,-.16,.475,.083,.05,true)
  }
  if([8,12,14].includes(id))box(g,color,x*.63,0,.36,.27,.58,.13).rotation.z=-x*.36
  if([6,11].includes(id))part(g,new T.ConeGeometry(.099,.78,5).rotateX(Math.PI/2),color,x,0,.53,true)
 }
 if(id===16){
  box(g,gray,0,-.12,-.42,.95,.75,.22)
  tube(g,ink,0,0,.65,.16,.8);tube(g,color,0,0,1.06,.12,.06,true)
 }
 if(id===17){
  for(let x of [-.56,.56]){
   box(g,ink,x,-.38,0,.3,.35,1.1)
   for(let z of [-.38,-.12,.14,.4])part(g,new T.CylinderGeometry(.14,.14,.32,12).rotateZ(Math.PI/2),gray,x,-.4,z)
  }
  box(g,color,0,.35,0,.7,.5,.65);tube(g,ink,0,.2,.6,.14,.75)
 }
 if(id===3)tube(g,color,0,-.2,.5,.067,1.2,true)
 if(id===4||id===7)part(g,new T.IcosahedronGeometry(.23,1),color,0,-.29,0,true)
 if(id===5||id===10){
  box(g,color,0,.42,0,.38,.09,.09,true);box(g,color,0,.42,0,.09,.38,.09,true)
 }
 if(tier){
  g.ring=part(g,new T.TorusGeometry(tier===2?.84:.56,.027,6,32),color,0,0,-.28,true)
  if(id===8||id===14){
   g.shield=part(g,new T.IcosahedronGeometry(.9,1),color,0,0,0,true)
   Object.assign(g.shield.material,{wireframe:true,transparent:true,opacity:.32,depthWrite:false})
  }
 }
 if(tier===2)for(let i=0;i<id-9;i++){
  let a=i*2*Math.PI/(id-9)
  box(g,color,.85*Math.sin(a),.85*Math.cos(a),-.27,.14,.32,.19).rotation.z=-a
 }
 box(g,ink,0,-.202,.12,.225,.13,.56)
 g.health=box(g,tier?color:0xff483c,0,tier===2?1.15:tier||id===5?.76:.42,0,.76,.048,.06,true)
 g.scale.setScalar(tier===2?2.42:tier?1.36:id===4?.77:1)
 return g
}
function makeProp(med){
 const g=new T.Group()
 if(med){
  box(g,0x176451,0,0,0,1,.84,.77)
  box(g,0xdde8db,0,.39,0,1.08,.18,.83)
  for(let z of [-.39,.39]){
   box(g,0x68ffbb,0,0,z,.48,.126,.03,true);box(g,0x68ffbb,0,0,z,.126,.48,.03,true)
  }
  part(g,new T.TorusGeometry(.65,.024,6,32).rotateX(Math.PI/2),0x52ffa8,0,-.4,0,true)
 }else{
  part(g,new T.CylinderGeometry(.39,.39,1.06,20),0xcb3522,0,0,0)
  for(let y of [-.49,-.25,.25,.49])part(g,new T.CylinderGeometry(.409,.409,.056,20),Math.abs(y)>.4?ink:0xffbd43,0,y,0)
  for(let z of [-.4,.4])box(g,0xffd368,0,0,z,.23,.23,.024).rotation.z=.785
 }
 return g
}
