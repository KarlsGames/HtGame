export const arrivalTime=1.15,breakTime=.6
const {sin,cos,PI}=Math
const clamp=x=>Math.max(0,Math.min(1,x))

// Only the moving parts deploy. The target is hittable at its true position from frame zero.
export function arrive(b,time){
 const {m,command:n}=b
 const t=clamp((time-b.arrivedAt)/arrivalTime)
 const u=1-t*t*(3-2*t),beat=sin(PI*t)
 m.ring.scale.setScalar(1+.32*beat)
 m.eye.scale.setScalar(1+.38*beat)
 for(let i=0;i<m.joints.length;i++){
  const arm=m.joints[i],r=arm.rotation,s=i?1:-1
  switch(n){
   case 1:r.z+=(s*1.53-r.z)*u-s*.18*sin(PI*t*2)*beat;break
   case 2:r.z+=s*.78*sin(t*2*PI+s*.8)*u;break
   case 3:r.y+=s*1.42*u;r.x-=.35*beat;break
   case 4:r.x+=(1.04-r.x)*clamp(1-1.5*t+i*.07);r.z+=2.2*u;break
   case 5:r.z+=s*1.23*u;r.y-=s*.8*beat;break
   case 6:r.y+=s*(1.28*u+.46*beat*sin(t*t*28));break
   case 7:r.z+=s*.92*u;r.y+=s*.46*sin(PI*3*t)*beat;break
   case 8:r.z-=s*1.45*clamp(1-1.6*t+.4*i);break
   case 9:r.z+=s*(1.1*u-.48*beat*beat);break
   case 10:r.z+=s*.54*cos(t*PI*5)*u;break
   case 11:r.z-=2*PI*u;break
   case 12:r.y+=s*1.52*clamp(1-1.7*t+.48*i);r.z+=s*.37*beat;break
   case 13:r.z+=2*PI*u;r.x+=.9*u;break
   case 14:r.z+=s*.94*u+.24*sin(3*PI*t)*beat;break
   case 15:r.z+=s*.91*u;r.x-=s*.92*beat;break
   case 16:arm.position.y=-.76*clamp(1-2.75*t);r.x+=1.31*u;r.y+=s*.6*beat;break
   case 17:r.z-=PI*u;r.x+=(1.04-r.x)*u;break
   case 18:r.y+=s*1.18*u;r.z-=s*.93*beat;break
  }
 }
 if(t===1){
  b.arrivedAt=undefined
  b.pulseUntil=time+.16
 }
}

// Keep the defeated model as a visual effect only. Never recolour shared template materials.
export function breakApart(b){
 const {m,command:n}=b
 for(const child of m.children)child.visible=child===m.ring||child.isGroup===true
 const parts=m.joints.map(a=>({p:a.position.clone(),r:a.rotation.clone(),arm:a}))
 m.ownPaint.color.copy(m.ring.material.color)
 m.ownPaint.transparent=true
 m.ownPaint.depthWrite=false
 m.ownPaint.needsUpdate=true
 const sparks=Array.from({length:12},()=>{
  const spark=m.eye.clone()
  spark.visible=true
  m.add(spark)
  return spark
 })
 const echo=n===10?m.ring.clone():null
 if(echo)m.add(echo)
 return t=>{
  const fade=1-t*t,arc=sin(PI*t)
  m.ownPaint.opacity=fade
  m.ring.visible=t<.72
  m.ring.scale.setScalar(n===17?Math.abs(1-3*t):1+t*.82)
  if(echo){
   echo.visible=t>.22&&t<.96
   echo.scale.setScalar(.35+(t-.22)*1.48)
  }
  for(let i=0;i<parts.length;i++){
   const {p,r,arm}=parts[i],s=i?1:-1,angle=i*2*PI/parts.length
   const pos=arm.position.copy(p),rot=arm.rotation.copy(r)
   arm.scale.setScalar(fade)
   switch(n){
    case 1:rot.z-=s*2.3*t;pos.y-=1.7*t*t;break
    case 2:rot.z+=s*3*t;pos.x+=s*t;pos.y+=.62*arc-.45*t;break
    case 3:rot.x+=1.55*t;pos.x+=s*1.48*t;pos.y-=.45*t;break
    case 4:{
     const step=clamp(1.45*t-i*.07)
     pos.x+=step*cos(angle)*1.3;pos.y+=step*sin(angle)-1.6*step*step;rot.y+=step*4
     break
    }
    case 5:pos.x+=s*.85*t;pos.y+=1.15*t;rot.z-=s*4*t;break
    case 6:rot.y+=s*5*t;rot.z-=s*PI*t;pos.y-=1.25*t*t;break
    case 7:pos.x+=s*(t+.12*sin(22*t));rot.z+=s*t*1.34;break
    case 8:pos.y-=2*t*t;rot.x+=s*.79*t;break
    case 9:pos.y-=t<.42?5*t*t:.88-.28*Math.abs(sin((t-.42)*9))*fade;rot.z+=s*.72*clamp(t*3);break
    case 10:rot.z+=s*sin(19*t)*.6;pos.x+=s*.93*t;break
    case 11:rot.z+=PI*t;arm.scale.y*=1-t;pos.y-=t;break
    case 12:rot.y+=s*6*t;pos.x+=s*1.8*t;pos.y+=s*.44*t;break
    case 13:rot.z-=9*t;arm.scale.setScalar((1-t)**2);break
    case 14:rot.z-=s*t*1.9;pos.y-=2*clamp(t-i/3)**2;break
    case 15:rot.z+=s*2.8*t;pos.x-=s*2.2*t;pos.y+=s*.68*t;break
    case 16:arm.scale.y*=1-t;pos.y-=t*.85;rot.z-=s*.49*t;break
    case 17:rot.z+=t*PI;arm.scale.setScalar(fade*Math.abs(1-2.85*t));break
    case 18:pos.x+=s*t;pos.y+=1.6*t*t;rot.z+=s*.58*t;break
   }
  }
  sparks.forEach((spark,i)=>{
   const a=i*PI/6,s=i%2?1:-1,d=.42+t*(1.05+i%3*.22)
   let x=d*cos(a),y=d*sin(a)
   switch(n){
    case 1:y-=t*t;break
    case 2:x=s*(.86+d*.6);y=.6*arc+.28*sin(a)-t*t;break
    case 3:y*=.24;break
    case 4:x=cos(a+t)*d;y=sin(a+t)*d-t*t;break
    case 5:y=Math.abs(y)+t*.44;break
    case 6:x=cos(a-t*4)*d;y=sin(a-t*4)*d*.6-t*t;break
    case 7:y=.2*sin(i*4+t*17)+x*.4;break
    case 8:y-=1.3*t*t;x*=.52;break
    case 9:y=t<.42?-t*2:-.84+Math.abs(y)*sin((t-.42)*5);break
    case 10:y*=.61;break
    case 11:x*=.29;y+=t;break
    case 12:y=s*x;break
    case 13:x=cos(a-6*t)*d*fade;y=sin(a-6*t)*d*fade;break
    case 14:y=.72*x-t*t;break
    case 15:y=x*(i%2?-.5:.5);break
    case 16:x*=.8;y-=1.62*t*t;break
    case 17:x*=Math.abs(1-3*t)*fade;y*=Math.abs(1-3*t)*fade;break
    case 18:x=s*(.87+t*.76);y+=1.3*t*t;break
   }
   spark.position.set(x,y,.2*cos(a*3))
   spark.scale.set(.4*fade,(n===5||n===11||n===18?1.65:.6)*fade,.48*fade)
  })
 }
}
