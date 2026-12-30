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
// Relative motion in the seat's local frame, in native portrait pixels.
// Each side has a spring, a soft limit, and a shared load at the sternum.
const suitResponse=[
 {frequency:19.3,drag:15.9,travel:1,transfer:.036},
 {frequency:21.0,drag:16.5,travel:1.04,transfer:.032},
 {frequency:17.5,drag:15.5,travel:.89,transfer:.043}
]
function createSupport(side){
 return {side,x:0,y:0,vx:0,vy:0,hitX:0,hitY:0,frameX:0,frameY:0}
}
function suitImpulse(m,x,y){
 const length=Math.hypot(x,y)||1
 const lateral=x/length,vertical=y/length
 const force=m.shielded ? .30 : 1
 for(const s of m.supports){
  s.hitX-=force*(61*lateral+s.side*6*Math.abs(vertical))
  s.hitY-=force*(128*vertical+47*Math.abs(lateral)+29*s.side*lateral)
 }
}
// Sample the same substeps as the spine. The difference in angular speed
// produces secondary motion when the torso decelerates or reverses.
function advanceSupports(m,h,intensity){
 const profile=suitResponse[m.pilot]
 const {frequency,travel,transfer}=profile
 const calm=1-intensity
 const drag=12.9+(profile.drag-12.9)*smooth(.18,.34,m.hitAge)+calm*9.2
 const response=travel*(1-.34*calm)
 const feed=1-Math.exp(-h/(.044+.025*calm)),release=1-Math.exp(-h/transfer)
 const dx=(Math.tanh(m.telemetry.vx/245)-m.loadX)*feed
 const dy=(Math.tanh(m.telemetry.vy/245)-m.loadY)*feed
 m.loadX+=dx;m.loadY+=dy
 const roll=5.8*Math.tanh(m.chest.vx/5.8),pitch=5.8*Math.tanh(m.chest.vy/5.8)
 const dr=roll-m.lastRoll,dp=pitch-m.lastPitch
 m.lastRoll=roll;m.lastPitch=pitch
 const [left,right]=m.supports
 const linkX=128*(right.x-left.x)+6*(right.vx-left.vx)
 const linkY=68*(right.y-left.y)+3.6*(right.vy-left.vy)
 for(const s of m.supports){
  const side=s.side,rate=frequency*(1+side*.018)
  const pushX=-79*dx+side*11*dy-2.65*dr
  const pushY=-95*dy+23*Math.abs(dx)-side*30*dx-3.0*dp-side*1.65*dr
  s.vx+=response*pushX+release*s.hitX-h*(rate*rate*s.x+1.14*drag*s.vx+side*linkX)
  s.vy+=response*pushY+release*s.hitY-h*(rate*rate*s.y+drag*s.vy+side*linkY)
  s.hitX*=1-release;s.hitY*=1-release
  s.x+=s.vx*h;s.y+=s.vy*h
 }
}
function sampleSupports(m){
 const [left,right]=m.supports
 for(const s of m.supports){
  s.frameX=panelTravel(.76*s.x+.12*(left.x+right.x),2)
  s.frameY=panelTravel(.84*s.y+.08*(left.y+right.y),4)
 }
}
function panelTravel(value,limit){
 const size=Math.abs(value),knee=limit*.75
 if(size<.035)return value*smooth(.015,.035,size)
 if(size<=knee)return value
 return Math.sign(value)*(knee+(limit-knee)*Math.tanh((size-knee)/(limit-knee)))
}
// The portrait receives positions from the simulation, including wall stops
// and touch drags. All rates below are in seconds, angles in radians.
// Tuning constants describe the three suits and seats, not measured G loads.
const flightProfiles=[
 {gain:.96,rate:1.04,damping:.81,hair:20,swing:2.1,breath:3.04},
 {gain:1.12,rate:1.11,damping:.73,hair:15,swing:4.4,breath:2.58},
 {gain:1.04,rate:.92,damping:.78,hair:12,swing:3.8,breath:3.35}
]
function jointState(){return {x:0,y:0,vx:0,vy:0,hitX:0,hitY:0}}
function createRig(pilot=0){
 return {pilot,loadX:0,loadY:0,lastRoll:0,lastPitch:0,supports:[createSupport(-1),createSupport(1)],
  x:240,y:660,vx:0,vy:0,bank:0,pitch:0,elapsed:0,hitAge:1,surge:0,
  cell:restCell,viewAge:1,shielded:false,
  telemetry:{vx:0,vy:0,ax:0,ay:0,jx:0,jy:0},
  lumbar:jointState(),chest:jointState(),head:jointState(),hair:jointState(),
  crestLift:0,breathing:0,blinkClock:1.67,fatigue:0,stress:0}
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
  part.hitX+=dx*kick*force
  part.hitY+=dy*kick*force
 }
 suitImpulse(m,dx,dy)
}
function followJoint(part,x,y,rate,damping,h){
 // Transfer the impact through the seat over several frames. Keep any
 // residual force so another hit can combine with the current motion.
 const fraction=1-Math.exp(-h/.072)
 part.vx+=part.hitX*fraction;part.vy+=part.hitY*fraction
 part.hitX*=1-fraction;part.hitY*=1-fraction
 const drag=2*rate*damping,stiffness=rate*rate
 part.vx+=h*((x-part.x)*stiffness-drag*part.vx)
 part.vy+=h*((y-part.y)*stiffness-drag*part.vy)
 // Combined diagonal travel must not advance both axes at full speed
 // when a reversal coincides with an impact.
 const speed=Math.hypot(part.vx,part.vy)
 const fractionOfStep=speed>5.8?5.8/speed:1
 part.x+=part.vx*h*fractionOfStep;part.y+=part.vy*h*fractionOfStep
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
 const cruise=[330,390,260][m.pilot]
 const attack=1-Math.exp(-h/.016),release=1-Math.exp(-h/.22)
 for(let i=0;i<count;i++){
  m.hitAge+=h
  const dvx=(vx-s.vx)*speedMix,dvy=(vy-s.vy)*speedMix
  s.vx+=dvx;s.vy+=dvy
  const dax=(dvx/h-s.ax)*accelMix,day=(dvy/h-s.ay)*accelMix
  s.ax+=dax;s.ay+=day
  s.jx+=(dax/h-s.jx)*jerkMix;s.jy+=(day/h-s.jy)*jerkMix
  // Screen right pushes the pilot left. Flight toward the top presses
  // her back into the seat. Braking pitches her forward into the harness.
  // Compare the filtered acceleration to a single full-speed start.
  // A reversal at speed produces roughly twice that acceleration. Ease
  // into the stronger response quickly, then let it settle gradually.
  const change=.15*Math.hypot(s.ax,s.ay)/cruise
  const surge=smooth(1.29,1.85,change)
  m.surge+=(surge-m.surge)*(surge>m.surge?attack:release)
  const impact=1-smooth(.18,.40,m.hitAge)
  const intensity=1-(1-m.surge)*(1-impact)
  const calm=1-intensity
  const load=(a,j)=>a/2110+(.018+.087*intensity)*Math.tanh(j/42000)
  const x=-load(s.ax,s.jx),y=load(s.ay,s.jy)
  const factor=f.gain*(1-.30*calm)/Math.pow(1+(x*x+y*y)**2,.25)
  const roll=x*factor,nod=y*factor
  m.fatigue+=(damage-m.fatigue)*(1-Math.exp(-h/.23))
  m.stress+=(Math.min(1,Math.hypot(roll,nod)+.65*Math.exp(-m.hitAge*6))-m.stress)*(1-Math.exp(-h/.26))
  const slump=m.fatigue*m.fatigue
  const rate=f.rate*(1-.115*calm),damping=f.damping+.12*calm
  followJoint(lumbar,roll,nod+.10*slump,24*rate,damping,h)
  followJoint(chest,.77*lumbar.x+.32*roll,.77*lumbar.y+.32*nod+.13*slump,21*rate,damping,h)
  advanceSupports(m,h,intensity)
  followJoint(head,.76*chest.x+.16*roll,.90*chest.y+.16*nod+.16*slump,22*rate,.81+.10*calm,h)
  followJoint(hair,head.x,head.y,f.hair,.62+.16*calm,h)
  const lift=smooth(.18,.96,.68*head.y+.32*hair.y)
  const limit=(3.5+2.5*intensity)*h
  m.crestLift+=Math.max(-limit,Math.min(limit,(lift-m.crestLift)*(1-Math.exp(-h/(.016+.023*calm)))))
  m.breathing+=(1+.65*m.fatigue+.28*m.stress)*h/f.breath
  m.blinkClock+=h*(1+.5*m.fatigue)
 }
 chooseDrawing(m,dt)
}
function advanceRig(m,x,y,dt,p){
 if(dt<=0)return
 m.elapsed+=dt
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
 sampleSupports(m)
}
function expressionRow(p){
 if(p.hurt>0)return 2
 if(p.alarm>0)return 1
 const level=damageTier(p.hp,p.max)
 return level?level+2:0
}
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
// Evaluate a continuous breath at the current time. Its slope is zero
// at the ends of both phases, including the wrap to the next inhale.
function breathFrame(m){
 const phase=m.breathing%1
 const lift=delay=>smooth(.012+delay,.402+delay,phase)-smooth(.42+delay,.946+delay,phase)
 const chest=lift(0),follow=lift(.047)
 return {chest:2.6*chest,chin:1.75*follow,belt:.88*lift(.025),
  lag:3.35*(chest-follow)}
}
const facePaint=[
 ['#ffb580','#f17c52','#58dfff'],
 ['#ffbc82','#e87140','#ffab21'],
 ['#ed743b','#ae341f','#e561ff']
]
// Tiny feature sprites follow the eye line of each cel, including banked poses.
const lids=['.dddddd..','dsssssssd','sssssssss','kkssssssk','.kkkkkkk.','..ddddd..']
const halfLids=['.ddddddd.','dsssssssd','skkkkkkks','kkwcciwkk','.dwciwwd.','..ddddd..']
const wince=['.ddssssss','ssssssssd','kksssskkk','skkkkkkks','ssskkksss','.ddddddd.']
const wide=['.kkkkkk..','kkwiwikk.','kwcikiwwk','swciicwwk','.wwccwws.','..dkkkd..']
const mouths=[
 [],
 ['..kkk..','.kwwwk.','skrrrks','skrppks','.dkkkd.'],
 ['.kkkkk.','kwwwwwk','krrrrrk','krppprk','.kkkkk.'],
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
 const shut=row===2||row===5?wince:blink===1?halfLids:lids
 if(row===2||blink||row===5)stamp(shut,lx,ly)
 if(row===2||blink)stamp(shut,rx,ry,true)
 if(row===1){
  stamp(wide,lx,ly)
  stamp(wide,rx,ry,true)
 }
 if(row)stamp(mouths[row],mx,my-(row===2&&cell!==restCell?1:0))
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
// The face is a single inked view, selected from the head's motion.
// A dead band keeps a sustained diagonal from alternating drawings.
function selectHead(index,roll,pitch,last=restCell){
 const vertical=last>=5
 const usePitch=Math.abs(pitch)>(vertical ? .51 : .76)*Math.abs(roll)
 const along=usePitch?pitch:roll
 const direction=usePitch?(along<0?'up':'down'):(along<0?'left':'right')
 const [mid,peak]=flightCels[direction]
 const amount=Math.abs(along)
 const threshold=usePitch ? .29:.43
 if(amount<threshold+(last===restCell ? .045:-.045))return restCell
 // Keep the braid on the same side of the head at every bank angle.
 if(index===2&&!usePitch)return mid
 const edge=usePitch ? .72:.79
 return amount>=edge+(last===peak?-.05:.025)?peak:mid
}
function chooseDrawing(m,dt){
 m.viewAge+=dt
 let next=selectHead(m.pilot,m.head.x,m.head.y,m.cell)
 // Pass through an adjacent view even on a one-frame stick reversal.
 if(m.cell!==restCell&&next!==m.cell){
  const path=Object.values(flightCels).find(pair=>pair.includes(m.cell))
  if(next!==path[0]&&next!==path[1])next=m.cell===path[1]?path[0]:restCell
 }else if(m.cell===restCell&&next!==restCell){
  next=Object.values(flightCels).find(pair=>pair.includes(next))[0]
 }
 if(next!==m.cell&&m.viewAge>=.055){
  m.cell=next
  m.viewAge=0
 }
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
function renderPortrait(ctx,index,p,m){
 const row=expressionRow(p),sheet=poseSheets[index]
 if(!sheet.naturalWidth||!sheet.complete){
  ctx.drawImage(avatars,index*114,Math.min(row,2)*114,114,114,6,5,114,114)
  return
 }
 const phase=m.blinkClock%[4.73,3.91,5.12][index]
 const blink=phase<.035?1:phase<.105?2:phase<.145?1:0
 ctx.save()
 ctx.translate(6,5)
 ctx.imageSmoothingEnabled=false
 ctx.drawImage(backrest(index,row===2||damageTier(p.hp,p.max)===3),0,0)
 drawPilot(ctx,index,m,row,blink)
 ctx.restore()
}
