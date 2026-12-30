// One fixed camera, nine inked poses per pilot. Cell indices are row-major.
// Lean left: 2,1,0. Lean right: 2,3,4. Thrust: 2,5,6. Brake: 2,7,8.
const portraitSize=114, poseSize=108, restCell=2
const poseSheets=['mika','vera','nyx'].map(name=>{
 const sheet=new Image()
 sheet.src='pixels/'+name+'-poses.png'
 return sheet
})
const flightCels={left:[1,0],right:[3,4],up:[5,6],down:[7,8]}
function smooth(lo,hi,x){
 const t=Math.max(0,Math.min(1,(x-lo)/(hi-lo)))
 return t*t*(3-2*t)
}
const suitSheets=['mika','vera','nyx'].map(name=>{
 const art=new Image()
 art.src='pixels/'+name+'-motion.webp'
 return art
})
// Filter the flight load separately from the stick. Switching art should
// never kick the suspension, even at a turn or during a hit.
const suitResponse=[
 {frequency:21,drag:14.5,travel:.94},
 {frequency:22,drag:14.5,travel:1},
 {frequency:20,drag:14,travel:.91}
]
function createSupport(){
 return {x:0,y:0,vx:0,vy:0,frameX:0,frameY:0}
}
function suitImpulse(m,x,y){
 const length=Math.hypot(x,y)||1
 const sideForce=x/length,vertical=y/length
 const scale=m.shielded ? .31 : 1
 for(const [i,s] of m.supports.entries()){
  const side=i*2-1
  s.vx-=scale*(57*sideForce+side*10)
  s.vy-=scale*(125*vertical+54*Math.abs(sideForce)+30*side*sideForce)
 }
}
function advanceSupports(m,dt){
 const {frequency,drag,travel}=suitResponse[m.pilot]
 const targetX=Math.tanh(m.vx/245),targetY=Math.tanh(m.vy/245)
 const steps=Math.ceil(dt*240),h=dt/steps,follow=1-Math.exp(-h/.055)
 const [left,right]=m.supports
 for(let k=0;k<steps;k++){
  const dx=(targetX-m.loadX)*follow,dy=(targetY-m.loadY)*follow
  m.loadX+=dx;m.loadY+=dy
  const linkX=64*(right.x-left.x),linkY=42*(right.y-left.y)
  for(let i=0;i<2;i++){
   const s=m.supports[i],side=2*i-1
   const rate=frequency*(1+side*.04)
   const pushX=-76*dx+side*15*dy
   const pushY=-111*dy+49*Math.abs(dx)-side*43*dx
   s.vx+=travel*pushX-h*(rate*rate*s.x+1.15*drag*s.vx+side*linkX)
   s.vy+=travel*pushY-h*(rate*rate*s.y+drag*s.vy+side*linkY)
   s.x+=s.vx*h;s.y+=s.vy*h
  }
 }
 // Ease into the travel limits instead of reflecting velocity off a stop.
 for(const s of m.supports){
  s.frameX=panelTravel(s.x,2)
  s.frameY=panelTravel(s.y,4)
 }
}
function panelTravel(value,limit){
 const size=Math.abs(value),knee=limit*.75
 if(size<.015)return 0
 if(size<=knee)return value
 return Math.sign(value)*(knee+(limit-knee)*Math.tanh((size-knee)/(limit-knee)))
}
function drawSuitMotion(ctx,index,cell,breath,m){
 const sheet=suitSheets[index]
 if(!sheet.complete||!sheet.naturalWidth)return
 ctx.save()
 for(let side=0;side<2;side++){
  const {frameX,frameY}=m.supports[side]
  const y=panelTravel(frameY+breath.lag,4)
  if(y===0&&frameX===0)continue
  // The four adjacent relief samples share the same opaque footprint.
  // Accumulate their coverage locally, leaving the rest of the sprite sharp.
  const x0=Math.floor(frameX),y0=Math.floor(y)
  const fx=frameX-x0,fy=y-y0
  let total=0
  for(let j=0;j<2;j++)for(let i=0;i<2;i++){
   const weight=(i?fx:1-fx)*(j?fy:1-fy)
   if(weight<=0)continue
   total+=weight
   ctx.globalAlpha=weight/total
   const row=(y0+j+4)*5+x0+i+2
   ctx.drawImage(sheet,36*(cell*2+side),44*row,36,44,side?48:33,54,36,44)
  }
 }
 ctx.restore()
}
// The portrait receives positions from the simulation, including wall stops
// and touch drags. All rates below are in seconds, angles in radians.
// Tuning constants describe the three suits and seats, not measured G loads.
const flightProfiles=[
 {gain:.96,rate:1.04,damping:.81,hair:20,swing:2.1,breath:3.04},
 {gain:1.12,rate:1.11,damping:.73,hair:15,swing:4.4,breath:2.58},
 {gain:1.04,rate:.92,damping:.78,hair:12,swing:3.8,breath:3.35}
]
function jointState(){return {x:0,y:0,vx:0,vy:0}}
function createRig(pilot=0){
 return {pilot,loadX:0,loadY:0,supports:[createSupport(),createSupport()],
  x:240,y:660,vx:0,vy:0,bank:0,pitch:0,elapsed:0,hitAge:1,
  cell:restCell,previous:restCell,exposure:1,shielded:false,
  telemetry:{vx:0,vy:0,ax:0,ay:0,jx:0,jy:0},
  lumbar:jointState(),chest:jointState(),head:jointState(),hair:jointState(),
  breathing:0,blinkClock:1.67,fatigue:0,stress:0}
}
function strikeRig(m,source,p){
 const x=source.vx??((p.x??m.x)-(source.x??m.x))
 const y=source.vy??((p.y??m.y)-(source.y??m.y))
 const length=Math.hypot(x,y)
 const dx=length?x/length:0,dy=length?y/length:1
 m.shielded=Boolean(p.shield)
 m.hitAge=0
 const force=(m.shielded ? .30 : 1)*(.86+.21*smooth(40,300,length))
 // An impact adds momentum to the current maneuver, including on a reversal.
 for(const [part,kick] of [[m.lumbar,37],[m.chest,43],[m.head,31],[m.hair,9]]){
  part.vx+=dx*kick*force
  part.vy+=dy*kick*force
 }
 suitImpulse(m,dx,dy)
}
function followJoint(part,x,y,rate,damping,h){
 const drag=2*rate*damping,stiffness=rate*rate
 part.vx+=h*((x-part.x)*stiffness-drag*part.vx)
 part.vy+=h*((y-part.y)*stiffness-drag*part.vy)
 part.x+=part.vx*h;part.y+=part.vy*h
}
function advanceBody(m,vx,vy,dt,damage){
 const f=flightProfiles[m.pilot],s=m.telemetry
 const {lumbar,chest,head,hair}=m
 // Stable integration at up to 1/240 s per substep. Derive both axes from
 // measured velocity. A stop produces an opposing load. A reversal doubles
 // the change in velocity, without a separate animation or a reset.
 const count=Math.ceil(dt*240),h=dt/count
 const speedMix=1-Math.exp(-h/.032),accelMix=1-Math.exp(-h/.082)
 const jerkMix=1-Math.exp(-h/.055)
 for(let i=0;i<count;i++){
  const dvx=(vx-s.vx)*speedMix,dvy=(vy-s.vy)*speedMix
  s.vx+=dvx;s.vy+=dvy
  const dax=(dvx/h-s.ax)*accelMix,day=(dvy/h-s.ay)*accelMix
  s.ax+=dax;s.ay+=day
  s.jx+=(dax/h-s.jx)*jerkMix;s.jy+=(day/h-s.jy)*jerkMix
  // Screen right pushes the pilot left. Flight toward the top presses
  // her back into the seat. Braking pitches her forward into the harness.
  const load=(a,j)=>a/2110+.105*Math.tanh(j/42000)
  const x=-load(s.ax,s.jx),y=load(s.ay,s.jy)
  const factor=f.gain/Math.pow(1+(x*x+y*y)**2,.25)
  const roll=x*factor,nod=y*factor
  m.fatigue+=(damage-m.fatigue)*(1-Math.exp(-h/.23))
  m.stress+=(Math.min(1,Math.hypot(roll,nod)+.65*Math.exp(-m.hitAge*6))-m.stress)*(1-Math.exp(-h/.26))
  const slump=m.fatigue*m.fatigue
  followJoint(lumbar,roll,nod+.10*slump,24*f.rate,f.damping,h)
  followJoint(chest,.77*lumbar.x+.32*roll,.77*lumbar.y+.32*nod+.13*slump,21*f.rate,f.damping,h)
  followJoint(head,.76*chest.x+.16*roll,.90*chest.y+.16*nod+.16*slump,22*f.rate,.81,h)
  followJoint(hair,head.x,head.y,f.hair,.62,h)
  m.breathing+=(1+.65*m.fatigue+.28*m.stress)*h/f.breath
  m.blinkClock+=h*(1+.5*m.fatigue)
 }
 chooseDrawing(m,dt)
}
function advanceRig(m,x,y,dt,p){
 if(dt<=0)return
 m.elapsed+=dt;m.hitAge+=dt
 const blend=1-Math.exp(-dt/.032)
 const clamp=v=>Math.max(-760,Math.min(760,v))
 const vx=clamp((x-m.x)/dt),vy=clamp((y-m.y)/dt)
 m.vx+=blend*(vx-m.vx)
 m.vy+=blend*(vy-m.vy)
 m.x=x;m.y=y
 // These values are read by the ship, independently of the pilot.
 const speed=Math.hypot(m.vx,m.vy),weight=1-Math.exp(-dt/.043)
 const f=Math.tanh(speed/225)/Math.max(speed,1)
 m.bank+=weight*(m.vx*f-m.bank);m.pitch+=weight*(m.vy*f-m.pitch)
 const damage=p?.max?Math.max(0,Math.min(1,1-p.hp/p.max)):0
 advanceBody(m,vx,vy,dt,damage)
 advanceSupports(m,dt)
}
function expressionRow(p){
 if(p.hurt>0)return 2
 if(p.alarm>0)return 1
 const level=damageTier(p.hp,p.max)
 return level?level+2:0
}
function shownCell(m){return m.cell}
function spriteSurface(readback=false){
 const tile=document.createElement('canvas')
 tile.width=tile.height=portraitSize
 const g=tile.getContext('2d',{willReadFrequently:readback})
 g.imageSmoothingEnabled=false
 return g
}
// Keep the original instrument rails and star windows locked to the cockpit.
// The backrest fills the space revealed by the new, transparent pose drawings.
const seats=new Map()
function backrest(index,red){
 const key=index+(red?3:0)
 if(seats.has(key))return seats.get(key)
 const g=spriteSurface(),sx=index*portraitSize,sy=red?228:0
 const lamp=red?'#ff484c':['#3dbdff','#ff962c','#ff6af5'][index]
 const box=(x,y,w,h,ink)=>{g.fillStyle=ink;g.fillRect(x,y,w,h)}
 box(0,0,114,114,'#080727')
 for(let side=0;side<2;side++){
  g.save()
  if(side){g.translate(114,0);g.scale(-1,1)}
  // Reuse the unoccluded side of each instrument bank.
  for(const [y,w,h] of [[0,30,11],[11,26,10],[21,22,13],[34,17,21],[55,13,31],[86,9,15]]){
   g.drawImage(avatars,sx,sy+y,w,h,0,y,w,h)
  }
  box(26,0,32,12,'#161236')
  box(27,2,26,2,'#443968')
  box(27,5,29,1,'#08071e')
  for(let x=30;x<54;x+=5)box(x,7,3,1,lamp)
  box(22,12,36,22,'#080725')
  box(24,13,32,1,'#39305b')
  box(26,15,31,11,'#16103c')
  for(let x=28;x<55;x+=4)box(x,16,2,8,'#0a0826')
  box(35,24,23,6,'#352951')
  box(37,26,21,4,'#746799')
  for(let y=28;y<114;y++){
   const edge=Math.max(10,Math.floor(32-Math.sqrt(y-28)*2.95))
   box(edge,y,59-edge,1,'#06041b')
   box(edge+2,y,56-edge,1,'#302856')
   box(edge+3,y,1,1,y<58?'#a89bd1':'#514575')
   box(edge+5,y,53-edge,1,'#15102f')
   box(edge+8+(y%2),y,1,1,'#332550')
  }
  for(let y=31;y<102;y+=6)box(37,y,21,1,'#2c2049')
  box(6,102,8,12,'#19132f')
  box(6,102,8,2,'#696194')
  g.restore()
 }
 seats.set(key,g.canvas)
 return g.canvas
}
// Left eye, right eye and mouth attachment points measured on each drawing.
const features=[
 [
  [25,42,38,35,35,47],
  [35,36,49,31,44,43],
  [47,31,62,31,55,41],
  [52,32,65,34,59,43],
  [71,37,84,42,76,48],
  [48,25,62,25,55,34],
  [49,22,62,21,56,28],
  [48,39,61,39,55,48],
  [47,56,60,55,55,63]
 ],
 [
  [31,40,43,34,41,45],
  [39,35,52,31,48,42],
  [46,33,60,32,53,41],
  [52,29,65,32,57,39],
  [70,34,81,40,71,45],
  [47,23,62,23,55,30],
  [48,19,63,19,56,24],
  [48,39,61,39,55,48],
  [48,59,62,58,55,68]
 ],
 [
  [26,36,39,31,36,41],
  [35,33,48,29,43,40],
  [47,29,59,29,53,39],
  [50,30,62,27,58,38],
  [70,29,82,33,73,39],
  [47,22,60,22,54,30],
  [47,18,61,18,54,24],
  [47,36,59,36,53,46],
  [48,56,59,55,54,64]
 ],
]
// The chest leads the chin, while the harness follows with less travel.
// Sample the whole breath instead of holding each drawing for a third
// of a second. Preserve the short inhale and the pilot-specific cadence.
const breathCount=72
const breathCycle=Array.from({length:breathCount},(_,i)=>{
 const phase=i/breathCount
 const lift=delay=>smooth(.015+delay,.385+delay,phase)-smooth(.43+delay,.94+delay,phase)
 return {chest:3*lift(0),chin:2*lift(.05),belt:lift(.025),
  lag:.78*(smooth(.01,.20,phase)-smooth(.20,.41,phase)
           -smooth(.43,.66,phase)+smooth(.66,.95,phase))}
})
function breathFrame(m,index){
 const t=m.breathing%1
 return breathCycle[Math.floor(t*breathCount)]
}
function drawBreath(ctx,art,eyeY,breath){
 const {chest,chin,belt}=breath
 const seam=Math.min(79,Math.round(eyeY+16))
 // Overlap the edge below the chin and pin the last rows to the seat.
 // The preview can resolve one third of a native pixel without softening
 // the ink. The HUD uses the same positions on its own pixel grid.
 const strip=(top,end,lift)=>ctx.drawImage(art,0,top,114,end-top,0,top-lift,114,end-top)
 strip(101,114,0)
 strip(97,102,belt)
 strip(seam,100,chest)
 strip(0,seam+1,chin)
}
const facePaint=[
 ['#ffb580','#f17c52','#58dfff'],
 ['#ffbc82','#e87140','#ffab21'],
 ['#ed743b','#ae341f','#e561ff']
]
// Tiny feature sprites follow the eye line of each cel, including banked poses.
const lids=['.dddddd..','dsssssssd','sssssssss','kkssssssk','.kkkkkkk.','..ddddd..']
const wince=['kksssssss','sddkkksss','sssssskkk','ksssssssk','skkkkkkks','.dddddds.']
const wide=['.kkkkkk..','kkwiwikk.','kwcikiwwk','swciicwwk','.wwccwws.','..dkkkd..']
const mouths=[
 [],
 ['..kkk..','.kwwwk.','skrrrks','skrppks','.dkkkd.'],
 ['..kkkkk..','.kwwwwwk.','.krrrrrk.','krrrrrrrk','krrppprrk','kpppppppk','.kkkkkkk.'],
 ['.kkkkk.','dddddkk'],
 ['.kkkkkkk.','kwwwwwwwk','kddddwwwk','.kkkkkkk.'],
 ['.kkkkk.','kwwwwwk','krrrrrk','krppprk','.kkkkk.']
]
function drawFace(g,index,cell,row,blink){
 if(!row&&!blink)return
 const [lx,ly,rx,ry,mx,my]=features[index][cell]
 const [s,d,c]=facePaint[index]
 const palette={s,d,c,k:'#190e24',i:'#271634',w:'#fff6e0',r:'#580e2a',p:'#ff5770'}
 const dy=6,slope=(ry-ly)/(rx-lx)
 function stamp(lines,x,y,mirror=false){
  const center=Math.floor(lines[0].length/2)
  for(let j=0;j<lines.length;j++)for(let i=0;i<lines[j].length;i++){
   const ink=palette[lines[j][mirror?lines[j].length-1-i:i]]
   if(!ink)continue
   const u=i-center,v=j-Math.floor(lines.length/2)
   g.fillStyle=ink
   g.fillRect(3+x+u,dy+y+v+Math.round(slope*u),1,1)
  }
 }
 const shut=row===2||row===5?wince:lids
 if(row===2||blink||row===5)stamp(shut,lx,ly)
 if(row===2||blink)stamp(shut,rx,ry,true)
 if(row===1){
  stamp(wide,lx,ly)
  stamp(wide,rx,ry,true)
 }
 if(row)stamp(mouths[row],mx,my)
 if(row>=3){
  const x=lx-2,y=ly+4
  g.fillStyle='#2095cf';g.fillRect(3+x,dy+y,2,3)
  g.fillStyle='#bfffff';g.fillRect(3+x,dy+y,1,2)
  if(row>=4){
   g.fillStyle='#ffe2ab'
   g.fillRect(3+rx+2,dy+ry+3,1,2)
  }
 }
}
// The collar and the head turn about different pivots. A pose records the
// projected eye line and the zipper where the two suit panels meet.
const closures=[
 [[57,80,.42],[54,80,.14],[55,80,0],[53,81,-.15],[55,81,-.43],[55,73,0],[56,70,0],[56,82,0],[55,85,0]],
 [[65,75,.38],[57,76,.13],[54,77,0],[51,76,-.12],[49,76,-.40],[55,69,0],[56,69,0],[55,79,0],[56,86,0]],
 [[59,75,.39],[58,75,.17],[55,74,0],[59,74,-.16],[48,73,-.41],[55,68,0],[56,68,0],[55,79,0],[55,85,0]]
]
// Pad centers are independent of the zipper. In a bank, the hands hold
// the controls while the upper arms rotate with the harness.
const pads=[
 [[24,68,67,51],[28,64,73,57],[29,63,80,63],[33,57,78,70],[38,51,82,76],[30,63,80,63],[30,62,80,62],[29,58,80,58],[27,57,80,57]],
 [[33,71,72,53],[34,65,72,59],[32,62,77,62],[33,59,75,66],[40,50,79,75],[32,61,77,61],[32,59,77,59],[30,57,78,57],[28,58,83,58]],
 [[19,58,66,53],[25,59,70,60],[28,60,77,60],[35,56,80,69],[41,45,87,58],[28,58,77,58],[28,59,76,59],[26,56,80,56],[25,51,82,51]]
]
const joints=features.map((poses,index)=>poses.map(([lx,ly,rx,ry],cell)=>{
 const [x,y,slope]=closures[index][cell]
 const [ax,ay,bx,by]=pads[index][cell]
 return [3+(lx+rx)/2,6+(ly+ry)/2,Math.atan2(ry-ly,rx-lx),x+3,y+6,-Math.atan(slope),ax+3,ay+6,bx+3,by+6]
}))
// Art supplies the view of the face, clothing, folds and flying hair.
// The skeleton supplies both axes, even with a single drawing on screen.
function chooseDrawing(m,dt){
 const roll=.38*m.lumbar.x+.42*m.chest.x+.2*m.head.x
 const pitch=.26*m.lumbar.y+.38*m.chest.y+.36*m.head.y
 const ax=Math.abs(roll),ay=Math.abs(pitch)
 const lateral=m.cell!==restCell&&m.cell<=4
 const along=ax>(lateral ? .86 : 1.16)*ay
 const amount=along?ax:ay
 const dir=along?(roll<0?'left':'right'):(pitch<0?'up':'down')
 const [mid,peak]=flightCels[dir]
 const edge=along ? .24:(pitch<0 ? .32:.20)
 const edge2=along ? .67:.72
 const next=amount<edge+(m.cell===restCell ? .035:-.035)?restCell:
  amount>edge2+(m.cell===peak?-.045:.02)?peak:mid
 // Keep the exposure short and finite, even if a finger holds a threshold.
 m.exposure=Math.min(1,m.exposure+dt/.066)
 if(next!==m.cell&&m.exposure>=.68){
  m.previous=m.cell
  m.cell=next
  m.exposure=Math.min(1,dt/.066)
 }
}
function posePair(m){
 return m.exposure>=1?{a:m.cell,b:m.cell,t:0}:{a:m.previous,b:m.cell,t:m.exposure}
}
// Three rigid links in seat space. Positive Z points toward the canopy.
// Project each link and a front surface offset into the orthographic
// cockpit camera. Feet, lap and sticks never receive a camera transform.
function spineLink(length,roll,pitch,depth){
 const x=Math.sin(roll),y=Math.cos(roll)
 const bend=length*Math.cos(pitch)-depth*Math.sin(pitch)
 return {x:bend*x,y:length-bend*y,z:length*Math.sin(pitch)+depth*(Math.cos(pitch)-1)}
}
function poseJoints(m){
 const neutral=joints[m.pilot][restCell],f=flightProfiles[m.pilot]
 const {lumbar,chest,head,hair}=m
 const limit=n=>Math.tanh(n*.97)
 const hipRoll=.42*limit(lumbar.x),ribRoll=.51*limit(chest.x)
 const gaze=.45*limit(head.x)
 const hipPitch=.45*limit(lumbar.y),ribPitch=.55*limit(chest.y),nod=.60*limit(head.y)
 const lower=spineLink(18,hipRoll,hipPitch,15)
 const upper=spineLink(22,ribRoll,ribPitch,9)
 const neck=spineLink(24,gaze,nod,12)
 const side=lower.x+upper.x,drop=lower.y+upper.y
 const strain=m.fatigue*m.fatigue
 const hx=neutral[0]+side+neck.x,hy=neutral[1]+drop+neck.y+strain*2.2
 const cx=neutral[3]+lower.x,cy=neutral[4]+lower.y
 const padsX=lower.x+.58*upper.x,padsY=3*(1-Math.cos(ribRoll))-5*limit(Math.max(0,chest.y))
 const reach=1.4*Math.tanh((lower.z+upper.z)/12)
 const pad=(k,sign)=>[
  neutral[k]+padsX+sign*(22*(Math.cos(ribRoll)-1)+reach),
  neutral[k+1]+padsY+sign*22*Math.sin(ribRoll)]
 // The head counter-rotates slightly to keep the eyes on the horizon.
 return [hx,hy,neutral[2]+gaze-.14*ribRoll,cx,cy,ribRoll,
  ...pad(6,-1),...pad(8,1),lower.x*.56,lower.y*.42,
  f.swing*limit(hair.x-head.x),f.swing*limit(hair.y-head.y)]
}
// The elbow follows the upper arm, while the lower arm stays constrained
// by the matching stick. Each arm has a separate hinge and rest position.
function elbows(points,baseline){
 const arms=[]
 for(const k of [6,8]){
  const side=k===6?-1:1
  const dx=points[k]-baseline[k],dy=points[k+1]-baseline[k+1]
  const anchorX=57+side*38,anchorY=108
  const length=Math.hypot(points[k]-anchorX,points[k+1]-anchorY)
  const flex=side*Math.min(4,Math.max(-2,(39-length)*.24))
  arms.push({x:(points[k]+anchorX)*.5+side*3+flex,
    y:(points[k+1]+anchorY)*.5,dx:dx*.5+flex,dy:dy*.5})
 }
 return arms
}
// Rasterize at native resolution, using the ink from one registered
// pose per sample. The cockpit and HUD never enter this pass.
const addressBuffers=[new Uint16Array(114*114),new Uint16Array(114*114)]
function jointMap(index,cell,target,slot=0){
 const source=joints[index][cell],neutral=joints[index][restCell]
 const [hx,hy,ha,cx,cy,ca,,,,,waistX,waistY,hairX,hairY]=target
 const arms=elbows(target,neutral),oldArms=elbows(source,neutral)
 const headAngle=source[2]-ha,chestAngle=source[5]-ca
 const hc=Math.cos(headAngle),hs=Math.sin(headAngle)
 const cc=Math.cos(chestAngle),cs=Math.sin(chestAngle)
 const n=portraitSize,indices=addressBuffers[slot]
 for(let y=0;y<n;y++){
  const head=1-smooth(hy+12,Math.max(hy+22,cy-10),y)
  const waist=smooth(cy-2,96,y),lock=smooth(95,104,y)
  const headX=source[0]-hc*hx-hs*(y-hy),headY=source[1]-hs*hx+hc*(y-hy)
  const suitX=source[3]-cc*cx-cs*(y-cy),suitY=source[4]-cs*cx+cc*(y-cy)
  const crown=smooth(5,23,hy-y)
  for(let x=0;x<n;x++){
   const side=x<cx?0:1,k=side?8:6,dx=x-target[k],dy=y-target[k+1]
   const pad=(1-smooth(40,440,dx*dx+dy*dy))*smooth(11,21,Math.abs(x-hx)+.4*Math.abs(y-hy))
   const reach=smooth(19,35,Math.abs(x-cx))
   const neck=head*(1-reach*smooth(hy+5,hy+26,y))
   const tips=Math.max(crown,smooth(14,29,Math.abs(x-hx))*(1-smooth(hy,hy+23,y)))
   const ribX=suitX+cc*x,ribY=suitY+cs*x
   const trunkX=ribX+waist*(x-waistX-ribX)
   const trunkY=ribY+waist*(y-waistY-ribY)
   const baseX=neck*(headX+hc*x-tips*hairX)+(1-neck)*trunkX
   const baseY=neck*(headY+hs*x-tips*hairY)+(1-neck)*trunkY
   const elbow=arms[side],old=oldArms[side]
   const hinge=reach*smooth(target[k+1]-4,elbow.y,y)
   const armX=baseX+hinge*(x+old.dx-elbow.dx-baseX)
   const armY=baseY+hinge*(y+old.dy-elbow.dy-baseY)
   const skinX=armX*(1-pad)+pad*(source[k]+cc*dx-cs*dy)
   const skinY=armY*(1-pad)+pad*(source[k+1]+cs*dx+cc*dy)
   const u=Math.round(skinX+lock*(x-skinX)),v=Math.round(skinY+lock*(y-skinY))
   indices[y*n+x]=u>=0&&u<n&&v>=0&&v<n?v*n+u:0
  }
 }
 return indices
}
let portraitParts
function drawInk(g,index,cell,m,row,blink,breath){
 g.clearRect(0,0,114,114)
 g.drawImage(poseSheets[index],cell%3*108,Math.floor(cell/3)*108,108,108,3,6,108,108)
 drawSuitMotion(g,index,cell,breath,m)
 drawFace(g,index,cell,row,blink)
}
// The old and new cels share all joint positions during the transition.
// Keep eyes and mouth on a single drawing, even in slow motion.
function drawPilot(ctx,index,m,row,blink,pose){
 if(!portraitParts){
  const paint=spriteSurface(true),output=paint.createImageData(114,114)
  portraitParts={paint,output,pixels:new Uint32Array(output.data.buffer)}
 }
 const {paint,output,pixels}=portraitParts
 const breath=breathFrame(m,index)
 if(pose!==undefined){
  drawInk(paint,index,pose,m,row,blink,breath)
  drawBreath(ctx,paint.canvas,joints[index][pose][1],breath)
  return
 }
 const {a,b,t}=posePair(m)
 const target=poseJoints(m),[hx,hy]=target
 const neutral=joints[index][restCell]
 drawInk(paint,index,a,m,row,blink,breath)
 if(t||a!==restCell||Math.abs(hx-neutral[0])+Math.abs(hy-neutral[1])>.04||
    Math.abs(target[12])+Math.abs(target[13])>.05||Math.abs(target[3]-neutral[3])>.04){
  const raw=paint.getImageData(0,0,114,114).data
  const src=new Uint32Array(raw.buffer),from=jointMap(index,a,target)
  if(t===0){
   for(let i=0;i<pixels.length;i++)pixels[i]=src[from[i]]
  }else{
   drawInk(paint,index,b,m,row,blink,breath)
   const next=paint.getImageData(0,0,114,114).data
   const dest=new Uint32Array(next.buffer),to=jointMap(index,b,target,1)
   const out=output.data,cloth=smooth(.04,.84,t),hair=smooth(.20,.97,t)
   for(let y=0,i=0;y<114;y++)for(let x=0;x<114;x++,i++){
    const u=from[i],v=to[i],face=Math.abs(x-hx)<15&&y>hy-9&&y<hy+15
    const w=face?(t<.5?0:1):y<hy+13?hair:cloth
    if(w===0||src[u]===dest[v])pixels[i]=src[u]
    else if(w===1)pixels[i]=dest[v]
    else{
     const left=raw[u*4+3]*(1-w),right=next[v*4+3]*w
     const alpha=left+right
     if(!alpha){pixels[i]=0;continue}
     for(let k=0;k<3;k++)out[i*4+k]=(left*raw[u*4+k]+right*next[v*4+k])/alpha
     out[i*4+3]=alpha
    }
   }
  }
  paint.putImageData(output,0,0)
 }
 // Use the same gloves and buckle in every view. The sleeves bend above.
 paint.clearRect(0,104,114,10)
 paint.drawImage(poseSheets[index],216,98,108,10,3,104,108,10)
 drawBreath(ctx,paint.canvas,hy,breath)
}
function renderPortrait(ctx,index,p,m,pose){
 const row=expressionRow(p),sheet=poseSheets[index]
 if(!sheet.naturalWidth||!sheet.complete){
  ctx.drawImage(avatars,index*114,Math.min(row,2)*114,114,114,6,5,114,114)
  return
 }
 const blink=m.blinkClock%[4.73,3.91,5.12][index]<.105
 ctx.save()
 ctx.translate(6,5)
 ctx.imageSmoothingEnabled=false
 ctx.drawImage(backrest(index,row===2||damageTier(p.hp,p.max)===3),0,0)
 drawPilot(ctx,index,m,row,blink,pose)
 ctx.restore()
}
