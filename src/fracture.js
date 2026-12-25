import * as T from 'three'
import R from '@dimforge/rapier3d-compat'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
export const V=(...a)=>new T.Vector3(...a)
export const villaSeed=378
let seed=villaSeed
export function rand(){return (seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296}
function cell(x,y,seeds,w,h){
 let p=[[-w,-h],[w,-h],[w,h],[-w,h]]
 for(let [a,b] of seeds){
  let u=a-x,v=b-y,k=(a+x)*u/2+(b+y)*v/2
  if(!u&&!v)continue
  if(!p.length)break
  let next=[],q=p.at(-1),d=q[0]*u+q[1]*v-k
  for(let r of p){
   let e=r[0]*u+r[1]*v-k
   if((d>0)!=(e>0))next.push([q[0]+(r[0]-q[0])*d/(d-e),q[1]+(r[1]-q[1])*d/(d-e)])
   if(e<=0)next.push(r)
   d=e;q=r
  }
  p=next
 }
 return p
}
export function structure(world,scene){
 let parts=[],dynamic=[],merged=[],dirty=true
 const stone=new T.MeshStandardMaterial({vertexColors:true,roughness:.86}),glass=new T.MeshPhongMaterial({vertexColors:true,transparent:true,opacity:.54,shininess:90,depthWrite:false,side:T.DoubleSide})
 const grain=new Uint8Array(128*128*4)
 for(let i=0;i<grain.length;i+=4){
  const n=255-Math.random()*38
  grain.set([n,n,n,255],i)
 }
 const texture=new T.DataTexture(grain,128,128)
 texture.wrapS=texture.wrapT=T.RepeatWrapping
 texture.generateMipmaps=true;texture.minFilter=T.LinearMipmapLinearFilter;texture.magFilter=T.LinearFilter
 texture.needsUpdate=true;stone.map=texture
 function piece(geo,color,type,sides=0){
  if(geo.index)geo=geo.toNonIndexed()
  geo.computeBoundingBox()
  let box=geo.boundingBox,p=box.getCenter(V()),c=new T.Color(color)
  const pos=geo.attributes.position.array,n=geo.attributes.normal.array
  const uv=new Float32Array(pos.length/3*2),cols=new Float32Array(pos.length)
  for(let i=0,j=0;i<pos.length;i+=3){
   uv[j++]=Math.abs(n[i])>.7?pos[i+2]:pos[i]
   uv[j++]=Math.abs(n[i+1])>.7?pos[i+2]:pos[i+1]
   pos[i]-=p.x;pos[i+1]-=p.y;pos[i+2]-=p.z
   let y=p.y+pos[i+1],shade=1
   if(type==='wall'||type==='detail'){
    let level=y<3.25?y:y-3.38
    shade=.72+.28*Math.min(1,Math.max(0,level*2.8))
   }
   cols[i]=c.r*shade;cols[i+1]=c.g*shade;cols[i+2]=c.b*shade
  }
  geo.boundingBox=null
  // Each prism edge starts with two triangles. Its first and last vertices span the thickness.
  if(sides){
   const hull=new Float32Array(sides*6)
   for(let i=0,j=0;i<sides;i++){
    hull.set(pos.subarray(j,j+3),i*6)
    hull.set(pos.subarray(j+15,j+18),i*6+3)
    j+=i>1?36:18
   }
   geo.userData.hull=hull
  }
  geo.setAttribute('uv',new T.BufferAttribute(uv,2))
  geo.setAttribute('color',new T.BufferAttribute(cols,3))
  const col=collider(p,geo)
  const dest=staging?staging.parts:parts
  dest.push({p,box,geo,col,type,mat:type==='glass'?glass:stone,links:[],hp:1})
 }
 function collider(p,geo){
  return world.createCollider(R.ColliderDesc.convexHull(geo.userData.hull||geo.attributes.position.array).setTranslation(p.x,p.y,p.z).setFriction(.78).setEnabled(!staging))
 }
 function panel(...args){
  const task=cells(...args)
  while(!task.next().done){/* 在同步建置時一次產生所有碎片 */}
 }
 function* cells(x,y,z,w,h,t,color,rot=0,type='wall',size=.72,triangle=false){
  let nx=Math.max(1,Math.round(w/size)),ny=Math.max(1,Math.round(h/size)),seeds=[]
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)seeds.push([(i+.12+rand()*.76)*w/nx-w/2,(j+.12+rand()*.76)*h/ny-h/2])
  const rotation=new T.Quaternion().setFromEuler(new T.Euler(...(Array.isArray(rot)?rot:[0,rot,0])))
  for(let s of seeds){
   let points=cell(...s,seeds,w/2,h/2),a=[],b=[],pos=[]
   if(triangle)for(let sign of [-1,1]){
    let poly=[]
    for(let i=0;i<points.length;i++){
     let q=points[i],r=points[(i+1)%points.length],f=([u,v])=>sign*u*2*h/w+v-h/2,d=f(q),e=f(r)
     if(d<=0)poly.push(q)
     if((d>0)!=(e>0))poly.push([q[0]+(r[0]-q[0])*d/(d-e),q[1]+(r[1]-q[1])*d/(d-e)])
    }
    points=poly
   }
   if(points.length<3)continue
   for(let [u,v] of points){
    a.push([u,v,-t/2]);b.push([u,v,t/2])
   }
   for(let i=0;i<a.length;i++){
    let j=(i+1)%a.length
    pos.push(...a[i],...a[j],...b[j],...a[i],...b[j],...b[i])
    if(i>1)pos.push(...a[0],...a[i],...a[i-1],...b[0],...b[i-1],...b[i])
   }
   let g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals()
   if(rotation.w!==1)g.applyQuaternion(rotation)
   piece(g.translate(x,y,z),color,type,a.length)
   if(staging&&staging.parts.length%12===0)yield
  }
 }
 function column(x,y,z,r,h,color,type='wall'){
  piece(new T.CylinderGeometry(r,r,h,18).translate(x,y,z),color,type)
 }
 function connect(){
  let sorted=parts.slice().sort((a,b)=>a.box.min.x-b.box.min.x)
  for(let [i,a] of sorted.entries()){
   let bb=a.box.clone().expandByScalar(.045)
   for(let j=i+1;j<sorted.length;j++){
    let b=sorted[j]
    if(b.box.min.x>bb.max.x)break
    if(bb.intersectsBox(b.box)&&a.col.contactCollider(b.col,.044)){
     a.links.push(b);b.links.push(a)
    }
   }
  }
  for(const a of parts)a.weights=a.links.map(b=>weight(a,b))
 }
 function batch(){
  if(!dirty&&!staging)return
  const listOfParts=staging?staging.parts:parts,groups=staging?staging.merged:merged
  if(!groups.length)for(let mat of [stone,glass]){
   let list=listOfParts.filter(a=>a.mat===mat)
   if(!list.length)continue
   let mesh=new T.Mesh(mergeGeometries(list.map(a=>a.geo)),mat)
   const pos=mesh.geometry.attributes.position.array
   let start=0
   for(let a of list){
    a.start=start;a.count=a.geo.attributes.position.count;start+=a.count
    for(let i=a.start*3;i<start*3;i+=3){
     pos[i]+=a.p.x;pos[i+1]+=a.p.y;pos[i+2]+=a.p.z
    }
   }
   mesh.geometry.setIndex(new T.BufferAttribute(new Uint32Array(start),1).setUsage(T.DynamicDrawUsage))
   mesh.castShadow=mat===stone;mesh.receiveShadow=true
   if(!staging)scene.add(mesh)
   groups.push({mesh,list})
  }
  for(let {mesh,list} of groups){
   let ix=mesh.geometry.index,n=0
   for(let a of list)if(!a.dead)for(let j=0;j<a.count;j++)ix.array[n++]=a.start+j
   mesh.geometry.setDrawRange(0,n);ix.needsUpdate=true
  }
  if(!staging)dirty=false
 }
 function discard(a){
  world.removeRigidBody(a.body);scene.remove(a.mesh)
  if(!a.fragment)a.geo.dispose()
 }
 let detached=0
 function release(a,origin,blast,group=[a]){
  detached+=group.length
  for(let node of group){
   node.dead=dirty=true;world.removeCollider(node.col,true)
  }
  if(group.length>1){
   const center=group.reduce((sum,n)=>sum.add(n.p),V()).multiplyScalar(1/group.length)
   const geo=mergeGeometries(group.map(n=>n.geo))
   const pos=geo.attributes.position.array
   let i=0
   for(const n of group){
    const end=i+n.geo.attributes.position.array.length
    const x=n.p.x-center.x,y=n.p.y-center.y,z=n.p.z-center.z
    for(;i<end;i+=3){pos[i]+=x;pos[i+1]+=y;pos[i+2]+=z}
   }
   a={geo,p:center,mat:a.mat,group}
  }
  spawn(a,origin,blast)
 }
 function spawn(a,origin,blast){
  let p=a.p,v=p.clone().sub(origin),d=v.length()
  let body=world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(p.x,p.y,p.z).setAngularDamping(.62).setLinearDamping(.16))
  const pos=a.geo.attributes.position.array,scale=a.group?.97:.935
  const verts=new Float32Array(pos.length)
  for(let i=0;i<pos.length;i++)verts[i]=pos[i]*scale
  world.createCollider(R.ColliderDesc.convexHull(verts).setFriction(.76).setRestitution(.12),body)
  v.normalize().multiplyScalar(blast?Math.max(2,16-d*7):.46)
  v.y+=blast?2+rand()*4:0
  body.setLinvel(v,true)
  body.setAngvel(V(rand()-.5,rand()-.5,rand()-.5).multiplyScalar(blast?15:2),true)
  const mesh=a.fragment||new T.Mesh(a.geo,a.mat)
  if(current&&a.box&&!a.fragment&&(current.fragments||0)<240){
   current.fragments=(current.fragments||0)+1
   a.fragment=mesh
  }
  mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh)
  dynamic.push(Object.assign(a,{body,mesh}))
 }
 function limit(b){
  return b.type==='roof'?7.5:b.type==='floor'?(b.p.z>4.5?2.65:4.5):b.type==='wall'?3.85:7
 }
 const isPier=a=>a.type==='wall'&&a.p.z>6
 const structural=a=>a.type==='wall'||a.type==='floor'||a.type==='roof'
 // Negative weights restart the span at a support, positive weights extend it.
 function weight(a,b){
  if(!structural(a)&&structural(b))return Infinity
  if(a.type==='roof'&&(b.type==='wall'||b.type==='floor'))return Infinity
  if(a.type==='wall'&&b.type==='floor'&&a.p.y>3.38)return Infinity
  const dy=b.p.y-a.p.y
  if(a.type==='floor'&&b.type==='wall'&&dy<0)return Infinity
  const span=Math.hypot(a.p.x-b.p.x,a.p.z-b.p.z)
  if(a.type==='wall'&&b.type==='roof'||a.type==='floor'&&b.type==='wall'&&dy>0||
     a.type!=='detail'&&b.type==='detail')return -(span+.08)
  return Math.max(.012,span-Math.max(0,dy)*.58)+Math.max(0,-dy)*1.2
 }
 function costs(skip){
  let queue=[]
  const columns=parts.filter(isPier)
  const piers=columns.filter(a=>a.p.y>2.8&&columns.every(n=>Math.abs(n.p.x-a.p.x)>.1||(!n.dead&&n!==skip)))
  for(let a of parts){
   if(a.dead||a===skip)continue
   a.cost=Infinity
   if(a.box.min.y<.055){a.cost=0;queue.push(a)}
  }
  for(let a of queue)for(let i=0;i<a.links.length;i++){
   const b=a.links[i]
   if(b.dead||b===skip||b.cost===0)continue
   if(b.type==='floor'&&b.p.z>5.78&&!piers.some(n=>Math.abs(n.p.x-b.p.x)<4.15))continue
   const w=a.weights[i],cost=w<0?-w:a.cost+w
   if(cost<b.cost-.001&&cost<limit(b)){
    b.cost=cost;queue.push(b)
   }
  }
 }
 function forecast(target){
  costs()
  const intact=parts.filter(a=>!a.dead&&isFinite(a.cost)&&a.type!=='tree'&&a.type!=='paving')
  const piers=intact.filter(isPier)
  const weak=intact.filter(a=>structural(a)&&a.cost>=limit(a)*.84)
  const cut=intact.includes(target)?target:piers.find(a=>a.p.y>1)
  if(!cut)return {piers,weak,fall:[]}
  const saved=intact.map(a=>a.cost)
  costs(cut)
  const fall=intact.filter(a=>a!==cut&&!isFinite(a.cost))
  intact.forEach((a,i)=>a.cost=saved[i])
  return {piers,weak,cut,fall}
 }
 let onCollapse
 function support(o){
  costs()
  const falling=[]
  for(let a of parts)if(!a.dead&&!isFinite(a.cost)){
   let group=[a]
   for(let n of group)for(let b of n.links){
    if(group.length>=8)break
    if(!b.dead&&!isFinite(b.cost)&&b.mat===a.mat&&b.type===a.type&&!group.includes(b)&&a.p.distanceTo(b.p)<1.85)group.push(b)
   }
   falling.push(...group)
   release(a,o,false,group)
  }
  if(falling.length)onCollapse?.(falling.filter(a=>a.type!=='tree'&&a.type!=='paving'))
 }
 function split(a,i,o){
  let q=new T.Quaternion().copy(a.body.rotation()),center=V().copy(a.body.translation())
  let velocity=V().copy(a.body.linvel())
  discard(a);dynamic.splice(i,1)
  for(let part of a.group){
   const n={p:part.p.clone().sub(a.p).applyQuaternion(q).add(center),geo:part.geo.clone().applyQuaternion(q),type:part.type,mat:part.mat}
   spawn(n,o||center,!!o)
   if(!o)n.body.setLinvel(velocity.clone().multiplyScalar(.45).add(n.p.clone().sub(center)),true)
  }
 }
 function blast(o,scale=1){
  detached=0
  const v=V()
  for(let i=dynamic.length-1;i>=0;i--){
   let a=dynamic[i],d=v.copy(a.body.translation()).sub(o).length()
   if(a.group&&d<2.7*scale)split(a,i,o)
   else if(d<.85*scale){discard(a);dynamic.splice(i,1)}
   else if(d<4*scale){
    v.normalize().multiplyScalar(19-4*d/scale);v.y+=4
    a.body.setLinvel(v,true)
   }
  }
  for(let a of parts)if(!a.dead){
   let d=a.p.distanceTo(o),radius=(a.type==='glass'?2.45:a.type==='floor'?1.14:1.54)+rand()*.42
   d/=scale
   if(d<radius+.7)a.hp-=Math.max(0,1+(radius-d)*1.55)
   if(a.hp<=0||a.box.distanceToPoint(o)<.07)release(a,o,true)
  }
  settle(o)
  return detached
 }
 function strike(points,power){
  let broken=false
  for(let [p,col] of points){
   let a=parts.find(n=>!n.dead&&n.col.handle===col.handle)
   if(!a)continue
   a.hp-=a.type==='glass'?1:power
   if(a.hp<=0){release(a,p,true);broken=true}
  }
  if(broken)settle(points[0][0])
 }
 function settle(o){
  support(o)
  if(dynamic.length>240){
   let extra=dynamic.length-240
   for(let i=0;i<dynamic.length&&extra>0;){
    let a=dynamic[i]
    if(a.body.isSleeping()||a.type==='detail'||a.type==='glass'||a.group?.[0].type==='detail'){
     discard(a);dynamic.splice(i,1);extra--
    }else i++
   }
   while(dynamic.length>240)discard(dynamic.shift())
  }
 }
 function sync(){
  if(dirty)batch()
  for(let i=dynamic.length-1;i>=0;i--){
   let a=dynamic[i]
   if(a.group){
    let vy=a.body.linvel().y
    if(dynamic.length<185&&a.lastVy < -5&&vy-a.lastVy>3.4){split(a,i);continue}
    a.lastVy=vy
   }
  }
  for(let a of dynamic){
   a.mesh.position.copy(a.body.translation());a.mesh.quaternion.copy(a.body.rotation())
  }
 }
 // One reusable mesh and graph per fixed landmark. Only active/staged zones own colliders.
 const templates=[]
 let current,staging,pending
 function link(list,id){
  const links=new Uint16Array(Uint8Array.from(atob(COAST_LINKS[id]),c=>c.charCodeAt(0)).buffer)
  let j=0
  for(const a of list){
   for(let n=links[j++];n>0;n--)a.links.push(list[links[j++]])
   a.weights=a.links.map(b=>weight(a,b))
  }
 }
 function cancel(){
  if(!pending)return
  for(const a of pending.parts)if(a.col){world.removeCollider(a.col,false);a.col=null}
  if(!templates[pending.id])for(const {mesh} of pending.merged)mesh.geometry.dispose()
  pending.resolve(false);pending=null
 }
 function prepare(id,build){
  if(pending?.id===id)return pending.promise
  cancel()
  if(current?.id===id||typeof COAST_LINKS==='undefined')return Promise.resolve(true)
  const savedZone=templates[id]
  const job=pending=savedZone?{...savedZone}:{id,seed:villaSeed,after:villaSeed,parts:[],merged:[]}
  job.promise=new Promise(resolve=>job.resolve=resolve)
  function* generate(){
   if(savedZone){
    for(let i=0;i<job.parts.length;i++){
     const a=job.parts[i]
     a.col=collider(a.p,a.geo)
     if(i%24===23)yield
    }
    return
   }
   const tasks=[]
   build({panel:(...args)=>tasks.push(cells(...args)),column:(...args)=>tasks.push(args)})
   for(const task of tasks){
    if(Array.isArray(task))column(...task)
    else yield* task
   }
   yield
   link(job.parts,id)
   yield
   batch()
  }
  const steps=generate()
  function slice(){
   if(pending!==job)return
   const saved=seed,end=performance.now()+2
   staging=job;seed=job.after
   try{
    do{
     if(steps.next().done){job.ready=true;job.resolve(true);return}
    }while(performance.now()<end)
   }catch(e){cancel();console.error(e);return}
   finally{job.after=seed;seed=saved;staging=null}
   requestAnimationFrame(slice)
  }
  requestAnimationFrame(slice)
  return job.promise
 }
 function load(build,mask,sectorSeed,id){
  const staged=pending?.ready&&pending.id===id&&pending.seed===sectorSeed
  const cached=staged?pending:templates[id]?.seed===sectorSeed?templates[id]:null
  if(staged)pending=null
  else cancel()
  for(const a of dynamic)discard(a)
  for(const a of parts){
   if(!a.dead)world.removeCollider(a.col,false)
   a.col=a.mesh=a.body=null
  }
  for(const {mesh} of merged){scene.remove(mesh);if(!current)mesh.geometry.dispose()}
  parts.length=dynamic.length=merged.length=0
  dirty=true;seed=sectorSeed
  if(cached){
   current=templates[id]??={id,seed:sectorSeed,after:cached.after,parts:cached.parts,merged:cached.merged}
   seed=current.after
   current.parts.forEach((a,i)=>{
    a.dead=!!(mask?.[i>>3]&(1<<(i&7)));a.hp=1
    if(staged){
     if(a.dead){world.removeCollider(a.col,false);a.col=null}
     else a.col.setEnabled(true)
    }else if(!a.dead)a.col=collider(a.p,a.geo)
    parts.push(a)
   })
   for(const entry of current.merged){merged.push(entry);scene.add(entry.mesh)}
   batch()
   return
  }
  build()
  const graph=typeof COAST_LINKS!=='undefined'&&sectorSeed===villaSeed&&COAST_LINKS[id]
  if(graph)link(parts,id)
  else connect()
  if(mask)parts.forEach((a,i)=>{
   if(mask[i>>3]&(1<<(i&7))){a.dead=true;world.removeCollider(a.col,false)}
  })
  batch()
  current=graph?templates[id]={id,seed:sectorSeed,after:seed,parts:parts.slice(),merged:merged.slice()}:null
 }
 return {panel,column,connect,batch,blast,sync,parts,dynamic,support,piece,strike,forecast,load,prepare,set onCollapse(fn){onCollapse=fn}}
}
