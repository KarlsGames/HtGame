import {bossAudio} from './bossAudio'
import * as T from 'three'
import {drone} from './gear'
import {roster} from './roster'
import {formation} from './formations'
import {prepare,telegraph} from './leader'
import {arrivalTime,breakTime,breakApart} from './leaderSequence'
import {leaders as items} from './leaderGuide'
const $=id=>document.getElementById(id)
const render=new T.WebGLRenderer({antialias:true,alpha:true})
$('view').prepend(render.domElement)
const cam=new T.PerspectiveCamera(39,1,.01,100),scene=new T.Scene()
scene.add(new T.HemisphereLight(0xebf7ff,0x8897c7,2.1))
const light=new T.DirectionalLight(0xffeed6,2.5)
light.position.set(3,6,5)
scene.add(light)
const buttons=[]
let b,n=0,t=0,playing=true,last=0,cycle=-1
let context,audio,listening=false
$('sound').onclick=()=>{
 if(!context){
  context=new AudioContext()
  audio=bossAudio(context,context.destination,()=>{$('sound').textContent='音訊載入失敗'})
 }
 listening=!listening
 $('sound').setAttribute('aria-pressed',listening)
 $('sound').textContent=listening?'關閉試聽':'開啟試聽'
 if(listening){play();audio.start(n+1,b.rage)}
 else audio.stop()
}
function select(i,rage=false,repeat=false){
 if(b){scene.remove(b.m);b.m.ownPaint.dispose()}
 n=(i+18)%18
 $('practice').href='../Villa.html?practice='+(n+1)
 if(listening&&!repeat)audio.start(n+1,rage)
 const [ch,title,note,stage]=items[n]
 const spec=roster[formation(n+1,stage,false)[0]]
 const m=drone(spec,n+1)
 scene.add(m)
 b={m,spec,rage,arrivedAt:0,command:n+1,side:-1,stun:0,cold:0}
 t=0;cycle=-1
 $('num').textContent=ch+'　 /　'+spec.name
 $('title').textContent=title
 $('note').textContent=note
 $('rage').hidden=spec.tier!==2
 $('rage').textContent=rage?'切回第一階段':'切到第二階段'
 buttons.forEach((button,i)=>button.setAttribute('aria-pressed',i===n))
}
items.forEach(([ch,title],i)=>{
 const a=document.createElement('button')
 a.textContent=ch.slice(0,2)+'　'+title;a.onclick=()=>select(i)
 $('grid').append(a);buttons.push(a)
})
$('pause').onclick=()=>{playing=!playing;if(listening){if(playing)context.resume();else context.suspend()}$('pause').textContent=playing?'暫停':'繼續'}
$('rage').onclick=()=>{
 if(b.breakup)select(n,b.rage,true)
 b.rage=!b.rage
 if(listening)audio.phase(b.rage)
 b.openedAt=b.rage?t-(playing?0:.56):undefined
 $('rage').textContent=b.rage?'切回第一階段':'切到第二階段'
}
$('next').onclick=()=>select(n+1)
$('prev').onclick=()=>select(n-1)
$('arrival').onclick=()=>{select(n,b.rage);play()}
$('defeat').onclick=()=>{
 if(b.breakup)select(n,b.rage,true)
 t=6.15
 play()
}
function play(){playing=true;if(listening)context.resume();$('pause').textContent='暫停'}
function size(){
 const w=$('view').clientWidth,h=$('view').clientHeight
 render.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix()
}
window.addEventListener('resize',size)
select(0);size()
function frame(now){
 if(playing)t+=Math.min(.08,(now-last)/1000)
 last=now
 if(t>=6.15+breakTime+.32)select(n,b.rage,true)
 const slot=t<3.65?0:1,a=t-(slot?3.78:1.55)
 if(slot!==cycle){prepare(b);cycle=slot}
 const locking=a>=0&&a<b.windup
 if(listening&&locking&&!b.lock)audio.windup(b.alt)
 b.lock=locking;b.cd=b.windup-a
 if(listening&&a>=b.windup&&b.firedAt===undefined&&t<6.15)audio.fire()
 b.firedAt=a>=b.windup?t-a+b.windup:undefined
 const m=b.m
 cam.position.z=m.scale.x*Math.max(5.65,6.5/cam.aspect)
 m.rotation.set(.06,Number($('turn').value)*Math.PI/180,0)
 if(!b.breakup){
 m.ring.rotation.y=Math.sin(t*2)*.48
 m.eye.material.color.setHex(b.lock?0xfff079:0xff3939)
 if(m.shield)m.shield.visible=t%6<3
 m.health.visible=false
 telegraph(b,t)
 if(t>=6.15){b.breakup=breakApart(b);if(listening)audio.defeat()}
 }
 if(b.breakup)b.breakup(Math.min(1,(t-6.15)/breakTime))
 const label=b.breakup?'擊破':t<arrivalTime?'登場':a<0?'待機':b.lock?'蓄力':a-b.windup<.24?'出招':a-b.windup<.86?'收招':'待機'
 const msg=(b.rage?'第二階段　':'')+label+(b.breakup||t<arrivalTime?'':'　·　'+b.move)
 if($('phase').textContent!==msg)$('phase').textContent=msg
 render.render(scene,cam);requestAnimationFrame(frame)
}
frame(0)
