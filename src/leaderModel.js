import * as T from 'three'

const colors=[0,0xffb928,0x33e4e4,0xff5232,0xff7197,0x58afff,0xffde57,0x5fffe8,0x7ae8a0,0xff9b16,0x92afff,0xffef81,0xec84ff,0x85deff,0xff692f,0xff4670,0xffd781,0xc568ff,0x98ffcb]
const dark=0x162431,steel=0x415673,ivory=0xfff0ce
export function leaderModel(n,{id,tier},{part,box,tube}){
 const g=new T.Group(),c=colors[n],big=tier===2
 const gem=(parent,color,x,y,z,w,h,d)=>{
  const mesh=part(parent,new T.OctahedronGeometry(1),color,x,y,z)
  mesh.scale.set(w,h,d)
  return mesh
 }
 function joint(x,y,z){
  const arm=new T.Group()
  arm.position.set(x,y,z)
  g.add(arm)
  return arm
 }
 const hoop=(parent,color,x,y,z,r,w)=>part(parent,new T.TorusGeometry(r,w,6,32),color,x,y,z,true)
 const sides=[-1,1]
 // The luminous core stays at the centre of the original damage sphere.
 const shell=part(g,new T.IcosahedronGeometry(.48,0),dark,0,0,0)
 shell.scale.set(n===2||n===3?1.6:1,n===11||n===16?1.38:1,1)
 for(const s of sides){
  gem(g,c,.28*s,.08,.16,.26,.34,.28).rotation.z=-s*.48
  box(g,steel,.27*s,-.16,.28,.24,.13,.21).rotation.z=.42*s
 }
 tube(g,dark,0,0,.39,.24,.19)
 hoop(g,c,0,0,.5,.195,.026)
 g.eye=tube(g,0xff2520,0,0,.51,.116,.05,true)
 g.ring=hoop(g,c,0,0,-.28,big?.76:.58,.021)
 if(id===8||id===14){
  g.shield=part(g,new T.IcosahedronGeometry(.9,1),0x68dfff,0,0,0,true)
  // Keep the front wireframe junction off the core during the arrival flash.
  g.shield.rotation.y=.36
  Object.assign(g.shield.material,{wireframe:true,transparent:true,opacity:.32,depthWrite:false})
 }
 g.health=box(g,c,0,1.36,.04,.84,.045,.05,true)
 g.scale.setScalar(big?2.42:1.36)

 if(n===4||n===17){
  const count=n===4?7:4
  for(let i=0;i<count;i++){
   const petal=joint(0,0,-.21)
   if(n===4){
    gem(petal,i%2?ivory:c,0,.74,0,.26,.55,.14)
    gem(petal,0xab164e,0,.64,.1,.12,.32,.07)
   }else{
    box(petal,steel,0,.69,0,.13,.68,.16)
    gem(petal,c,0,1.01,0,.22,.37,.19)
    hoop(petal,ivory,0,.99,.14,.13,.022)
   }
  }
 }else if(n===11||n===13){
  const hub=joint(0,0,-.31)
  if(n===11){
   box(g,ivory,0,.66,0,.34,.62,.4)
   box(g,0xc03734,0,.65,0,.36,.18,.42)
   tube(g,c,0,.99,0,.19,.45,true)
   for(const s of sides){
    box(hub,dark,.83*s,0,0,1.1,.22,.2)
    box(hub,c,.93*s,0,.12,.9,.09,.06,true)
   }
  }else for(let i=0;i<3;i++){
   const a=i*2*Math.PI/3
   gem(hub,c,.86*Math.cos(a),.86*Math.sin(a),0,.66,.23,.13).rotation.z=a+.27
  }
 }else for(const s of sides){
  const a=joint(.36*s,0,-.04)
  switch(n){
   case 1:
    box(a,c,.59*s,0,0,1.26,.19,.19)
    for(let j=0;j<3;j++)box(a,dark,(.32+j*.34)*s,0,.104,.14,.2,.04).rotation.z=-.36
    box(a,ivory,1.16*s,0,0,.11,.34,.26,true)
    break
   case 2:
    gem(a,c,.54*s,0,0,.95,.37,.19)
    gem(a,ivory,.92*s,-.15,0,.43,.14,.1).rotation.z=-.54*s
    break
   case 3:
    box(a,dark,.48*s,0,0,.89,.57,.65)
    box(a,c,.5*s,.28,0,.92,.1,.72)
    for(let i=0;i<3;i++)tube(a,i===1?ivory:c,(.21+.27*i)*s,0,.34,.095,.08,true)
    break
   case 5:
    box(a,steel,.32*s,-.08,.04,.4,.72,.45)
    gem(a,c,.5*s,.12,.38,.19,.72,.29).rotation.z=-.26*s
    gem(a,ivory,.5*s,-.46,.3,.12,.37,.1)
    break
   case 6:
    for(const k of sides){
     const wing=gem(a,k>0?c:0xf58b24,.61*s,.31*k,0,.81,.18,.12)
     wing.rotation.z=.49*s*k
    }
    hoop(a,ivory,.38*s,0,.1,.18,.034)
    break
   case 7:
    for(const k of sides)box(a,c,.56*s,k*.22,0,1.17,.105,.19,true)
    box(a,steel,.83*s,0,0,.28,.64,.29)
    box(a,ivory,.83*s,0,.16,.12,.41,.03,true)
    break
   case 8:
    tube(a,steel,.44*s,0,0,.36,.68)
    hoop(a,c,.44*s,0,.36,.285,.067)
    tube(a,dark,.44*s,0,.36,.21,.1)
    box(a,c,.75*s,-.38,0,.12,.65,.19)
    box(a,ivory,.61*s,-.67,0,.33,.12,.22)
    break
   case 9:
    box(a,steel,.54*s,.19,0,1.2,.23,.35)
    box(a,c,.54*s,.33,0,1.19,.12,.4)
    for(const k of sides)box(a,dark,(.88+.12*k)*s,-.12,0,.05,.65,.08)
    box(a,c,.88*s,-.6,0,.52,.45,.46)
    box(a,dark,.88*s,-.8,0,.58,.13,.52)
    break
   case 10:
    box(a,steel,.27*s,-.18,0,.65,.19,.24)
    for(const k of sides){
     box(a,c,.54*s,.39*k,0,.15,.82,.17)
     gem(a,ivory,.54*s,.81*k,0,.14,.22,.13)
    }
    break
   case 12:
    box(a,dark,.44*s,0,0,.72,.86,.15).rotation.z=.785
    box(a,c,.44*s,0,.09,.61,.75,.06,true).rotation.z=.785
    gem(a,0x6e5bae,.44*s,0,.19,.33,.45,.09)
    break
   case 14:
    for(let j=0;j<3;j++){
     box(a,steel,(.19+.37*j)*s,0,0,.34,.35,.43)
     box(a,c,(.19+.37*j)*s,.19,0,.34,.08,.46)
     tube(a,ivory,(.19+.37*j)*s,0,.22,.072,.08,true)
    }
    break
   case 15:
    gem(a,dark,.44*s,0,0,.36,.87,.32)
    gem(a,c,.46*s,0,.19,.23,1.08,.19)
    gem(a,ivory,.46*s,.08,.34,.055,.78,.09)
    break
   case 16:
    box(a,steel,.41*s,0,0,.77,1.16,.56)
    for(const k of sides)box(a,ivory,(.4+.25*k)*s,.67,0,.23,.29,.55)
    box(a,dark,.41*s,0,.3,.57,.82,.12)
    for(let j=-1;j<=1;j++)tube(a,c,.41*s,j*.24,.36,.091,.09,true)
    break
   case 18:
    gem(a,steel,.59*s,0,0,.87,.29,.48)
    gem(a,c,.62*s,.08,.21,.81,.12,.35)
    box(a,ivory,1.07*s,.19,-.19,.1,.54,.39).rotation.z=-.35*s
    break
  }
 }
 if(big)for(const arm of g.children.filter(child=>child.isGroup)){
  const extra=new T.Group(),s=Math.sign(arm.position.x)
  extra.name='phaseTwo'
  extra.visible=false
  arm.add(extra)
  if(n===1){
   box(extra,dark,.54*s,0,0,1.14,.18,.16)
   for(let i=0;i<3;i++)box(extra,c,(.24+.34*i)*s,0,.09,.17,.18,.04,true).rotation.z=.34
  }else if(n===6){
   gem(extra,ivory,.65*s,0,0,.82,.15,.12)
   gem(extra,c,.69*s,0,.09,.59,.075,.08)
  }else if(n===9){
   extra.position.set(.88*s,-.82,0)
   box(extra,steel,0,-.18,0,.29,.4,.3)
   box(extra,c,0,-.42,0,.71,.19,.57)
   for(const k of sides)box(extra,ivory,.25*k,-.53,0,.12,.12,.48,true)
  }else if(n===15){
   gem(extra,c,0,-.61,0,.16,.87,.17)
   gem(extra,ivory,0,-.69,.11,.06,.63,.08)
  }else{
   gem(extra,ivory,0,.79,0,.15,.42,.11)
   hoop(extra,c,0,.79,.13,.19,.038)
  }
 }
 return g
}

// Animate cloned joints in local space. World movement and collision stay with the AI.
export function articulate(b,time,charge){
 const {m,command:n}=b
 const stopped=b.cold>time||b.stun>time
 if(stopped){
  b.firedAt=undefined
  if(b.cold>time)return
 }
 const age=time-(b.firedAt??-10)
 const follow=age<.86?Math.cos(age/.86*Math.PI/2):0
 const kick=follow*Math.sin(age*12)
 const power=stopped?0:Math.max(charge,follow)
 const t=stopped?0:time-(b.poseDelay||0)
 const wave=Math.sin(t*3)
 if(b.rage)b.openedAt??=time
 else b.openedAt=undefined
 const spread=b.rage?Math.sin(Math.min(1,(time-b.openedAt)/.55)*Math.PI/2):0
 const rage=.17*spread
 const alt=b.alt?-1:1
 for(let i=0;i<m.joints.length;i++){
  const a=m.joints[i],s=i?1:-1
  const r=a.rotation
  if(b.spec.tier===2){
   const extra=a.getObjectByName('phaseTwo')
   extra.visible=spread>0
   extra.scale.setScalar(spread)
   if(n===1)extra.rotation.z=-s*spread*(.84+.25*power)
   if(n===6)extra.rotation.y=s*(.4*wave-.84*power)
   if(n===9)extra.rotation.z=-s*.36*kick
   if(n===15)extra.rotation.z=s*spread*(.92+.35*power)
   if(n===17)extra.rotation.z=spread*Math.PI/4
  }
  switch(n){
   case 1:r.z=s*(.48+.06*wave-(.54+rage)*power*alt);r.y=s*.3*kick;break
   case 2:r.z=s*(.16*Math.sin(t*4+s)+.52*power)+.29*kick;break
   case 3:r.x=-.83*power+.2*kick;r.y=s*(.15+.13*wave);break
   case 4:r.z=i*2*Math.PI/7+.14*t+.65*power;r.x=.44+.08*wave-.7*power+.32*kick;break
   case 5:r.y=-s*(.12+1.21*power);r.z=-s*(.29+.04*wave-.25*power);break
   case 6:r.y=s*(.24+.18*Math.sin(t*12)+(.8+rage)*power*alt);r.z=s*(.19+.22*kick);break
   case 7:r.z=s*(.11*wave+.58*power);r.y=-s*.36*follow*Math.sin(age*35);break
   case 8:r.z=s*(.11*wave+.52*power);r.x=-.47*power+.19*kick;break
   case 9:r.z=s*(.08*wave+(.73+rage)*power-.62*kick)*(b.alt?1+s*.3:1);break
   case 10:r.z=s*(.04*wave-.45*power+.19*follow*Math.sin(21*age));break
   case 11:r.z=.57*t+power*2.8;r.y=.25*wave;break
   case 12:r.y=s*(.62+.32*wave-.89*power);r.z=s*(.24*wave+.37*kick);break
   case 13:r.z=-2*t-4*power;r.x=.58*power+.28*kick;break
   case 14:r.z=.32+.12*wave+.58*power+s*.37*kick;break
   case 15:r.x=-alt*(1.23+rage)*power;r.z=s*(.42+.05*wave-.5*power);break
   case 16:r.y=-s*(.08+.06*wave+.94*power);r.x=.28*kick;break
   case 17:r.z=i*Math.PI/2+.28*t+alt*power*1.57+spread*Math.PI/4;r.x=.65+.1*wave-.75*power;break
   case 18:r.y=s*(.31+.09*wave+.92*power);r.z=-s*(.22+.51*kick);break
  }
 }
}
