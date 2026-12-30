import m01 from '../audio/boss/01.mp3'
import m02 from '../audio/boss/02.mp3'
import m03 from '../audio/boss/03.mp3'
import m04 from '../audio/boss/04.mp3'
import m05 from '../audio/boss/05.mp3'
import m06 from '../audio/boss/06.mp3'
import m07 from '../audio/boss/07.mp3'
import m08 from '../audio/boss/08.mp3'
import m09 from '../audio/boss/09.mp3'
import m10 from '../audio/boss/10.mp3'
import m11 from '../audio/boss/11.mp3'
import m12 from '../audio/boss/12.mp3'
import m13 from '../audio/boss/13.mp3'
import m14 from '../audio/boss/14.mp3'
import m15 from '../audio/boss/15.mp3'
import m16 from '../audio/boss/16.mp3'
import m17 from '../audio/boss/17.mp3'
import m18 from '../audio/boss/18.mp3'
import cues from '../audio/boss/cues.mp3'
const tracks=[m01,m02,m03,m04,m05,m06,m07,m08,m09,m10,m11,m12,m13,m14,m15,m16,m17,m18]

export async function decodeAudio(context,asset){
 const bytes=typeof asset==='string'?await (await fetch(asset)).arrayBuffer():asset.slice().buffer
 return context.decodeAudioData(bytes)
}

export function bossAudio(context,output,failed){
 let current,bank
 const ready=decodeAudio(context,cues).then(buffer=>{bank=buffer}).catch(failed)
 const music=context.createGain()
 music.connect(output)
 function duck(level,duration){
  const now=context.currentTime,g=music.gain
  g.cancelScheduledValues(now)
  g.setTargetAtTime(level,now,.016)
  g.setTargetAtTime(1,now+duration,.11)
 }
 function cue(rate,volume,length=1.6,delay=0){
  if(!bank||!current)return
  const src=context.createBufferSource(),gain=context.createGain()
  src.buffer=bank;src.playbackRate.value=rate
  gain.gain.value=volume
  src.connect(gain).connect(current.bus)
  const at=context.currentTime+delay,end=at+length/rate
  gain.gain.setValueAtTime(volume,end-.025)
  gain.gain.linearRampToValueAtTime(0,end)
  src.start(at,(current.chapter-1)*1.6,length)
 }
 function windup(alt){
  if(!alt){cue(1.36,.57,.35);return}
  cue(.85,.62,.14)
  cue(.72,.62,.16,.21)
 }
 function stop(defeat=false){
  if(!current)return
  const {src,bus,volume}=current,now=context.currentTime
  if(defeat)cue(.78,.87)
  current=null
  if(src.buffer){
   src.stop(now+(defeat?.42:.025))
   volume.gain.setTargetAtTime(0,now,defeat?.095:.005)
  }
  if(!defeat)bus.disconnect()
 }
 async function start(chapter,rage=false){
  stop()
  const src=context.createBufferSource(),bus=context.createGain()
  const volume=context.createGain()
  const fight=current={chapter,src,bus,rage,volume}
  bus.connect(output)
  try{
   ready.then(()=>{if(current===fight)cue(1,.68)})
   const track=await decodeAudio(context,tracks[chapter-1])
   if(current!==fight)return
   src.buffer=track;src.loop=true
   src.playbackRate.value=fight.rage?1.1:1
   volume.gain.value=0
   volume.gain.setTargetAtTime(.36,context.currentTime,.12)
   src.connect(volume).connect(music)
   src.start()
  }catch(error){if(current===fight)failed(error)}
 }
 function phase(rage){
  if(!current)return
  current.rage=rage
  duck(.03,.22)
  cue(rage?1.48:.91,.68)
  current.src.playbackRate.setTargetAtTime(rage?1.1:1,context.currentTime+.2,.12)
 }
 return {start,stop,phase,duck,windup,fire:()=>cue(1.22,.36),defeat:()=>cue(.78,.87)}
}
