import {coastalFight} from './coastalFight'
import {docksFight} from './docksFight'
import {fortFight} from './fortFight'

// The demolition crew can release a suspended barrier from either end of the lane.
function tollFight({stage,box,moving}){
 const [x,z]=[[-5.5,4],[-5.5,-3.5],[-5.5,3.5],[5.5,3.5],[-5.5,-3.5]][stage]
 const steel=0x384454,yellow=0xffc241
 box(x,1.4,z,1.5,2.8,1.5,steel,true)
 box(x,4,z,.55,3,.55,steel,true)
 box(x/2,5.5,z,8,.4,1,steel,true)
 for(let i=-3;i<=3;i++)box(i,.04,z,.68,.07,.35,yellow)
 const relay=moving(x,1.7,z,1.65,1.35,1.65,0xff3422,true)
 const bar=moving(0,4.9,z,7,.7,1.5,yellow)
 const top=bar.position.y
 let fall=-1
 return {
  hint:'炸紅色開關，落閘砸敵',
  reset(){fall=-1;bar.position.y=top;relay.visible=true},
  blast(p,scale){
   if(fall<0&&p.distanceTo(relay.position)<2.6*scale){fall=0;relay.visible=false}
  },
  tick({dt,bots,effect}){
   if(fall<0)return
   const previous=fall
   fall+=dt
   bar.position.y=top-4.45*Math.max(0,Math.min(1,(fall/.65)**2,(2.2-fall)/1.4))
   if(previous<.65&&fall>=.65)for(const b of bots){
    if(Math.abs(b.x)<4&&Math.abs(b.z-z)<1.8&&b.y<5.5)effect(b,'hit',120)
   }
   if(fall>5){fall=-1;relay.visible=true}
  }
 }
}

export function battlefields(chapter,waves,bypass,box,dynamic){
 const builder=chapter===1?tollFight:chapter<=6?coastalFight:chapter<=12?docksFight:fortFight
 const sites=new Map()
 function build(center,stage,alternate=false){
  const meshes=[]
  const local=draw=>(x,y,z,...args)=>draw(center.x+x,center.y+y,center.z+z,...args)
  const draw=local(dynamic)
  const site=builder({
   chapter,stage,final:stage===waves.length-1,boss:waves.length===1,bypass:alternate,
   box:local(box),moving(...args){
    const mesh=draw(...args)
    meshes.push(mesh)
    return mesh
   }
  })
  for(const m of meshes)m.visible=false
  sites.set(center,{site,meshes,center})
 }
 waves.forEach((point,i)=>build(point,i))
 bypass?.forEach((point,i)=>build(point,i+1,true))
 let current
 function stop(){
  if(current)for(const m of current.meshes)m.visible=false
  current=null
 }
 return {
  start(point){
   stop()
   current=sites.get(point)
   for(const m of current.meshes)m.visible=true
   current.site.reset?.()
   return current.site.hint
  },
  stop,
  blast(p,scale){current?.site.blast?.(p,scale)},
  tick(time,dt,player,game){
   if(!current)return
   const {center,site}=current
   const relative=({x,y,z},bot)=>({x:x-center.x,y:y-center.y,z:z-center.z,bot})
   site.tick({time,dt,p:relative(player),bots:game.bots.map(b=>relative(b.m.position,b)),effect:game.terrainEffect})
  }
 }
}