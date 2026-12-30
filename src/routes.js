import {districts} from './districts'
const point=(x,z,name,y=0)=>name?{x,y,z,name}:{x,y,z}
const definitions=[
 ['潮間帶','normal',[[0,0],[0,38],[44,38],[44,-14],[92,-14],[92,-68],[24,-68],[24,-38]]],
 ['逆向車流','chase',[[0,0],[0,70],[70,70],[70,-70],[15,-70],[15,60],[-55,60],[-55,-45]]],
 ['別墅中庭','normal',[[0,0],[0,32],[44,32],[44,-25],[-2,-25],[-2,-65],[-70,-65],[-70,-25]]],
 ['地下水庫','normal',[[0,0],[0,42],[65,42],[65,-35],[8,-35],[-62,-35],[-62,30],[-28,30]]],
 ['屋頂決戰','boss',[[0,0],[0,32],[32,32]]],
 ['貨運線','normal',[[0,0],[0,38],[55,38],[55,-55],[0,-55],[-55,-55],[-55,-6],[-22,-6]]],
 ['乾船塢','normal',[[0,0],[0,55],[72,55],[72,-52],[12,-52],[12,-108],[-64,-108],[-64,-32]]],
 ['吊車決戰','boss',[[0,0],[0,40],[-40,40]]],
 ['海蝕洞','normal',[[0,0],[0,40],[-45,40],[-45,-10],[-92,-10],[-92,36],[-92,85],[-40,85]]],
 ['燈塔塔心','normal',[[0,0],[0,55],[67,55],[67,-22],[-45,-22],[-45,23],[26,23],[26,-19]]],
 ['反光鏡室','normal',[[0,0],[0,32],[52,32],[52,-28],[5,-28],[-45,-28],[-45,20],[-20,20]]],
 ['逆風追擊','chase',[[0,0],[0,75],[80,75],[80,-75],[25,-75],[25,70],[-55,70],[-55,-70],[-80,-70]]],
 ['墜橋','normal',[[0,0],[0,38],[65,38],[65,-40],[8,-40],[8,5],[-54,5],[-54,44]]],
 ['橋墩決戰','boss',[[0,0],[36,0],[36,36]]],
 ['堡壘外牆','normal',[[0,0],[0,48],[68,48],[68,-45],[8,-45],[-65,-45],[-65,32],[-28,32]]],
 ['核心決戰','boss',[[0,0],[-48,0],[-48,-48]]],
 ['撤離','normal',[[0,0],[0,32],[-37,32],[-37,-55],[0,-55],[37,-55],[37,19],[10,19]]]
]
const lengths=[320,480,280,340,64,360,420,80,300,380,260,600,350,72,380,96,300]
const elevations={
 2:[0,0,2,0,3,1,0,2],4:[0,0,3,7,10,6,2,0],
 8:[0,0,4,8,3,0,0,5],9:[0,0,3],10:[0,0,3,0,4,8,4,0],
 11:[0,0,4,8,12,16,20,24],12:[0,0,5,9,5,9,5,5],
 14:[5.9,8,8,12,12,0,0,0],15:[0,0,2],16:[0,0,4,8,12,16,12,6],17:[0,0,7]
}
export const routes=[null,...definitions.map(([name,kind,coordinates],index)=>{
 const length=coordinates.slice(1).reduce((sum,[x,z],i)=>sum+Math.hypot(x-coordinates[i][0],z-coordinates[i][1]),0)
 const scale=lengths[index]/length
 coordinates=coordinates.map(([x,z])=>[x*scale,z*scale+18])
 const heights=elevations[index+2]||(kind==='normal'?[0,0,4,8,4,0,4,4]:kind==='chase'?[0,0,2,2,4,4,2,2,0]:[0,0,0])
 const path=coordinates.map(([x,z],i)=>point(x,z,i>0&&i<coordinates.length-1?`${name} ${i}`:undefined,heights[i]||0))
 const waves=path.slice(1,-1)
 const rifts=kind==='normal'?[2,5].map((k,i)=>{
  const p=path[k]
  const lower=!i&&[5,11,12].includes(index+2)
  return point(p.x+(p.x>=0?24:-24),p.z,name+' 裂隙'+(i+1),p.y-(lower?2:0))
 }):[]
 return {chapter:index+2,name,kind,spawn:path[0],exit:path[path.length-1],waves,rifts,path}
})]

export function approach(chapter,route){
 const target=route?.waves[0]||point(0,8)
 const dx=chapter===5?-1:chapter===15?1:0,dz=dx?0:1
 const at=(d,u=0,y=0)=>point(target.x+d*dx+u*dz,target.z+d*dz-u*dx,null,target.y+y)
 const district=districts[chapter]
 const seals=district?[]:[at(220,-28,1),at(164,0,7),at(164,28,1)]
 if(district)for(const [d,u,h=0,id] of district.path)if(id)seals[id-1]=at(d,u,h+1)
 const gate=district?[district.path.at(-1)[0],Math.sign(district.path.at(-2)[1])*9]:[164,9]
 return {start:at(274),target,at,dx,dz,yaw:Math.atan2(dx,dz),chapter,district,gate,seals}
}

export {buildRoute} from './routeArt.js'

export const coastWaves=[
 {name:'收費站',x:0,y:0,z:8,team:[0,1,0]},
 {name:'車陣',x:46,y:4,z:8,team:[1,16,0]},
 {name:'維修棚',x:46,y:8,z:-32,team:[2,16,6]},
 {name:'橋底',x:-16,y:0,z:-32,team:[3,4,1]},
 {name:'吊臂',x:-46,y:12,z:8,team:[13,2,6]}
]
