import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeGeometries,mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

const charcoal=0x19232b, rubber=0x11191e, cloth=0x465861,plate=0x344451,orange=0xd76b2b,edge=0x70848a,light=0xffc472
const vec=(...args)=>new T.Vector3(...args)
function assembly(group,material){
 const pieces=[]
 function add(geo,tint,x,y,z){
  if(geo.index)geo=geo.toNonIndexed()
  geo.deleteAttribute('uv')
  const c=new T.Color(tint),colors=new Float32Array(geo.attributes.position.count*3)
  for(let i=0;i<colors.length;i+=3)c.toArray(colors,i)
  geo.setAttribute('color',new T.BufferAttribute(colors,3))
  pieces.push(geo.translate(x,y,z))
 }
 function pad(c,x,y,z,w,h,d,r=.01,angle=0){
  add(new RoundedBoxGeometry(w,h,d,2,r).rotateZ(angle),c,x,y,z)
 }
 function round(c,x,y,z,w,h,d,n=28){
  add(new T.SphereGeometry(1,n,n/2).scale(w,h,d),c,x,y,z)
 }
 function link(c,a,b,r,end=r){
  let dir=b.clone().sub(a),mid=a.clone().lerp(b,.5)
  let q=new T.Quaternion().setFromUnitVectors(vec(0,1,0),dir.normalize())
  add(new T.CylinderGeometry(end,r,a.distanceTo(b),24,3).applyQuaternion(q),c,...mid.toArray())
 }
 function finish(){
  const mesh=new T.Mesh(mergeVertices(mergeGeometries(pieces),.000001),material)
  mesh.castShadow=mesh.receiveShadow=true
  group.add(mesh)
 }
 return {add,pad,round,link,finish}
}

export function soldier(){
 const g=new T.Group(),legs=[],knees=[]
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.67,metalness:.11})
 const {add,pad,round,link,finish}=assembly(g,mat)
 // Fitted vest, neck seal and webbing
 round(cloth,0,1.122,0,.267,.371,.187,40)
 round(charcoal,0,.901,0,.258,.145,.171)
 pad(plate,0,1.22,-.036,.475,.46,.326,.09)
 link(rubber,vec(0,1.365,0),vec(0,1.538,0),.158,.126)
 link(charcoal,vec(0,1.38,0),vec(0,1.46,0),.187,.17)
 pad(rubber,0,.945,0,.531,.083,.387,.039)
 pad(edge,0,.947,-.201,.112,.063,.024)
 // Curved helmet shell with a rolled rim, rear retention rail and visor
 const profile=[[.187,0],[.201,.006],[.204,.016],[.202,.036],[.193,.071],[.18,.098],[.159,.122],[.128,.142],[.086,.157],[.042,.164],[0,.166]]
 const curve=new T.SplineCurve(profile.map(p=>new T.Vector2(...p)))
 round(charcoal,0,1.585,0,.163,.181,.164,36)
 add(new T.LatheGeometry(curve.getPoints(24),56).scale(1,1,1.08),plate,0,1.64,0)
 add(new T.TorusGeometry(.198,.009,10,56).rotateX(Math.PI/2).scale(1,1,1.08),rubber,0,1.649,0)
 round(0x0b3645,0,1.606,-.079,.174,.067,.137,36)
 pad(charcoal,0,1.605,.161,.228,.071,.047,.019)
 pad(orange,0,1.605,.187,.135,.018,.009,.004)
 pad(rubber,0,1.682,-.208,.089,.066,.025)
 pad(edge,0,1.683,-.226,.046,.027,.012)
 // Backpack, recessed channels, ID stripe and utility pouches
 pad(charcoal,0,1.198,.171,.431,.483,.183,.059)
 pad(plate,0,1.242,.251,.349,.292,.088,.036)
 pad(rubber,0,1.317,.295,.29,.068,.016)
 pad(orange,0,1.317,.306,.268,.045,.009,.004)
 for(let y of [1.165,1.202,1.239])pad(charcoal,0,y,.295,.224,.016,.016,.006)
 for(let x of [-.142,0,.142]){
  pad(0x334149,x,1.014,.257,.129,.163,.097,.022)
  pad(cloth,x,1.047,.302,.129,.071,.031,.014)
  pad(rubber,x,1.018,.323,.033,.062,.014,.005)
  pad(edge,x,1.022,.331,.021,.017,.006,.002)
 }
 for(let s of [-1,1]){
  for(let z of [-.059,.032,.118]){
   pad(0x536470,s*(.188-.21*Math.abs(z)),1.719-Math.abs(z)*.43,z,.029,.04,.052,.008)
  }
  link(rubber,vec(s*.14,1.568,.013),vec(s*.194,1.568,.013),.083)
  link(plate,vec(s*.194,1.568,.013),vec(s*.209,1.568,.013),.07,.058)
  link(orange,vec(s*.209,1.568,.013),vec(s*.214,1.568,.013),.039)
  pad(charcoal,s*.186,1.291,0,.068,.342,.347,.028,-s*.09)
  pad(edge,s*.181,1.322,.247,.03,.075,.025)
  pad(light,s*.105,1.317,.312,.019,.044,.006,.002,-.32)
  pad(plate,s*.255,.931,.036,.092,.149,.198,.027)
  const shoulder=vec(s*.271,1.314,-.014),elbow=vec(s*.339,1.142,-.255)
  const wrist=s<0?vec(.244,1.351,-.5):vec(.343,1.353,-.14)
  link(cloth,shoulder,elbow,.115,.087)
  round(orange,s*.288,1.315,-.047,.128,.153,.156,36)
  pad(plate,s*.406,1.318,-.048,.031,.114,.139,.014)
  pad(light,s*.423,1.324,-.048,.008,.026,.106,.003)
  round(plate,...elbow.toArray(),.098,.094,.099)
  link(cloth,elbow,wrist,.084,.063)
  link(rubber,elbow.clone().lerp(wrist,.77),wrist,.073,.068)
  round(charcoal,...wrist.toArray(),.079,.088,.078,24)
  const hip=new T.Group(),knee=new T.Group()
  hip.position.set(s*.13,.87,0);knee.position.y=-.414;hip.add(knee);g.add(hip)
  legs.push(hip);knees.push(knee)
  const thigh=assembly(hip,mat),shin=assembly(knee,mat)
  thigh.link(cloth,vec(0,-.015,0),vec(0,-.411,0),.126,.098)
  thigh.round(cloth,0,-.097,0,.128,.164,.137)
  thigh.pad(plate,s*.099,-.215,.015,.081,.18,.173,.028)
  thigh.pad(charcoal,s*.137,-.18,.015,.027,.062,.17)
  thigh.link(charcoal,vec(0,-.301,0),vec(0,-.34,0),.117,.115)
  thigh.finish()
  shin.round(rubber,0,0,0,.103,.108,.109)
  shin.pad(plate,0,-.012,-.098,.174,.161,.063,.029)
  shin.link(cloth,vec(0,-.038,0),vec(0,-.347,0),.104,.079)
  shin.round(cloth,0,-.152,.035,.099,.159,.085)
  shin.link(rubber,vec(0,-.226,0),vec(0,-.34,0),.101,.094)
  shin.pad(charcoal,0,-.366,-.044,.193,.139,.312,.052)
  shin.pad(rubber,0,-.42,-.044,.201,.049,.326,.018)
  for(let j=0;j<5;j++)shin.pad(0x252e35,0,-.444,-.163+j*.06,.177,.017,.033,.005)
  shin.finish()
 }
 finish()
 return {g,legs,knees}
}
