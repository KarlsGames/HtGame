import {V} from './fracture'
import {formation,patrolId} from './formations'

const patrols=[[220,2],[142,3],[64,3]]
const slots=[[-3,2.6,-2],[3,3,0],[0,2.6,3],[1,3.8,-4],[-4,3.4,2],[4,3,3],[-2,4,-4],[3,3,-3]]

export function encounters(game){
 let visited=0,active=0
 function withdraw(){
  if(active)game.clearEnemies()
  active=0
 }
 function patrol(entry,p){
  const {dx,dz,target,at}=entry,x=p.x-target.x,z=p.z-target.z,d=x*dx+z*dz
  if(Math.abs(x*dz-z*dx)>8||Math.abs(p.y-target.y)>3){withdraw();return}
  if(active&&(active-d>40||d-active>10))withdraw()
  patrols.forEach(([mark,count],i)=>{
   if(visited&(1<<i)||d>mark||d<mark-3)return
   visited|=1<<i
   active=mark
   for(let j=0;j<count;j++){
    const bot=game.fleet.create(patrolId(entry.chapter,i,j),V().copy(at(mark-14,[4,-4,0][j],2.6+j*.4)),j)
    bot.ground=target.y;bot.patrol=true;bot.paced=true;bot.cd=1.5+j*.65
   }
  })
 }
 function plan(wave,route,stage,early,campaign){
  const chapter=campaign?.chapter,final=stage===(route?.waves.length??5)-1
  const ids=campaign?formation(chapter,stage,early):wave.team
  const team=ids.map((id,i)=>{
   let [x,y,z]=slots[i]
   if(chapter>1){
    // Separate the firing line from flankers and leave the centre open.
    if([3,5,7,10,12].includes(id)){z=z>0?4:-4;y=4.5}
    if([1,4,6].includes(id))x=x<0?-4:4
    if([3,8,11,13,16].includes(chapter))[x,z]=[z,-x]
    if(final&&!i){x=0;z=-5;y=4}
    if(final&&(i===1||i===2)){x=i===1?-4:4;z=-1;y=2.5}
   }
   return [id,wave.x+x,wave.y+y,wave.z+z]
  })
  return {leader:final?chapter:null,team:team.slice(0,early?3:4),reserve:team.slice(early?3:4),due:5}
 }
 function reinforce(zone,time){
  if(!zone?.reserve?.length||game.bots.length>=5||game.bots.length>2&&time<zone.due)return
  zone.due=time+5
  for(const [j,[id,x,y,z]] of zone.reserve.splice(0,Math.min(2,5-game.bots.length)).entries()){
   const bot=game.fleet.create(id,V(x,y,z),j)
   bot.ground=zone.y;bot.paced=true;bot.cd=1.5+j*.65
  }
 }
 return {patrol,withdraw,plan,reinforce,reset(){active=visited=0}}
}
