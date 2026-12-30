// Pilot coordinates in a 128-unit cockpit. Positive Y is down.
// Each key is [time, rib displacement, secondary displacement, roll].
const brakeKeys=[
 [0,0,0,0],[.045,.86,-.55,.7],[.09,1,-1,1],
 [.16,-.28,.86,-.22],[.25,.1,-.42,.1],[.35,0,.14,0],[.46,0,0,0]
]
const hitKeys=[
 [0,.8,-.5,.6],[.03,1,-1,1],[.085,1,-1,1],
 [.14,-.4,.95,-.52],[.235,.17,-.58,.18],[.32,-.09,.27,-.06],[.45,0,0,0]
]
function keyPose(keys,t){
 for(let i=1;i<keys.length;i++){
  const a=keys[i-1],b=keys[i]
  if(t>b[0])continue
  const u=(t-a[0])/(b[0]-a[0]),f=u*u*(3-2*u)
  return [1,2,3].map(k=>a[k]+(b[k]-a[k])*f)
 }
 return [0,0,0]
}
function createRig(){
 return {x:240,y:660,vx:0,vy:0,bank:0,pitch:0,headingX:0,
  age:1,hitAge:1,ix:0,iy:0,fx:0,elapsed:0,thrust:0,load:0,surge:0,surgeRate:0,neck:0}
}
function strikeRig(m,source,p){
 const x=source.vx??(p.x-source.x),y=source.vy??(p.y-source.y)
 const mag=Math.hypot(x,y)
 const scale=p.shield?.34:1
 m.ix=mag?scale*x/mag:0
 m.iy=mag?scale*y/mag:scale
 m.hitAge=0
 m.age=1
}
// Positive depth is toward the canopy camera. Forward acceleration loads
// the seat, braking pulls the upper body forward against the harness.
function advanceSurge(m,thrust,dt){
 // Filter short touch deltas before driving the torso. A slower component
 // unloads the harness gradually and supplies a small counter-motion on braking.
 const count=Math.max(1,Math.ceil(dt*120)),step=dt/count
 for(let i=0;i<count;i++){
  m.thrust+=(thrust-m.thrust)*(1-Math.exp(-step/.035))
  m.load+=(m.thrust-m.load)*(1-Math.exp(-step/.17))
  const target=m.thrust+.48*(m.thrust-m.load)
  m.surgeRate+=(270*(target-m.surge)-27*m.surgeRate)*step
  m.surge+=m.surgeRate*step
  m.neck+=(m.surge-m.neck)*(1-Math.exp(-step/.051))
 }
}
function advanceRig(m,x,y,dt){
 if(dt<=0)return
 m.age+=dt;m.elapsed+=dt;m.hitAge+=dt
 const blend=1-Math.exp(-dt/.032)
 const clamp=v=>Math.max(-760,Math.min(760,v))
 m.vx+=blend*(clamp((x-m.x)/dt)-m.vx)
 m.vy+=blend*(clamp((y-m.y)/dt)-m.vy)
 m.x=x;m.y=y
 const speed=Math.hypot(m.vx,m.vy)
 const f=Math.tanh(speed/225)/Math.max(speed,1)
 const tx=m.vx*f,ty=m.vy*f
 advanceSurge(m,Math.tanh(m.vy/240),dt)
 // Schmitt trigger keeps intermittent touch samples from retriggering a turn.
 const sign=(n,last)=>Math.abs(n)>.52?Math.sign(n):Math.abs(n)<.18?0:last
 const hx=sign(tx,m.headingX)
 if(hx!==m.headingX){
  const dx=hx-m.headingX
  m.fx=(Math.abs(dx)>1?1:.67)*Math.sign(dx)
  m.headingX=hx
  m.age=0
 }
 const weight=1-Math.exp(-dt/.043)
 m.bank+=weight*(tx-m.bank);m.pitch+=weight*(ty-m.pitch)
}
function pilotPose(m){
 const [press,trail,twist]=keyPose(brakeKeys,m.age)
 const [impact,after,roll]=keyPose(hitKeys,m.hitAge)
 const [,,late]=keyPose(brakeKeys,Math.max(0,m.age-.032))
 const breath=Math.sin(m.elapsed*2.9)
 const x=4.6*m.bank+1.75*press*m.fx+4.4*impact*m.ix
 const y=3.8*impact*m.iy
 const strike=Math.hypot(m.ix,m.iy)
 const lean=Math.max(-1.22,Math.min(1.22,m.surge))
 const headLean=Math.max(-1.24,Math.min(1.24,m.neck))
 const lift=3.45*trail*(.82*Math.abs(m.fx))-.105*m.surgeRate+3.6*after*strike
 const sway=2.9*trail*m.fx+2.6*after*m.ix
 const tilt=.069*m.bank+.03*twist*m.fx+.06*roll*m.ix
 return {
  x,y,tilt,breath,lean,headLean,
  yaw:.093*m.bank+.023*press*m.fx, nod:.085*(lean-headLean)+.06*impact*m.iy,
  headX:-1.25*late*m.fx-1.6*impact*m.ix,headY:1.6*headLean-1.7*impact*m.iy,
  left:lift+1.4*twist*m.fx+.65*breath,right:lift-1.4*twist*m.fx+.65*breath,
  sway
 }
}

// Build a continuous relief mesh. Bind the seat and instrument panel to the
// camera, the collar to the rib cage and the lower harness to the pelvis.
const grid=40, stride=grid+1, portraitSize=114, meshScale=portraitSize/128
const cockpitMeshes=[]
function smooth(lo,hi,x){
 const t=Math.max(0,Math.min(1,(x-lo)/(hi-lo)))
 return t*t*(3-2*t)
}
function buildMesh(pilot){
 const nodes=[]
 for(let j=0;j<=grid;j++)for(let i=0;i<=grid;i++){
  const x=128*i/grid-64,y=128*j/grid
  const dome=(cx,cy,w,h)=>1-smooth(0,1,Math.hypot((x-cx)/w,(y-cy)/h))
  const head=(1-smooth(43,60,y))*(1-smooth(20,37,Math.abs(x)))
  const jaw=dome(0,32,30,34)
  const chestY=[78,78,77][pilot]
  const l=dome(-11,chestY,22,23),r=dome(11,chestY,22,23)
  const shoulders=smooth(39,58,y)*(1-smooth(92,114,y))
  const width=22+13*shoulders
  const falloff=smooth(0,14,y)*(1-smooth(97,123,y))*(1-smooth(width,width+16,Math.abs(x)))
  const sternum=dome(0,68,42,48)
  const depth=13*jaw+7*sternum+13*(l+r)+3*shoulders
  // A pivot at the lap belt keeps the lower suit and seat stationary.
  const spine=Math.min(52,Math.max(0,106-y))
  const neck=Math.min(23,Math.max(0,54-y))
  const restraint=smooth(0,19,y)*(1-smooth(89,124,y))*(1-smooth(width-2,width+26,Math.abs(x)))
  nodes.push({restraint,x,y,head,l,r,falloff,depth,sternum,spine,neck})
 }
 return nodes
}
function projectMesh(nodes,p,coords){
 const ca=Math.cos(p.tilt),sa=Math.sin(p.tilt)
 const cb=Math.cos(p.yaw),sb=Math.sin(p.yaw)
 const cc=Math.cos(p.nod),sc=Math.sin(p.nod)
 // Spread depth motion across the shoulder seams on combined turns and hits.
 const blend=Math.min(1,Math.max(Math.abs(p.lean),Math.abs(p.headLean))*1.3)
 const backAngle=.222*p.lean,neckAngle=.18*p.headLean
 const sinBack=Math.sin(backAngle),sinNeck=Math.sin(neckAngle)
 const backRise=1-Math.cos(backAngle),neckRise=1-Math.cos(neckAngle)
 for(let i=0;i<nodes.length;i++){
  const n=nodes[i],x=n.x,y=n.y-62
  const w=n.falloff+(n.restraint-n.falloff)*blend
  const cup=n.l+n.r
  const dy=n.l*p.left+n.r*p.right
  const dx=cup*p.sway
  // Rest coordinates use the same camera as the deformed pose.
  const z=n.depth,base=1-z/225
  const u=x*base+dx,v=y*base+dy
  const depth=z+(.8*p.breath*n.sternum-.14*dy)
  const ux=u*cb+depth*sb,uz=depth*cb-u*sb
  const vy=v*cc-uz*sc,vz=uz*cc+v*sc
  // Project the harness, shoulders and head at separate depths. Keep
  // the apparent center near the collar instead of scaling the full tile.
  const travel=n.spine*sinBack+n.neck*sinNeck
  const bend=n.spine*backRise+n.neck*neckRise
  const zoom=225/(225-vz-travel)
  const px=(ux*ca-vy*sa+p.x+n.head*p.headX)*zoom
  const pitchOffset=bend+travel*.235
  const py=(ux*sa+vy*ca+p.y+pitchOffset+n.head*p.headY-p.breath*(.5+n.sternum*.55))*zoom
  coords[2*i]=(x+64+w*(px-x))*meshScale
  coords[2*i+1]=(y+62+w*(py-y))*meshScale
 }
}

// Small software rasterizer for the 114 px dashboard, including phones without WebGL.
let cockpitSurface,cockpitFrame,cockpitPixels,lastSample=-1,lastCell=-1,lastRig
const pilotTextures=new Map()
const vertices=new Float32Array(stride*stride*2)
function paintMesh(src,out,xy){
 const side=portraitSize,step=side/grid
 function triangle(ia,ib,ic,u,v,s){
  const ax=xy[ia],ay=xy[ia+1],bx=xy[ib],by=xy[ib+1],cx=xy[ic],cy=xy[ic+1]
  const det=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay)
  if(det<.00001)return
  const dudx=(cy-ay)/det,dudy=(ax-cx)/det,dvdx=(ay-by)/det,dvdy=(bx-ax)/det
  const left=Math.max(0,Math.floor(Math.min(ax,bx,cx)))
  const right=Math.min(side,Math.ceil(Math.max(ax,bx,cx)))
  const top=Math.max(0,Math.floor(Math.min(ay,by,cy)))
  const bottom=Math.min(side,Math.ceil(Math.max(ay,by,cy)))
  for(let y=top;y<bottom;y++){
   let f=(left+.5-ax)*dudx+(y+.5-ay)*dudy
   let g=(left+.5-ax)*dvdx+(y+.5-ay)*dvdy
   for(let x=left;x<right;x++,f+=dudx,g+=dvdx){
    if(f<-.00001||g<-.00001||f+g>1.00001)continue
    // Copy a whole palette entry. Interpolation would blur the eyes during turns.
    const tx=Math.min(side-1,Math.max(0,Math.floor(u+s*f)))
    const ty=Math.min(side-1,Math.max(0,Math.floor(v+s*g)))
    out[y*side+x]=src[ty*side+tx]
   }
  }
 }
 for(let j=0;j<grid;j++)for(let i=0;i<grid;i++){
  const k=2*(j*stride+i),q=k+stride*2
  triangle(k,k+2,q,i*step,j*step,step)
  triangle(q+2,q,k+2,(i+1)*step,(j+1)*step,-step)
 }
}
const stressFaces=new Image()
stressFaces.src='pixels/stress.png'
function expressionRow(p){
 if(p.hurt>0)return 2
 if(p.alarm>0)return 1
 const level=damageTier(p.hp,p.max)
 return level?level+2:0
}
function renderPortrait(ctx,column,p,m){
 const row=expressionRow(p)
 const damageFace=row>=3&&stressFaces.naturalWidth>0
 const key=3*(damageFace?row:row%3)+column
 if(!cockpitSurface){
  const small=document.createElement('canvas')
  small.width=small.height=portraitSize
  cockpitSurface=small.getContext('2d')
  cockpitFrame=cockpitSurface.createImageData(portraitSize,portraitSize)
  cockpitPixels=new Uint32Array(cockpitFrame.data.buffer)
 }
 if(!pilotTextures.has(key)){
  const tile=document.createElement('canvas')
  tile.width=tile.height=portraitSize
  const brush=tile.getContext('2d',{willReadFrequently:true})
  const w=avatars.naturalWidth/3,h=avatars.naturalHeight/3
  brush.imageSmoothingEnabled=false
  // Keep the cockpit and uniform registered when the face changes.
  const base=damageFace?(row===5?2:0):row%3
  brush.drawImage(avatars,w*column,h*base,w,h,0,0,portraitSize,portraitSize)
  if(damageFace){
   const tx=column*portraitSize+40,ty=(row-3)*portraitSize+19
   brush.drawImage(stressFaces,tx,ty,38,35,40,19,38,35)
  }
  pilotTextures.set(key,new Uint32Array(brush.getImageData(0,0,portraitSize,portraitSize).data.buffer))
 }
 const depthMotion=Math.abs(m.surgeRate)>.055||Math.abs(m.neck-m.surge)>.005
 const action=m.hitAge<.46||m.age<.48||Math.abs(m.bank)+Math.abs(m.pitch)>.1
 const sample=Math.floor(m.elapsed*(depthMotion?60:action?30:15))
 if(lastRig!==m||key!==lastCell||sample!==lastSample){
  if(!cockpitMeshes[column])cockpitMeshes[column]=buildMesh(column)
  projectMesh(cockpitMeshes[column],pilotPose(m),vertices)
  paintMesh(pilotTextures.get(key),cockpitPixels,vertices)
  cockpitSurface.putImageData(cockpitFrame,0,0)
  lastSample=sample;lastCell=key;lastRig=m
 }
 ctx.drawImage(cockpitSurface.canvas,6,5)
}
