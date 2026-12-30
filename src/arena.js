import * as T from 'three'

export function arena(scene){
 const field=new T.Group(),marker=new T.Group(),tear=new T.Group()
 scene.add(field,marker,tear)
 field.visible=marker.visible=tear.visible=false
 const uniforms={time:{value:0},fade:{value:1},stage:{value:0},color:{value:new T.Color(0xff5a4e)}}
 const wall=new T.Mesh(new T.CylinderGeometry(1,1,3.5,96,1,true),new T.ShaderMaterial({
  uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,
  vertexShader:`varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 vUv; uniform float time,fade,stage; uniform vec3 color;
   void main(){
    vec2 p=vUv; float line;
    if(stage<.5) line=pow(1.-abs(sin((p.x*24.+p.y*8.-time*.3)*3.14159)),10.);
    else if(stage<1.5) line=pow(1.-abs(sin((p.y*13.-time*.25)*3.14159)),12.);
    else { vec2 q=vec2(p.x*48.,p.y*18.-time*.4); q.x+=mod(floor(q.y),2.)*.5; vec2 f=abs(fract(q)-.5); line=1.-smoothstep(.02,.07,abs(max(f.x*.866+f.y*.5,f.y)-.46)); }
    float edge=exp(-p.y*42.)*.55; float alpha=(.045+line*.16+edge)*fade*(1.-smoothstep(.8,1.,p.y));
    gl_FragColor=vec4(color,alpha);
   }`
 }))
 wall.position.y=1.75;field.add(wall)
 const ringMat=new T.MeshBasicMaterial({color:0xff7763,transparent:true,opacity:.85,depthWrite:false,side:T.DoubleSide})
 const ring=new T.Mesh(new T.RingGeometry(.985,1.015,96),ringMat);ring.rotation.x=-Math.PI/2;ring.position.y=.025;field.add(ring)
 const gold=new T.MeshBasicMaterial({color:0xffcf38})
 const diamond=new T.Mesh(new T.OctahedronGeometry(.38),gold);diamond.scale.y=1.5;diamond.position.y=1.5;marker.add(diamond)
 const stem=new T.Mesh(new T.CylinderGeometry(.035,.035,.8,8),gold);stem.position.y=.63;marker.add(stem)
 const markRing=new T.Mesh(new T.RingGeometry(.45,.53,48),gold);markRing.rotation.x=-Math.PI/2;markRing.position.y=.035;marker.add(markRing)
 const purple=new T.MeshBasicMaterial({color:0xa54dff,transparent:true,opacity:.9,side:T.DoubleSide})
 const dark=new T.MeshBasicMaterial({color:0x28123e,transparent:true,opacity:.78,side:T.DoubleSide})
 const shape=new T.Shape();shape.moveTo(-.8,0);shape.lineTo(-.7,2.2);shape.lineTo(-.4,1.95);shape.lineTo(-.18,2.55);shape.lineTo(.15,2.15);shape.lineTo(.46,2.48);shape.lineTo(.72,1.85);shape.lineTo(.8,0);shape.closePath()
 const crack=new T.Mesh(new T.ShapeGeometry(shape),dark);tear.add(crack)
 const lines=new T.LineLoop(new T.BufferGeometry().setFromPoints(shape.getPoints().map(p=>new T.Vector3(p.x,p.y,.015))),new T.LineBasicMaterial({color:0xc986ff}));tear.add(lines)
 const doorway=new T.Group();tear.add(doorway)
 const bar=(x,y,w,h)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),purple);m.position.set(x,y,.02);doorway.add(m)}
 bar(-.65,1,.1,2);bar(.65,1,.1,2);bar(0,2,1.4,.1)
 let fading=false,elapsed=0
 return {
  seal(zone){
   if(!zone){if(field.visible&&!fading){fading=true;elapsed=0}return}
   fading=false;uniforms.fade.value=1;field.visible=true
   field.position.set(zone.x,zone.y,zone.z);field.scale.set(zone.r,1,zone.r)
   uniforms.stage.value=zone.stage;uniforms.color.value.setHex(zone.stage===3?0xb665ff:0xff5a4e)
   ringMat.color.setHex(zone.stage===3?0xc58aff:0xff7763);ringMat.opacity=.85
  },
  guide(p){marker.visible=!!p;if(p)marker.position.copy(p)},
  get target(){return marker.visible?marker.position:null},
  rift(p,open){tear.visible=!!p;if(p)tear.position.copy(p);crack.visible=lines.visible=!open;doorway.visible=!!open},
  tick(dt){
   uniforms.time.value+=dt;diamond.rotation.y+=dt;markRing.rotation.z+=dt*.4
   if(fading){elapsed+=dt;uniforms.fade.value=Math.max(0,1-elapsed/.8);ringMat.opacity=.85*uniforms.fade.value;if(elapsed>=.8){field.visible=false;fading=false}}
  }
 }
}
