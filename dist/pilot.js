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
// A coupled pair of damped supports drives discrete, opaque pixel-art cels.
// Only the acceleration and pose transitions feed the springs. Holding a
// direction does not accumulate energy, and the ship never reads this state.
const suitSheets=['mika','vera','nyx'].map(name=>{
 const art=new Image()
 art.src='pixels/'+name+'-motion.webp'
 return art
})
const rollPositions=[-1,-.42,0,.42,1,0,0,0,0]
const seatPositions=[0,0,0,0,0,-.45,-1,.42,1]
const suitResponse=[
 {frequency:24,drag:14,travel:.94},
 {frequency:26,drag:14,travel:1},
 {frequency:22,drag:13,travel:.91}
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
  s.vx-=scale*(84*sideForce+side*15)
  s.vy-=scale*(155*vertical+76*Math.abs(sideForce)+42*side*sideForce)
 }
}
function advanceSupports(m,previous,dt){
 const {frequency,drag,travel}=suitResponse[m.pilot]
 const loadX=Math.tanh(m.vx/245),loadY=Math.tanh(m.vy/245)
 const dx=loadX-m.loadX,dy=loadY-m.loadY
 m.loadX=loadX;m.loadY=loadY
 const turn=rollPositions[m.cell]-rollPositions[previous]
 const pitch=seatPositions[m.cell]-seatPositions[previous]
 // Spread the flight impulse over a frame. Small fixed-size substeps retain
 // the same rebound on a 30 Hz phone and a high-refresh desktop display.
 const steps=Math.ceil(dt*240),h=dt/steps
 for(let k=0;k<steps;k++){
  const [left,right]=m.supports
  const linkX=64*(right.x-left.x),linkY=42*(right.y-left.y)
  for(let i=0;i<2;i++){
   const s=m.supports[i],side=2*i-1
   const rate=frequency*(1+side*.048)
   const outer=-side*(dx+.4*turn)
   const pushX=-66*dx-23*turn+side*(14*dy+6*pitch)
   const pushY=-106*dy-38*pitch+47*Math.abs(dx)+38*outer+14*Math.abs(turn)
   s.vx+=travel*pushX/steps-h*(rate*rate*s.x+1.15*drag*s.vx+side*linkX)
   s.vy+=travel*pushY/steps-h*(rate*rate*s.y+drag*s.vy+side*linkY)
   s.x+=s.vx*h;s.y+=s.vy*h
   if(Math.abs(s.x)>2.5){s.x=Math.sign(s.x)*2.5;s.vx*=-.16}
   if(Math.abs(s.y)>4.5){s.y=Math.sign(s.y)*4.5;s.vy*=-.16}
  }
 }
 // A slight dead band avoids flickering across pixel boundaries.
 const snap=(last,n,max)=>Math.abs(last-n)<.58?last:Math.max(-max,Math.min(max,Math.round(n)))
 for(const s of m.supports){
  s.frameX=snap(s.frameX,s.x,2)
  s.frameY=snap(s.frameY,s.y,4)
 }
}
function drawSuitMotion(ctx,index,cell,step,m){
 const sheet=suitSheets[index]
 if(!sheet.complete||!sheet.naturalWidth)return
 // As the shoulders rise the supported material lags, then catches up
 // before the collar drops. Offsets are relative to the current breath cel.
 const breath=[0,1,1,0,-1,-1,0,0][step]
 for(let side=0;side<2;side++){
  const {frameX,frameY}=m.supports[side]
  const y=Math.min(4,Math.max(-4,frameY+breath))
  if(y===0&&frameX===0)continue
  const row=(y+4)*5+frameX+2
  ctx.drawImage(sheet,36*(cell*2+side),44*row,36,44,side?48:33,54-breathCels[step][0],36,44)
 }
}
function createRig(pilot=0){
 return {pilot,loadX:0,loadY:0,supports:[createSupport(),createSupport()],
  x:240,y:660,vx:0,vy:0,bank:0,pitch:0,elapsed:0,hitAge:1,
  direction:'',desired:'',cell:restCell,timer:0,still:0,held:0,impact:'',shielded:false}
}
function strikeRig(m,source,p){
 const x=source.vx??(p.x-source.x),y=source.vy??(p.y-source.y)
 m.impact=Math.abs(x)>Math.abs(y)?(x<0?'left':'right'):(y<0?'up':'down')
 m.shielded=Boolean(p.shield)
 m.hitAge=0
 suitImpulse(m,x,y)
}
// Change drawings at the shoulder, then follow through with the head and hair.
// Reversals always pass through the matching intermediate and center drawings.
function advanceCels(m,dt){
 m.timer=Math.max(0,m.timer-dt)
 m.held+=dt
 if(m.timer>0)return
 if(m.direction!==m.desired){
  if(m.direction){
   const [middle,peak]=flightCels[m.direction]
   if(m.cell===peak){
    m.cell=middle
    m.timer=m.desired ? .046 : .072
   }else{
    m.cell=restCell
    m.direction=''
    m.timer=.038
   }
  }else{
   m.direction=m.desired
   m.held=0
   m.cell=flightCels[m.direction][0]
   m.timer=.072
  }
 }else if(m.direction){
  const [middle,peak]=flightCels[m.direction]
  // Hair lifts only on the initial impulse, then falls back under its weight.
  const sideways=m.direction==='left'||m.direction==='right'
  m.cell=Math.hypot(m.vx,m.vy)>160&&m.held<(sideways ? .32 : .26)?peak:middle
 }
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
 const previous=m.cell
 advanceCels(m,dt)
 advanceSupports(m,previous,dt)
}
function expressionRow(p){
 if(p.hurt>0)return 2
 if(p.alarm>0)return 1
 const level=damageTier(p.hp,p.max)
 return level?level+2:0
}
function shownCell(m){
 if(m.hitAge>=.32||!m.impact)return m.cell
 const [middle,peak]=flightCels[m.impact]
 if(m.shielded)return m.hitAge<.11?middle:m.cell
 if(m.hitAge<.04)return middle
 if(m.hitAge<.15)return peak
 if(m.hitAge<.22)return middle
 if(m.hitAge<.27)return restCell
 return flightCels[{left:'right',right:'left',up:'down',down:'up'}[m.impact]][0]
}
function spriteSurface(){
 const tile=document.createElement('canvas')
 tile.width=tile.height=portraitSize
 const g=tile.getContext('2d')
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
// Exposures of shoulders, chin and lower suit in native pixels. The lap belt
// and hands never leave the controls. Inhale is shorter than exhale.
const breathCels=[
 [0,0,0],[1,0,0],[2,1,0],[3,1,1],[3,2,1],[2,2,1],[1,1,0],[0,1,0]
]
const breathEnds=[.12,.22,.30,.38,.52,.64,.76,.84,1]
function breathCell(m,index){
 const phase=(m.elapsed/[3.04,2.58,3.35][index])%1
 const step=breathEnds.findIndex(t=>phase<t)
 return step%breathCels.length
}
const breathingFrames=new Map()
function uniformFrame(index,cell,step){
 const id=(index*9+cell)*8+step
 if(breathingFrames.has(id))return breathingFrames.get(id)
 const g=spriteSurface(),art=poseSheets[index]
 const x=cell%3*poseSize,y=Math.floor(cell/3)*poseSize
 const [shoulder,head,waist]=breathCels[step]
 const neck=features[index][cell][5]+7
 // Integer, one-to-one sprite cuts. Cover the seam under the chin and
 // expose extra rows of the flight suit at the waist during inhalation.
 function layer(first,end,lift){
  g.drawImage(art,x,y+first,poseSize,end-first,3,6+first-lift,poseSize,end-first)
 }
 layer(95,108,0)
 layer(91,95+waist,waist)
 layer(neck,91+shoulder-waist,shoulder)
 layer(0,neck+Math.max(0,head-shoulder),head)
 breathingFrames.set(id,g.canvas)
 return g.canvas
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
function drawFace(g,index,cell,step,row,blink){
 if(!row&&!blink)return
 const [lx,ly,rx,ry,mx,my]=features[index][cell]
 const [s,d,c]=facePaint[index]
 const palette={s,d,c,k:'#190e24',i:'#271634',w:'#fff6e0',r:'#580e2a',p:'#ff5770'}
 const dy=6-breathCels[step][1],slope=(ry-ly)/(rx-lx)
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
function renderPortrait(ctx,index,p,m,cell=shownCell(m)){
 const row=expressionRow(p),sheet=poseSheets[index]
 if(!sheet.naturalWidth||!sheet.complete){
  ctx.drawImage(avatars,index*114,Math.min(row,2)*114,114,114,6,5,114,114)
  return
 }
 const step=breathCell(m,index)
 const blink=(m.elapsed+1.67)%[4.73,3.91,5.12][index]<.105
 ctx.save()
 ctx.translate(6,5)
 ctx.imageSmoothingEnabled=false
 ctx.drawImage(backrest(index,row===2||damageTier(p.hp,p.max)===3),0,0)
 ctx.drawImage(uniformFrame(index,cell,step),0,0)
 drawSuitMotion(ctx,index,cell,step,m)
 drawFace(ctx,index,cell,step,row,blink)
 ctx.restore()
}
