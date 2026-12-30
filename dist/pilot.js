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
function createRig(pilot=0){
 return {pilot,loadX:0,loadY:0,supports:[createSupport(),createSupport()],
  x:240,y:660,vx:0,vy:0,bank:0,pitch:0,elapsed:0,hitAge:1,
  direction:'',desired:'',intent:'',cell:restCell,lean:0,leanRate:0,still:0,held:0,impact:'',shielded:false}
}
function strikeRig(m,source,p){
 const x=source.vx??(p.x-source.x),y=source.vy??(p.y-source.y)
 m.impact=Math.abs(x)>Math.abs(y)?(x<0?'left':'right'):(y<0?'up':'down')
 m.shielded=Boolean(p.shield)
 m.hitAge=0
 suitImpulse(m,x,y)
}
// All maneuvers travel along a drawing sequence. Carry velocity through
// the center when changing sides instead of pausing or resetting the rig.
function advanceCels(m,dt){
 const steps=Math.ceil(dt*180),h=dt/steps
 const effort=smooth(50,235,Math.hypot(m.vx,m.vy))
 for(let i=0;i<steps;i++){
  const age=m.hitAge-dt+(i+1)*h
  const struck=m.impact&&age<(m.shielded ? .125 : .2)
  const intent=struck?m.impact:m.desired
  if(intent!==m.intent){
   m.intent=intent
   m.held=0
  }
  if(!m.direction)m.direction=intent
  const active=m.direction&&m.direction===intent
  const reversing=intent&&!active
  let goal=0
  if(active){
   m.held+=h
   const middle=middlePoint(m.pilot,m.direction)
   const settle=smooth(.315,.64,m.held)
   goal=struck?(m.shielded?middle:1):middle*(.21+.79*effort)+(1-middle)*effort*(1-settle)
  }
  const speed=struck?7.4:reversing?4.9:3.85
  const difference=goal-m.lean
  const rate=reversing?-speed:Math.max(-speed,Math.min(speed,difference/(struck ? .04 : .069)))
  m.leanRate+=(rate-m.leanRate)*(1-Math.exp(-h/.028))
  const delta=m.leanRate*h
  if(reversing&&m.lean+delta<=0){
   m.direction=intent
   m.lean=-(m.lean+delta)
   m.leanRate=-m.leanRate
  }else if(Math.abs(difference)<.002||delta*difference>0&&Math.abs(delta)>=Math.abs(difference)){
   m.lean=goal
   m.leanRate=0
   if(!intent)m.direction=''
  }else m.lean=Math.max(0,Math.min(1,m.lean+delta))
 }
 const {a,b,t}=posePair(m)
 m.cell=t<.5?a:b
}
function advanceRig(m,x,y,dt){
 if(dt<=0)return
 m.elapsed+=dt;m.hitAge+=dt
 const blend=1-Math.exp(-dt/.032)
 const clamp=v=>Math.max(-760,Math.min(760,v))
 m.vx+=blend*(clamp((x-m.x)/dt)-m.vx)
 m.vy+=blend*(clamp((y-m.y)/dt)-m.vy)
 m.x=x;m.y=y
 // Preserve continuous ship controls, independent of the portrait's exposure time.
 const speed=Math.hypot(m.vx,m.vy),weight=1-Math.exp(-dt/.043)
 const f=Math.tanh(speed/225)/Math.max(speed,1)
 m.bank+=weight*(m.vx*f-m.bank);m.pitch+=weight*(m.vy*f-m.pitch)
 if(speed>65){
  // Hysteresis prevents alternating two drawings on a diagonal touch drag.
  const sideways=m.desired==='left'||m.desired==='right'
  const bias=m.desired?(sideways ? .79 : 1.25):1
  m.desired=Math.abs(m.vx)>=Math.abs(m.vy)*bias?
   (m.vx<0?'left':'right'):(m.vy<0?'up':'down')
  m.still=0
 }else if((m.still+=dt)>.042)m.desired=''
 advanceCels(m,dt)
 advanceSupports(m,dt)
}
function expressionRow(p){
 if(p.hurt>0)return 2
 if(p.alarm>0)return 1
 const level=damageTier(p.hp,p.max)
 return level?level+2:0
}
function shownCell(m){return m.cell}
function middlePoint(index,direction){
 if(direction==='down')return .32
 if(direction==='up')return .61
 return direction==='right'?[.32,.34,.30][index]:[.51,.49,.48][index]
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
 const t=(m.elapsed/[3.04,2.58,3.35][index])%1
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
function posePair(m){
 if(!m.direction)return {a:restCell,b:restCell,t:0}
 const [mid,peak]=flightCels[m.direction]
 const middle=middlePoint(m.pilot,m.direction)
 const near=m.lean<=middle
 const fraction=near?m.lean/middle:(m.lean-middle)/(1-middle)
 return {a:near?restCell:mid,b:near?mid:peak,t:Math.round(fraction*32)/32}
}
function poseJoints(m,pair=posePair(m)){
 const {a,b,t}=pair
 const frames=joints[m.pilot]
 if(!t)return frames[a]
 if(t===1)return frames[b]
 return frames[a].map((v,i)=>v+(frames[b][i]-v)*t)
}
// Cache integer sprite addresses for the articulated poses. A pose map
// contains native pixel indices for a single articulated drawing.
// The instrument panel and canopy are never part of the animated layer.
const jointMaps=new Map()
function jointMap(index,cell,target){
 const source=joints[index][cell]
 if(target===source)return null
 const key=index+':'+cell+':'+target.join(',')
 if(jointMaps.has(key))return jointMaps.get(key)
 const [hx,hy,ha,cx,cy,ca]=target
 const headAngle=source[2]-ha,chestAngle=source[5]-ca
 const hc=Math.cos(headAngle),hs=Math.sin(headAngle)
 const cc=Math.cos(chestAngle),cs=Math.sin(chestAngle)
 const n=portraitSize,indices=new Uint16Array(n*n)
 // Rigid skull and chest, with a short chain at the neck. The lower
 // spine is supported by the seat and the wrists stay on the controls.
 for(let y=0;y<n;y++){
  const head=1-smooth(hy+12,Math.max(hy+22,cy-10),y)
  const belt=1-smooth(cy,104,y)
  const headX=source[0]-hc*hx-hs*(y-hy),headY=source[1]-hs*hx+hc*(y-hy)
  const suitX=source[3]-cc*cx-cs*(y-cy),suitY=source[4]-cs*cx+cc*(y-cy)
  for(let x=0;x<n;x++){
   const k=x<cx?6:8,dx=x-target[k],dy=y-target[k+1]
   const pad=1-smooth(46,440,dx*dx+dy*dy)
   const reach=smooth(22,40,Math.abs(x-cx))
   const neck=head*(1-reach*smooth(hy+5,hy+26,y))
   const torso=(1-neck)*belt*(1-reach*smooth(57,99,y))
   const fixed=1-neck-torso
   const baseX=neck*(headX+hc*x)+torso*(suitX+cc*x)+fixed*x
   const baseY=neck*(headY+hs*x)+torso*(suitY+cs*x)+fixed*y
   const u=Math.round(baseX*(1-pad)+pad*(source[k]+cc*dx-cs*dy))
   const v=Math.round(baseY*(1-pad)+pad*(source[k+1]+cs*dx+cc*dy))
   indices[y*n+x]=u>=0&&u<n&&v>=0&&v<n?v*n+u:0
  }
 }
 if(jointMaps.size>=80)jointMaps.delete(jointMaps.keys().next().value)
 jointMaps.set(key,indices)
 return indices
}
let portraitParts
function drawInk(g,index,cell,m,row,blink,breath){
 g.clearRect(0,0,114,114)
 g.drawImage(poseSheets[index],cell%3*108,Math.floor(cell/3)*108,108,108,3,6,108,108)
 drawSuitMotion(g,index,cell,breath,m)
 drawFace(g,index,cell,row,blink)
}
// The shoulders start the change of drawing. Hair follows a little later.
// Expose only one expression at a time. Both drawings share joint positions,
// so the face and the suit cannot shake loose from the movement of the head.
function poseExposure(x,y,hx,hy,t){
 const dx=Math.abs(x-hx),dy=y-hy
 if(dx<15&&dy>=-8&&dy<15)return t<.5?0:1
 if(dy<-7||dy<15&&dx>15)return smooth(.40,.73,t)
 const delay=.09*smooth(68,102,y)
 return smooth(.30+delay,.58+delay,t)
}
function drawPilot(ctx,index,m,row,blink,pose){
 if(!portraitParts){
  const paint=spriteSurface(true),output=paint.createImageData(114,114)
  portraitParts={paint,output}
 }
 const {paint,output}=portraitParts
 const pair=pose===undefined?posePair(m):{a:pose,b:pose,t:0}
 const target=poseJoints(m,pair),[hx,hy]=target
 const breath=breathFrame(m,index)
 const {a,b,t}=pair
 if(!t||t===1){
  drawInk(paint,index,t?b:a,m,row,blink,breath)
 }else{
  const first=t>=.73?b:a
  drawInk(paint,index,first,m,row,blink,breath)
  const raw=paint.getImageData(0,0,114,114).data
  const src=new Uint32Array(raw.buffer),pixels=new Uint32Array(output.data.buffer)
  const from=jointMap(index,first,target)
  if(t<=.30||t>=.73){
   for(let i=0;i<pixels.length;i++)pixels[i]=src[from[i]]
  }else{
   drawInk(paint,index,b,m,row,blink,breath)
   const next=paint.getImageData(0,0,114,114).data
   const dest=new Uint32Array(next.buffer),to=jointMap(index,b,target)
   const out=output.data
   for(let y=0,i=0;y<114;y++)for(let x=0;x<114;x++,i++){
    const u=from[i],v=to[i]
    const w=poseExposure(x,y,hx,hy,t)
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
 drawBreath(ctx,paint.canvas,hy,breath)
}
function renderPortrait(ctx,index,p,m,pose){
 const row=expressionRow(p),sheet=poseSheets[index]
 if(!sheet.naturalWidth||!sheet.complete){
  ctx.drawImage(avatars,index*114,Math.min(row,2)*114,114,114,6,5,114,114)
  return
 }
 const blink=(m.elapsed+1.67)%[4.73,3.91,5.12][index]<.105
 ctx.save()
 ctx.translate(6,5)
 ctx.imageSmoothingEnabled=false
 ctx.drawImage(backrest(index,row===2||damageTier(p.hp,p.max)===3),0,0)
 drawPilot(ctx,index,m,row,blink,pose)
 ctx.restore()
}
