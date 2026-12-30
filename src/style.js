export function scoring(root){
 const grades=['D','C','B','A','S','SS','SSS']
 let meter=0,last=-1,hold=0,chain=0,score=0,perfects=0,debrisKills=0
 function add(n,label){
  meter=Math.min(119,meter+n)
  hold=2.6
  score+=Math.round(n*10*(1+meter/14))
  root.querySelector('span').textContent=label
 }
 function tick(dt){
  hold-=dt
  if(hold<=0)meter=Math.max(0,meter-dt*16)
  if(!meter)last=-1
  const rank=Math.floor(meter/18)
  root.style.color=['#adc6d6','#d4e5f2','#59dfff','#71edff','#ffcc51','#ff913d','#fff'][rank]
  const label=grades[rank]+'  ×'+(1+meter/14).toFixed(1)
  if(root.firstElementChild.textContent!==label)root.firstElementChild.textContent=label
  root.querySelector('i').style.transform='scaleX('+meter/119+')'
  if(hold<=0)root.querySelector('span').textContent=''
 }
 return {tick,reset(){meter=hold=chain=score=perfects=debrisKills=0;last=-1},
 save(){
  const saved={meter,last,hold,chain,score,perfects,debrisKills}
  return ()=>{({meter,last,hold,chain,score,perfects,debrisKills}=saved);tick(0)}
 },
 hit(i,kill){
  if(i==='climax'){add(kill?30:5,'結構處決');return}
  if(i==='debris'||i==='barrel'){
   if(i==='debris'&&kill)debrisKills++
   add(kill?24:5,(i==='debris'?'飛片':'油桶')+(kill?'擊落':'命中'))
   return
  }
  const swap=last>=0&&last!==i
  add((kill?10:2)+(swap?9:0),swap?'交替攻擊':kill?'擊落':'命中')
  last=i
 },hurt(){meter*=.45;hold=0},perfect(){perfects++;add(18,'極限閃避')},
 collapse(n){chain=Math.max(chain,n);add(Math.min(60,n*.65)+(n>30?14:0),(n>30?'大規模坍塌  +':'連鎖  +')+n)},
 get state(){return {chain,score,perfects,debrisKills,rank:grades[Math.floor(meter/18)],meter}}}
}
