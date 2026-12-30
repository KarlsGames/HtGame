import {bossAudio,decodeAudio} from './bossAudio'
import bank from '../audio/sfx/bank.mp3'
import warning from '../audio/sfx/warning.mp3'
import climax from '../audio/sfx/climax.mp3'
import medal from '../audio/sfx/medal.mp3'
import clips from '../audio/sfx/bank.json'
import speech from '../audio/voice/radio.mp3'
import lines from '../audio/voice/radio.json'
import * as T from 'three'
import {colors} from './gear'
const shots=[
 ['jet',1.4,.88,1],['shot',1.05,.62,.32],['shot',.68,1,1.18],['zap',1.39,.58,.36],
 ['zap',.63,.93,1.03],['stone',.72,.93,.85],['click',.81,.9,.35],['zap',1.77,.38,.15],
 ['jet',1.92,.49,.47],['jet',.86,.87,1.05]
]
export function feedback({eye,right,scene,camera,puff,pad,enclosure=()=>0}){
 let context,buffer,master,enabled=true,motion=matchMedia('(prefers-reduced-motion: reduce)').matches?.25:1
 let boss,alerts=0,active=0,last={},pulse=0,vel=0,kick=0,shudder=0,phase=0,life=0,kill=0,played=0
 const pending=[]
 const extra={}
 let radio,bed,current,waiting,roomFilter,roomWet,roomLevel=0,roomTimer=0,slowed=false
 const caption=document.createElement('div')
 caption.id='radio';document.querySelector('aside').append(caption)
 const priority={oil:6,back:5,low:4,win:4,rage:3,heal:3,queen:2,fort:2,eclipse:2}
 function silence(){
  waiting=null
  if(current){
   const {src,gain}=current,now=context.currentTime
   gain.gain.cancelScheduledValues(now);gain.gain.setValueAtTime(gain.gain.value,now);gain.gain.linearRampToValueAtTime(0,now+.025)
   src.stop(now+.025);current=null
  }
  caption.textContent=''
  if(bed){bed.gain.cancelScheduledValues(context.currentTime);bed.gain.setTargetAtTime(1,context.currentTime,.06)}
 }
 function speak(id){
  if(!enabled||!context)return
  const rank=priority[id]||1
  if(!radio||context.state!=='running'){
   if(!waiting||waiting.rank<=rank)waiting={id,rank,time:performance.now()}
   return
  }
  if(current&&current.rank>=rank&&!(id==='heal'&&current.id==='low'))return
  silence()
  const [line,offset,duration]=lines[id]
  const src=context.createBufferSource()
  const high=context.createBiquadFilter(),low=context.createBiquadFilter(),gain=context.createGain()
  high.type='highpass';high.frequency.value=300;low.type='lowpass';low.frequency.value=3000
  const now=context.currentTime,fade=Math.min(.025,duration/2)
  gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(1,now+fade)
  gain.gain.setValueAtTime(1,now+duration-fade);gain.gain.linearRampToValueAtTime(0,now+duration)
  src.buffer=radio;src.connect(high).connect(low).connect(gain).connect(master)
  current={id,rank,src,gain};caption.textContent=line
  bed.gain.setTargetAtTime(.38,context.currentTime,.025)
  src.onended=()=>{
   src.disconnect();high.disconnect();low.disconnect();gain.disconnect()
   if(current?.src!==src)return
   current=null;caption.textContent=''
   bed.gain.setTargetAtTime(1,context.currentTime,.12)
  }
  src.start(0,offset,duration)
 }
 function flush(){
  if(!radio||!waiting||context.state!=='running')return
  let item=waiting;waiting=null
  if(performance.now()-item.time<2500)speak(item.id)
 }
 const marker=document.createElement('div'),status=document.createElement('div')
 marker.id='hitmark';status.id='feedback';document.querySelector('aside').append(marker,status)
 const light=new T.PointLight(0xffce72,0,3.4)
 scene.add(light)
 function unlock(){
  if(!window.AudioContext)return
  if(!context){
   context=new AudioContext({latencyHint:'interactive'})
   master=context.createGain();master.gain.value=enabled?.72:0
   bed=context.createGain();roomFilter=context.createBiquadFilter();roomFilter.type='lowpass';roomFilter.frequency.value=20000
   roomWet=context.createGain();roomWet.gain.value=0
   const delay=context.createDelay();delay.delayTime.value=.09
   const echo=context.createGain();echo.gain.value=.2
   roomFilter.connect(bed);roomFilter.connect(delay);delay.connect(roomWet).connect(bed);delay.connect(echo).connect(delay)
   bed.connect(master)
   context.onstatechange=flush
   const decode=asset=>decodeAudio(context,asset)
   boss=bossAudio(context,bed,()=>notify('首領音訊載入失敗'))
   for(const [name,bytes] of Object.entries({warning,climax,medal}))
    decode(bytes).then(buf=>extra[name]=buf).catch(()=>notify('戰區音效解碼失敗'))
   decode(speech).then(buf=>{radio=buf;flush()}).catch(()=>notify('語音解碼失敗'))
   let limiter=context.createDynamicsCompressor()
   limiter.threshold.value=-12;limiter.ratio.value=6;limiter.attack.value=.003;limiter.release.value=.17
   master.connect(limiter).connect(context.destination)
   decode(bank).then(buf=>{
    buffer=buf
    for(let item of pending.splice(0))if(performance.now()-item.time<260)sound(...item.args)
   }).catch(()=>notify('音效解碼失敗'))
  }
  if(context.state==='suspended')context.resume().catch(()=>{})
 }
 function sound(name,rate=1,volume=1,p=null,delay=0){
  const alert=name==='warning'
  if(!enabled||!context||(alert?alerts>=4:active>=22))return
  if(!buffer){if(pending.length<8)pending.push({args:[name,rate,volume,p?.clone(),delay],time:performance.now()});return}
  let now=context.currentTime
  if(now-(last[name]??-1)<(name==='collapse'?.6:name==='boom'?.12:.045))return
  last[name]=now
  const clip=extra[name]
  if(!clip&&!clips[name])return
  let [start,len]=clip?[0,clip.duration]:clips[name],src=context.createBufferSource(),gain=context.createGain(),pan=context.createStereoPanner()
  src.buffer=clip||buffer
  if(name==='climax')volume*=.52
  if(!clip)rate*=.967+Math.random()*.066
  src.playbackRate.value=rate
  if(p){
   let v=p.clone().sub(eye),dist=v.length()
   volume*=Math.max(alert?.4:0,1/(1+.085*dist));pan.pan.value=T.MathUtils.clamp(v.normalize().dot(right)*.8,-1,1)
  }
  let t=now+delay,end=t+len/rate
  gain.gain.setValueAtTime(volume,t);gain.gain.setValueAtTime(volume,end-.035);gain.gain.linearRampToValueAtTime(0,end)
  src.connect(gain).connect(pan).connect(alert?master:p?roomFilter:bed)
  if(alert){alerts++;boss.duck(.27,.32)}else active++
  played++;src.onended=()=>{if(alert)alerts--;else active--;src.disconnect();gain.disconnect();pan.disconnect()}
  src.start(t,start,len)
 }
 let until=0
 function rumble(strong,weak,duration){
  if(!motion||!navigator.getGamepads)return
  let now=performance.now()
  if(now<until&&strong<.56)return
  try{
   const pads=navigator.getGamepads()
   const motor=(pad.index===null?Array.from(pads).find(p=>p?.vibrationActuator):pads[pad.index])?.vibrationActuator
   if(!motor?.playEffect)return
   until=now+duration*.72
   motor.playEffect('dual-rumble',{duration,strongMagnitude:Math.min(1,strong*motion),weakMagnitude:Math.min(1,weak*motion)}).catch(()=>{})
  }catch{}
 }
 function fire(i,position,dir){
  const [name,rate,volume,power]=shots[i]
  sound(name,rate,volume)
  if(i===0||i===5||i===9)sound('shot',i===0?.7:.56,.48)
  if(i===2||i===4)sound('swap',.86,.53,null,.19)
  if(i===7||i===8)sound('click',1.35,.35)
  vel=Math.min(15,vel+power*10);pulse=power
  rumble(power*.68,power*.93,Math.round(50+power*100))
  const c=colors[i]
  light.color.setHex(c);light.position.copy(position).addScaledVector(dir,.82);light.intensity=power*5
  for(let j=0;j<5;j++)puff(light.position,dir.clone().multiplyScalar(2+j).add(new T.Vector3().randomDirection()),(.035+power*.055),.052+j*.009,c,true)
 }
 function impact(p,kind){
  sound(kind==='glass'?'glass':kind==='metal'?'metal':'stone',kind==='metal'?1.28:1,kind==='glass'?.89:.65,p)
  const c=kind==='metal'?0xffbb4b:kind==='glass'?0xa1f4ff:0xd8c8af
  for(let i=0;i<5;i++)puff(p,new T.Vector3().randomDirection().multiplyScalar(2+Math.random()*6),.035+Math.random()*.036,.12+Math.random()*.15,c,true)
 }
 function hit(p,dead,shield,command){
  impact(p,'metal')
  if(dead){
   if(!command){sound('glass',.71,.55,p);sound('stone',.64,.7,p)}
   kill=.25
   rumble(.48,.92,125)
  }else rumble(.11,.35,38)
  life=dead?.25:.15
  marker.style.color=kill>0?'#ff583c':shield?'#4fdbff':'#fff'
 }
 function blast(p,scale,broken){
  let power=Math.min(1,scale*6/(eye.distanceTo(p)+1))
  shudder=Math.max(shudder,power);sound('boom',1/scale,1.24,p)
  if(broken>6)sound('stone',.75,.87,p,.15)
  if(broken>24)sound('collapse',broken>100?.82:1,.92,p,.18)
  rumble(power,.58*power,Math.round(120+power*270))
 }
 function hurt(){sound('stone',.65,.87);shudder=Math.max(shudder,.38);rumble(.8,.46,176)}
 function slow(on){
  if(on===slowed)return
  slowed=on;roomTimer=0
  if(on)sound('zap',.74,.95)
 }
 function tick(dt){
  roomTimer-=dt
  if(roomTimer<=0){
   roomTimer=.25;roomLevel=T.MathUtils.clamp(enclosure(),0,1)
   if(roomFilter){
    roomFilter.frequency.setTargetAtTime(slowed?950:20000-18000*roomLevel,context.currentTime,slowed?.035:.16)
    roomWet.gain.setTargetAtTime(.2*roomLevel,context.currentTime,.2)
   }
  }
  vel-=kick*500*dt;vel*=Math.exp(-24*dt);kick+=vel*dt
  phase+=dt;shudder*=Math.exp(-8*dt);pulse*=Math.exp(-19*dt)
  light.intensity*=.49;life=Math.max(0,life-dt);kill=Math.max(0,kill-dt)
 }
 function pose(){
  const recoil=kick*motion,shake=shudder*motion
  camera.rotation.x+=recoil*.163+shake*.036*Math.sin(phase*90)
  camera.rotation.y+=recoil*.034*Math.sin(phase*58)+shake*.027*Math.cos(phase*73)
  camera.rotation.z=shake*.022*Math.sin(phase*53)-recoil*.026
  marker.style.opacity=Math.min(1,life*15)
  marker.style.transform='translate(-50%,-50%) rotate(45deg) scale('+(1+life*1.9)+')'
  document.getElementById('aim').style.transform='translate(-50%,-50%) scale('+(1+pulse*.52*motion)+')'
  return recoil
 }
 let timeout
 function notify(msg){status.textContent=msg;clearTimeout(timeout);timeout=setTimeout(()=>status.textContent='',1650)}
 function key(code){
  if(code==='KeyM'){
   enabled=!enabled
   if(!enabled)silence()
   if(master)master.gain.setTargetAtTime(enabled?.72:0,context.currentTime,.015)
   notify(enabled?'音效開啟':'靜音')
   if(enabled)sound('click')
  }
  if(code==='KeyH'){
   motion=motion===1?.25:motion?0:1
   notify('震動與後座力　'+(motion===1?'標準':motion?'輕微':'關閉'))
  }
 }
 function pause(){
  if(context?.state==='running')context.suspend().catch(()=>{})
  try{for(const p of navigator.getGamepads())p?.vibrationActuator?.reset?.()?.catch(()=>{})}catch{}
 }
 return {get boss(){return boss},notify,fire,sound,hit,impact,blast,hurt,pose,tick,key,pause,unlock,speak,silence,slow,get state(){return {enabled,motion,played,active,seconds:buffer?.duration,kick,life,shudder,enclosure:roomLevel,slowed,radio:radio?.duration,line:current?.id}}}
}
