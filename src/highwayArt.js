export function highwayArt(box){
 const concrete=0x858e87, dark=0x35474c, steel=0x61777a, rust=0x9a5841, yellow=0xd7a83c, white=0xd4d8c9, glass=0x79aeb3, rock=0x576762
 // Harbor structures sit beyond the roadway and its combat spaces.
 for(const x of [-21,21]){
  for(const z of [13,23]){
   box(x,1.2,z,2.2,3.5,2.2,concrete,true)
   box(x,3.05,z,2.8,.3,2.8,dark)
  }
  box(x,3.4,18,3,.45,13,steel)
  box(x,4,18,2.6,.8,10,rust)
  for(const z of [14,16,18,20,22])box(x,4.05,z,.12,.85,.12,dark)
 }
 // A pair of distant loading cranes frames the first approach.
 for(const x of [-28,28]){
  box(x,3,2,3,7,3,concrete,true)
  box(x,8,2,1.2,10,1.2,yellow,true)
  box(x,13,2,1.8,.6,1.8,dark)
  box(x,13.5,2,11,.7,1,yellow)
  box(x,14.2,2,5,.7,1.2,steel)
  box(x+(x<0?4:-4),10,2,.15,7,.15,dark)
  box(x+(x<0?4:-4),6.4,2,.8,.4,.6,rust)
  for(const y of [5,7,9,11])box(x,y,2,1.4,.18,1.4,dark)
 }
 // Parked utility vehicles on the outer edge of the elevated traffic area.
 for(const [x,z,c] of [[55,16,rust],[55,-1,steel],[38,16,yellow],[38,-1,rust]]){
  box(x,4.7,z,3.4,1.4,6,c,true)
  box(x,5.8,z+1.5,3,1.3,2.4,c)
  box(x,5.9,z+2.73,2.5,.7,.08,glass)
  box(x,4.45,z-3.06,2.6,.35,.12,dark)
  for(const dx of [-1.65,1.65])for(const dz of [-1.9,1.9]){
   box(x+dx,4.45,z+dz,.45,.9,1.25,dark)
   box(x+dx*1.15,4.45,z+dz,.08,.4,.55,steel)
  }
  for(const dx of [-1,1])box(x+dx,4.85,z+3.06,.55,.3,.12,white)
 }
 // Maintenance gantry behind the northern edge of the workshop.
 for(const x of [35,57]){
  box(x,10.5,-43,1,5,1,steel,true)
  box(x,8.2,-43,1.6,.4,1.6,concrete)
 }
 box(46,13.1,-43,23,.6,1.1,steel)
 for(const x of [38,42,46,50,54])box(x,12.6,-43,.18,1,.2,yellow)
 box(46,13.7,-43,12,.6,1.5,rust)
 for(const x of [-9,9]){
  box(x,2.6,18,.42,5.2,.42,steel,true)
  box(x,.65,18,.85,1.3,.85,yellow,true)
  for(const y of [.35,.85])box(x,y,18,.87,.2,.87,dark)
 }
 box(0,5.3,18,19,.65,1.4,dark)
 box(0,5.55,18.73,19,.14,.1,yellow)
 for(const x of [-6,0,6]){
  box(x,4.72,18,2,.6,.4,steel)
  for(const dx of [-.5,0,.5])box(x+dx,4.72,18.22,.31,.26,.08,0x53ffab)
 }
 // Bridge supports and pipes stand in the water outside the western route.
 for(const x of [-31,-2]){
  box(x,1,-49,3,4,3,concrete,true)
  box(x,3.1,-49,4,.4,4,dark)
  box(x,4,-49,2,1.5,2,concrete)
 }
 box(-16,5,-49,33,1,4,steel)
 for(const z of [-51,-47])box(-16,5.7,z,33,.35,.35,rust)
 // Cargo stacks and a lifting tower mark the western climb.
 for(const [x,z,y,c] of [[-59,-43,0,rust],[-59,-37,0,steel],[-59,18,12,steel]]){
  box(x,y+1.4,z,4.5,2.8,5,c,true)
  for(const dz of [-2,-1,0,1,2])box(x-2.27,y+1.4,z+dz,.08,2.5,.08,dark)
  box(x,y+2.85,z,4.6,.12,5.1,dark)
 }
 box(-60,5,8,3,14,3,concrete,true)
 box(-60,17,8,2,10,2,yellow,true)
 box(-60,22.2,8,2.6,.5,2.6,dark)
 for(const y of [14,16,18,20])box(-60,y,8,2.2,.2,2.2,dark)
 // Low rocky outcrops and navigation beacons give the harbor a horizon.
 for(const [x,z,w,d] of [[-36,26,9,7],[36,27,10,6],[-35,-58,11,7],[26,-58,10,8],[69,-25,9,7]]){
  box(x,-.2,z,w,1.2,d,rock)
  box(x+1,.35,z-1,w*.55,1,d*.55,concrete)
 }
 for(const [x,z] of [[-36,26],[36,27]]){
  box(x,1.3,z,1.2,2.6,1.2,white)
  box(x,2.3,z,1.25,.5,1.25,rust)
  box(x,2.9,z,.8,.6,.8,yellow)
 }
}
