import * as T from 'three'
import {rand} from './fracture'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
export function landscape(scene){
 scene.fog=new T.FogExp2(0xd8edf4,.013)
 scene.background=new T.Color(0xb4e3fa)
 const horizon={value:new T.Color()},zenith={value:new T.Color()}
 let sky=new T.Mesh(new T.SphereGeometry(180,40,24),new T.ShaderMaterial({uniforms:{horizon,zenith},side:T.BackSide,depthWrite:false,vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 d;uniform vec3 horizon,zenith;void main(){vec3 n=normalize(d);float sun=pow(max(0.,dot(n,normalize(vec3(-.7,.48,-.55)))),24.);gl_FragColor=vec4(mix(horizon,zenith,smoothstep(0.,.68,n.y))+.38*sun,1.);
 #include <colorspace_fragment>
 }`}))
 scene.add(sky)
 scene.add(new T.HemisphereLight(0xfffaff,0xc7ad94,1.53))
 let sun=new T.DirectionalLight(0xffe3b5,2.22)
 sun.position.set(16,21,11);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-19,right:19,top:19,bottom:-19,near:.1,far:65})
 sun.shadow.mapSize.set(1536,1536);sun.shadow.bias=-.00024;sun.shadow.normalBias=.022
 scene.add(sun,sun.target)
 const geos=[]
 function add(g,x,y,z,c){
  if(g.index)g=g.toNonIndexed()
  g.deleteAttribute('uv');g.translate(x,y,z)
  let col=new T.Color(c),arr=[]
  for(let i=0;i<g.attributes.position.count;i++)arr.push(col.r,col.g,col.b)
  g.setAttribute('color',new T.Float32BufferAttribute(arr,3));geos.push(g)
 }
 add(new T.PlaneGeometry(250,250).rotateX(-Math.PI/2),0,-.55,0,0x369eae)
 for(let i=0;i<65;i++){
  let a=i*2.4,d=58+rand()*32,h=3+rand()*14
  if(Math.abs(Math.cos(a)*d)>32)add(new T.IcosahedronGeometry(1,0).scale(14,h,15),Math.sin(a)*d,-1,Math.cos(a)*d,0x648493)
 }
 for(let i=0;i<54;i++){
  let a=i*2.4,r=23+rand()*6,h=3+rand()*8,x=r*Math.sin(a),z=r*Math.cos(a)
  if(Math.abs(z)<17||Math.abs(x)<12&&z<0)continue
  add(new T.CylinderGeometry(.18,.26,h*.5,6),x,h*.25,z,0x655040)
  for(let k=0;k<3;k++)add(new T.IcosahedronGeometry(1,0).scale(h*(.133-k*.019),h*.186,h*(.133-k*.019)),x,h*(.46+k*.215),z,[0x224b40,0x27634b,0x427a4a][k])
 }
 let floor=new T.Mesh(new T.BoxGeometry(288,1,48),new T.MeshStandardMaterial({color:0x89a853}))
 floor.position.y=-.51;floor.receiveShadow=true;scene.add(floor)
 const grass=new T.InstancedMesh(new T.ConeGeometry(1,1,3,1,true),new T.MeshLambertMaterial(),18000)
 const blade=new T.Object3D(),tint=new T.Color()
 grass.count=0;grass.receiveShadow=true;scene.add(grass)
 for(let i=0;i<18000;i++){
  let x=rand()*48-24,z=rand()*48-24
  if(Math.abs(z-12)<2.5||Math.abs(x)<8&&Math.abs(z)<5.4||Math.abs(x)<1.68&&z>0)continue
  const r=.024+rand()*.046
  blade.scale.set(r,.06+rand()*.14,r);blade.rotation.z=rand()-.5
  blade.position.set(x,0,z);blade.updateMatrix()
  grass.setMatrixAt(grass.count,blade.matrix)
  grass.setColorAt(grass.count++,tint.setHex([0xb6bf57,0x729137,0x608531,0x99ae47][i%4]))
 }
 for(let i=0;i<5;i++)add(new T.BoxGeometry(3,.02,1.05),0,0,5.1+i*1.1,0xe0ceb2)
 const road=new T.Group();scene.add(road)
 box(road,0x46505c,0,0,12,288,.024,5)
 for(let z of [9.7,14.3])box(road,0xf1dfc0,0,.016,z,288,.012,.12)
 for(let i=-36;i<36;i++)add(new T.BoxGeometry(1.85,.01,.13),i*4,.023,12,0xffca56)
 let env=new T.Mesh(mergeGeometries(geos),new T.MeshLambertMaterial({vertexColors:true}));env.receiveShadow=true;env.castShadow=true;scene.add(env)
 const sea=new T.Mesh(new T.PlaneGeometry(1200,1200).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:0x238e9e}))
 sea.position.y=-.55;scene.add(sea)
 const cliffs=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshLambertMaterial({color:0x537d82}),72)
 for(let i=0;i<cliffs.count;i++){
  const angle=i*2.4,r=83+13*Math.sin(i*7)
  const x=r*Math.cos(angle),z=r*Math.sin(angle)
  // Leave the southern approach and both east-west approaches clear at campaign scale.
  const shoreZ=Math.abs(x)>40&&z> -22&&z<67?(z<20?-25:70):z
  cliffs.setMatrixAt(i,new T.Matrix4().makeScale(12,9+7*Math.sin(i*5),10).setPosition(Math.abs(x)<40&&z>0?40*Math.sign(x):x,-2,shoreZ))
 }
 scene.add(cliffs)
 const rain=new T.Group();scene.add(rain)
 const drops=[]
 for(let i=0;i<1050;i++){let x=rand()*48-24,y=rand()*22,z=rand()*48-24;drops.push(x,y,z,x-.06,y+.42,z)}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(drops,3))
 rain.add(new T.LineSegments(geo,new T.LineBasicMaterial({color:0xb2daff,transparent:true,opacity:.47})))
 return {set(i,expanded=false){
  sea.visible=cliffs.visible=i===0||expanded
  sun.target.position.set(0,0,0);sun.position.set(16,21,11)
  sky.position.set(0,0,0);rain.position.set(0,0,0)
  cliffs.scale.setScalar(expanded?1.75:1)
  env.visible=floor.visible=road.visible=grass.visible=!sea.visible
  const n=Math.floor(i/2)
  rain.visible=n===2
  floor.position.x=road.position.x=(2.5-i)*48
  horizon.value.setHex([0xebf8ff,0xffb77a,0x465677][n]);zenith.value.setHex([0x428edb,0x703d72,0x08142d][n])
  scene.fog.color.copy(horizon.value);scene.children.find(o=>o.isHemisphereLight).intensity=[1.53,1.25,.8][n]
  sun.color.setHex([0xffe3b5,0xff983c,0x96bcff][n]);sun.intensity=[2.22,2.6,1.45][n]
 },tick(t,p){
  if(sea.visible){
   sky.position.copy(p)
   if(sun.target.position.distanceToSquared(p)>16){
    sun.target.position.copy(p)
    sun.position.set(p.x+16,p.y+21,p.z+11)
   }
   rain.position.x=p.x;rain.position.z=p.z
  }
  if(rain.visible){rain.position.y=(sea.visible?p.y:0)-(t*12%7);sun.intensity=t%11<.13?5:1.45}
 }}
}
function mesh(parent,g,c,x,y,z){
 const m=new T.Mesh(g,new T.MeshStandardMaterial({color:c,roughness:.63}))
 m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m
}
const box=(p,c,x,y,z,w,h,d)=>mesh(p,new T.BoxGeometry(w,h,d),c,x,y,z)
const oval=(p,c,x,y,z,w,h,d)=>mesh(p,new T.SphereGeometry(1,18,12).scale(w,h,d),c,x,y,z)
export function weapon(){
 let g=new T.Group(),black=0x222931,steel=0x49565b,green=0x516039
 function tube(z,r,l,c,y=0,x=0,end=r){return mesh(g,new T.CylinderGeometry(r,end,l,32).rotateX(Math.PI/2),c,x,y,z)}
 tube(0,.106,1.33,green)
 tube(.68,.165,.25,black,0,0,.106)
 for(let z of [-.66,-.57,-.31,.09,.32,.53,.78])tube(z,z>.7?.17:.115,.046,black)
 for(let z of [-.49,-.45,.21])tube(z,.108,.021,0xffaa21)
 tube(-.69,.092,.055,steel);tube(-.79,.044,.17,green);tube(-.965,.014,.24,green,0,0,.09)
 box(g,black,0,.115,-.21,.091,.11,.25)
 tube(-.18,.052,.34,steel,.185)
 tube(.01,.062,.07,black,.185);tube(.047,.048,.01,0x1f808b,.185)
 for(let i=0;i<6;i++)tube(-.27+i*.027,.055,.012,black,.185)
 for(let z of [-.38,.035]){
  box(g,black,0,-.164,z,.063,.17,.072)
  oval(g,0x3b3530,0,-.143,z,.081,.086,.096)
 }
 for(let side of [-1,1])for(let z of [-.57,-.31,.09,.53])oval(g,steel,side*.11,0,z,.012,.018,.018)
 const pieces=g.children.map(m=>{
  const geo=m.geometry.translate(...m.position.toArray())
  const colors=new Float32Array(geo.attributes.position.count*3)
  for(let i=0;i<colors.length;i+=3)m.material.color.toArray(colors,i)
  geo.setAttribute('color',new T.BufferAttribute(colors,3))
  return geo
 })
 const gun=new T.Mesh(mergeGeometries(pieces),new T.MeshStandardMaterial({vertexColors:true,roughness:.63}))
 gun.castShadow=true
 return g.clear().add(gun)
}
export {soldier} from './soldier'
