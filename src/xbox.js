// Standard Gamepad mapping. Rescale the usable stick travel outside a radial dead zone.
function stick(axes,i,dead,curve){
 const x=axes[i]||0,y=axes[i+1]||0,r=Math.hypot(x,y)
 if(r<=dead)return [0,0]
 const scale=((Math.min(1,r)-dead)/(1-dead))**curve/r
 return [x*scale,y*scale]
}
export function controller(){
 let id=null,previous=[],resetTime=0
 const read=()=>{
  try{return Array.from(navigator.getGamepads?.()||[]).filter(p=>p&&p.connected!==false&&p.axes.length>=4&&p.buttons.length>=16&&(p.mapping==='standard'||/xbox|xinput/i.test(p.id)))}catch{return []}
 }
 function poll(){
  const pads=read(),current=pads.find(p=>p.index===id)
  const lost=id!==null&&!current
  if(lost){previous=[];id=null;resetTime=0;return {lost}}
  const p=current||pads.find(p=>p.buttons.some(b=>b.pressed))||pads[0]
  if(!p)return {}
  id=p.index
  const down=p.buttons.map((b,i)=>(i===6||i===7)?b.value>(previous[i]?.15:.28)||b.pressed:b.pressed)
  const taps=down.map((v,i)=>v&&!previous[i])
  previous=down
  const [x,y]=stick(p.axes,0,.18,1),[rx,ry]=stick(p.axes,2,.15,1.65)
  return {p,down,taps,x,y,rx,ry,used:!!(taps.some(Boolean)||x||y||rx||ry)}
 }
 function holdReset(held,dt){
  resetTime=held?resetTime+dt:0
  document.getElementById('resetPad').textContent=held?'持續按住 → 重建　'+Math.min(100,Math.floor(resetTime/1.5*100))+'%':''
  if(resetTime>=1.5)location.reload()
 }
 return {poll,holdReset,get index(){return id}}
}
