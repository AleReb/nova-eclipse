// Local coordinates in the original 108px atlas. Trace seams once, at load
// time. Every part keeps its native proportions throughout the maneuver.
const flightKits=[
 {
  heads:[
   [0,57,24,57,30,53,37,55,42,52,44,46,50,41,78,39,108,39],
   [0,49,31,49,32,45,39,48,47,51,51,50,57,45,65,41,80,41,108,42],
   [0,45,43,45,46,43,52,49,57,50,63,44,70,44,108,42],
   [0,44,44,44,48,46,53,51,60,51,66,47,76,46,108,44],
   [0,40,44,40,56,43,63,47,70,54,78,55,86,51,108,54],
   [0,46,44,46,48,42,54,44,59,44,62,41,70,44,108,44],
   [0,45,45,45,48,39,51,38,56,35,61,38,66,43,108,44],
   [0,46,36,46,42,49,49,55,56,56,62,52,68,49,72,46,108,46],
   [0,43,31,43,32,58,40,61,49,68,55,71,64,65,72,60,75,43,108,41]
  ],
  back:[38,48,46,45,49,45,50,51,62,51,63,45,70,46,70,54,78,55,76,61,80,69,78,75,68,80,49,80,34,77,30,70,34,61,33,55,41,54],
  front:[38,48,44,46,49,55,57,57,62,52,65,47,70,48,68,54,77,55,76,67,82,75,79,84,67,89,44,89,32,87,28,78,31,66,33,57,40,54],
  align:[[56,78],[55,83]],
  chest:[37,48,40,45,48,44,51,51,59,51,63,44,70,45,74,48,69,53,69,56,77,57,76,67,81,74,79,82,72,87,64,88,46,88,34,85,29,80,29,73,34,66,33,58,41,57,41,53],
  waist:[36,80,75,80,72,89,70,99,40,99,38,89],
  hem:[28,97,38,97,38,98,71,98,73,96,80,97,85,108,25,108],
  arm:[15,54,33,49,43,56,35,62,34,69,30,76,28,84,16,84,16,75,12,69],
  sleeve:[16,79,26,77,32,83,28,92,24,102,9,101,12,86],
  palm:[1,98,15,96,24,99,27,108,0,108],
  hinge:[29,62,21,84,16,99],mirror:55,
  nape:[48,35,63,35,63,41,63,56,48,56,48,41],neck:[55,52],inks:['#17132a','#382b67','#8f8bc4','#eeeeff']
 },{
  heads:[
   [0,60,29,60,32,50,38,53,45,54,50,48,51,41,69,40,75,39,89,50,101,52,108,51],
   [0,46,37,46,47,50,52,50,60,42,75,41,95,55,108,54],
   [0,45,39,45,46,44,50,50,55,50,61,44,69,45,77,50,87,53,108,53],
   [0,53,29,51,40,44,48,42,55,48,61,49,67,44,81,49,108,51],
   [0,54,23,54,31,40,45,36,59,38,68,49,73,52,83,51,94,47,108,46],
   [0,41,42,41,47,39,52,41,59,41,63,38,81,42,86,51,108,51],
   [0,40,42,40,51,33,58,32,65,37,77,40,108,49],
   [0,40,31,41,41,48,49,54,57,56,63,51,73,44,80,40,108,41],
   [0,41,29,41,37,60,42,66,50,73,56,74,64,70,71,59,76,42,108,40]
  ],
  back:[32,41,47,40,48,48,62,48,64,40,79,41,71,49,77,54,77,59,74,64,78,73,72,81,39,81,34,76,32,67,36,60,34,51,38,49],
  front:[32,46,44,48,51,55,58,55,65,49,75,46,72,54,78,56,76,66,81,76,77,84,71,87,41,87,34,83,30,73,34,62,32,55,35,52],
  align:[[55,75],[54,79]],
  chest:[30,47,39,44,45,44,48,51,58,51,61,44,68,45,75,48,69,53,77,55,78,63,74,67,78,78,73,86,66,88,42,88,34,83,32,76,36,64,31,62,31,56,36,53],
  waist:[32,79,77,79,76,90,72,99,35,99,33,89],
  hem:[25,98,35,97,73,97,83,99,84,108,25,108],
  arm:[16,53,30,51,39,54,35,66,33,77,37,84,25,88,9,86,10,69],
  sleeve:[8,76,17,73,31,75,35,83,28,90,26,100,12,101,8,89],
  palm:[0,96,15,96,26,98,29,108,0,108],
  hinge:[28,63,21,82,19,99],mirror:54,
  nape:[48,31,63,31,63,39,63,53,48,53,48,39],neck:[54,54],inks:['#160f27','#713819','#db6006','#ffac16']
 },{
  heads:[
   [0,48,20,47,27,43,32,47,38,48,45,41,55,40,59,36,65,32,70,29,108,26],
   [0,47,30,45,36,44,42,48,48,46,57,41,65,41,69,36,76,37,108,38],
   [0,43,35,43,41,41,46,41,50,46,55,47,60,42,69,41,76,42,83,37,108,35],
   [0,43,41,42,47,40,55,45,60,44,66,41,78,41,84,38,108,37],
   [0,23,45,24,60,32,66,40,72,47,79,47,84,45,93,45,108,41],
   [0,41,36,41,43,39,50,39,56,41,63,38,71,42,79,40,108,40],
   [0,40,40,40,48,36,54,34,61,37,70,40,78,37,108,36],
   [0,41,35,41,41,43,49,51,55,53,64,46,73,43,80,40,108,38],
   [0,30,28,30,31,42,36,48,37,59,47,65,53,70,60,68,70,57,74,45,76,41,78,36,108,36]
  ],
  back:[36,46,39,43,47,43,48,49,61,49,63,42,69,43,69,50,74,54,77,66,73,77,69,82,38,82,33,74,33,61,36,54,41,52],
  front:[37,43,45,47,50,54,56,54,65,46,70,49,69,55,74,57,75,64,75,78,70,86,38,86,33,81,31,67,36,54,40,52],
  align:[[55,74],[55,79]],
  chest:[36,45,41,42,46,42,49,49,58,49,62,41,68,42,70,46,67,52,73,55,77,67,74,80,70,85,36,85,32,79,31,64,35,53,41,51],
  waist:[32,78,73,78,71,99,35,99],
  hem:[27,98,34,96,75,96,82,99,83,108,26,108],
  arm:[12,48,32,47,41,56,34,66,31,76,31,86,17,85,14,74,11,68],
  sleeve:[15,79,29,78,32,84,29,91,24,102,8,102,12,85],
  palm:[1,98,16,96,26,99,29,108,0,108],
  hinge:[26,60,22,84,16,99],mirror:54,
  braid:[66,40,74,34,81,39,88,47,93,55,93,61,91,67,84,68,77,62,76,55,71,52],
  tail:[81,66,90,66,93,77,88,86,81,94,78,96,73,89,74,81,80,76],
  nape:[48,32,63,32,63,39,63,53,48,53,48,39],neck:[54,51],inks:['#180c31','#3e1c6e','#8562c6','#ffcf23']
 }
]
const assembledKits=new Map()
function partCanvas(size=108){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=size
 const g=canvas.getContext('2d')
 g.imageSmoothingEnabled=false
 return g
}
// Snap the traced cut to pixel centers. Canvas clipping alone would leave
// half-transparent lines on the seams when the joints overlap.
function cutSprite(index,cell,outline){
 const g=partCanvas()
 const sx=(cell%3)*108,sy=Math.floor(cell/3)*108
 for(let y=0;y<108;y++){
  const row=y+.5,edges=[]
  for(let i=0,k=outline.length-2;i<outline.length;k=i,i+=2){
   const a=outline[k+1],b=outline[i+1]
   if((a>row)===(b>row))continue
   const x=outline[k]+(row-a)*(outline[i]-outline[k])/(b-a)
   edges.push(Math.round(x))
  }
  edges.sort((a,b)=>a-b)
  for(let i=0;i<edges.length;i+=2){
   const x=edges[i],w=edges[i+1]-x
   if(w>0)g.drawImage(poseSheets[index],sx+x,sy+y,w,1,x,y,w,1)
  }
 }
 return g.canvas
}
// Short, ribbed elbow gussets sit beneath both sleeve ends. They keep
// their own length as the shoulder and the control grip move apart.
function elbowGuard(spec,mirror){
 const g=partCanvas(22)
 const box=(x,y,w,h,k)=>{g.fillStyle=spec.inks[k];g.fillRect(x,y,w,h)}
 if(mirror){g.translate(22,0);g.scale(-1,1)}
 box(5,1,12,20,0)
 box(4,3,14,16,0)
 box(6,2,10,18,1)
 for(let i=0;i<4;i++){
  const y=2+i*5
  box(6,y,10,1,0)
  box(6,y+1,7,2,2)
  box(6,y+1,4,1,3)
  box(14,y+2,2,2,2)
 }
 return g.canvas
}
// Carry the fabric and the zipper up behind the floating upper plates.
// The hidden rows are part of one rigid sprite, built just once.
function waistLining(index,art,spec){
 const g=partCanvas()
 const top=spec.waist[1]
 const start=[37,34,36][index],end=[74,75,73][index]
 for(let y=64;y<top;y++){
  const inset=Math.max(0,Math.ceil((72-y)/2))
  const x=start+inset,width=end-inset-x
  g.fillStyle=spec.inks[0];g.fillRect(x-1,y,width+2,1)
  g.drawImage(art,x,top+1+(y%2),width,1,x,y,width,1)
 }
 g.drawImage(art,0,0)
 return g.canvas
}
// The outer panels, piping and badge travel together. Each row follows
// the neckline of a specific inked torso (level, reclined, braced).
const panelCuts=[
 [
  [55,42,64,49,69,54,76,86,34,83,30,76,34,69],
  [56,44,58,51,64,55,71,78,35,76,32,68,36,62],
  [55,42,65,50,71,54,78,88,33,86,29,77,33,70]
 ],[
  [54,41,63,48,67,53,72,81,43,80,39,75,39,69],
  [55,42,58,50,63,54,68,78,42,76,40,71,40,65],
  [54,40,65,48,71,53,78,85,41,84,38,78,38,71]
 ],[
  [55,43,63,50,68,54,74,80,44,79,40,74,41,67],
  [55,42,58,50,64,54,70,77,43,76,40,70,41,64],
  [55,42,66,49,70,54,78,85,42,83,40,76,40,70]
 ]
]
function splitVest(index,cell,variant,anchor,image){
 const [center,x1,y1,x2,y2,x3,y3,base,...outer]=panelCuts[index][variant]
 const layers=[],fabric=partCanvas()
 fabric.drawImage(image,0,0)
 for(let side=0;side<2;side++){
  const edge=[x1,y1,x2,y2,x3,y3,x3,base,...outer]
    .map((v,i)=>side&&i%2===0?2*center-v:v)
  const patch=cutSprite(index,cell,edge)
  const g=patch.getContext('2d')
  g.globalCompositeOperation='destination-in'
  g.drawImage(image,0,0)
  // The uncovered fabric is shaded once. No extra copies of the
  // decoration, blend between neighboring drawings or elastic sampling.
  const inset=partCanvas()
  inset.drawImage(patch,0,0)
  inset.globalCompositeOperation='source-in'
  inset.fillStyle=['#382e5f','#211439','#220d44'][index]
  inset.fillRect(0,0,108,108)
  // Preserve a warm lining under the lapel, including fractional steps.
  // Only shade below the neck seam, where the suit covers the lining.
  inset.globalCompositeOperation='source-atop'
  inset.fillStyle=facePaint[index][1]
  const dir=side?1:-1
  for(let d=0;d<center-x1;d++){
   const height=y3+(y1-y3)*d/(center-x1)+2
   inset.fillRect(center+dir*(d+1),0,1,Math.round(height))
  }
  fabric.drawImage(inset.canvas,0,0)
  layers.push(patch)
 }
 return {image:fabric.canvas,anchor,layers}
}
function panelPose(pose,vest,breath,support){
 const [x,y,a]=pose.torso,[u,v]=vest.anchor
 // Travel is measured at the surface of the pressed fabric.
 const dx=.38*support.frameX,dy=.41*support.frameY+.63*breath.lag
 return [...rotatePoint(dx,dy,0,0,x,y,a),a,u,v]
}
function buildKit(index){
 if(assembledKits.has(index))return assembledKits.get(index)
 const spec=flightKits[index],kit={spec,heads:[],arms:[],face:partCanvas()}
 for(const name of ['chest','hem','braid','tail']){
  if(spec[name])kit[name]=cutSprite(index,restCell,spec[name])
 }
 kit.vests=[2,6,7].map((cell,i)=>{
  const anchor=i?spec.align[i-1]:closures[index][restCell].slice(0,2)
  const image=i?cutSprite(index,cell,i===1?spec.back:spec.front):kit.chest
  return splitVest(index,cell,i,anchor,image)
 })
 // The reclined drawing exposes the full abdomen beneath the jacket.
 kit.waist=waistLining(index,cutSprite(index,6,spec.waist),spec)
 kit.nape=cutSprite(index,6,spec.nape)
 for(let cell=0;cell<9;cell++){
  const top=index===2&&cell===8?[108,36,79,36,78,31,74,24,58,19,48,9,0,0]:[108,0]
  kit.heads.push(cutSprite(index,cell,[0,0,...spec.heads[cell],...top]))
 }
 if(index!==2){
  kit.crest=cutSprite(index,8,index===0?[0,0,108,0,108,36,81,37,70,32,45,32,31,35,0,34]:
   [0,0,108,0,108,35,74,35,60,32,38,35,0,36])
 }
 for(let side=0;side<2;side++){
  const reflect=points=>points.map((v,i)=>side&&!(i%2)?2*spec.mirror-v:v)
  const arm={points:reflect(spec.hinge),guard:elbowGuard(spec,side)}
  for(const name of ['arm','sleeve','palm']){
   // The braid covers the right sleeve in Nyx's source drawing.
   if(index===2&&side){
    const g=partCanvas()
    g.translate(2*spec.mirror,0);g.scale(-1,1)
    g.drawImage(kit.arms[0][name],0,0)
    arm[name]=g.canvas
   }else arm[name]=cutSprite(index,restCell,reflect(spec[name]))
  }
  kit.arms.push(arm)
 }
 assembledKits.set(index,kit)
 return kit
}
// All poses are assembled from rigid cutouts. No vertex is shared by the
// head and torso. Relative motion is absorbed by the overlapping joints.
function placePart(g,art,x,y,angle=0,px=0,py=0){
 g.save()
 g.translate(Math.round(x*3)/3,Math.round(y*3)/3)
 if(angle)g.rotate(angle)
 g.drawImage(art,-px,-py)
 g.restore()
}
function rotatePoint(x,y,px,py,tx,ty,angle){
 const c=Math.cos(angle),s=Math.sin(angle)
 return [tx+c*(x-px)-s*(y-py),ty+s*(x-px)+c*(y-py)]
}
function getSegments(index,m,breath){
 const points=poseJoints(m),neutral=joints[index][restCell]
 const spec=flightKits[index]
 const [hx,hy,ha,cx,cy,ca]=points
 const lift=4.3*Math.tanh(Math.max(0,-m.chest.y)*1.5)
 const torso=[cx-3,cy-6-breath.chest-lift,ca,neutral[3]-3,neutral[4]-6]
 const [x,y,angle,ox,oy]=torso
 const collar=rotatePoint(...spec.neck,ox,oy,x,y,angle)
 const arms=[]
 for(const side of [0,1]){
  const [sx,sy,ex,ey,wx,wy]=spec.hinge.map((n,i)=>side&&!(i%2)?2*spec.mirror-n:n)
  const [ax,ay]=rotatePoint(sx,sy,ox,oy,x,y,angle)
  const padX=ax*.72+(points[6+side*2]-3)*.28
  const padY=ay*.57+(points[7+side*2]-6-breath.chest)*.43
  // Pivot the cuff at the grip, then aim the upper sleeve at the elbow.
  const flex=(side?1:-1)*Math.max(-2,Math.min(3,(sy-padY)*-.19))
  const elbowX=ex+(padX-sx)*.46+flex
  const forearmAngle=Math.atan2(elbowX-wx,wy-ey)-Math.atan2(ex-wx,wy-ey)
  const [jx,jy]=rotatePoint(ex,ey,wx,wy,wx,wy,forearmAngle)
  const upperAngle=Math.atan2(jy-padY,jx-padX)-Math.atan2(ey-sy,ex-sx)
  const [ux,uy]=rotatePoint(ex,ey,sx,sy,padX,padY,upperAngle)
  const elbow=[(ux+jx)/2,(uy+jy)/2]
  const guard=[...elbow,Math.atan2(padX-jx,jy-padY),11,11]
  const extension=Math.hypot(jx-padX,jy-padY)-Math.hypot(ex-sx,ey-sy)
  arms.push({extension,upper:[padX,padY,upperAngle,sx,sy],lower:[wx,wy,forearmAngle,wx,wy],guard,elbow})
 }
 const waist=[spec.mirror,97-breath.belt,Math.atan2(points[10],13)*.92,55,97]
 const head=[hx-3,hy-6-breath.chin,ha]
 const neckAngle=Math.atan2(head[0]-collar[0],collar[1]-head[1])
 const nape=[...collar,neckAngle,55,index===0?51:50]
 return {points,torso,waist,collar,head,arms,nape}
}
function joinLayers(g,x,y,u,v,width,ink){
 const dx=u-x,dy=v-y
 g.save()
 g.translate(x,y);g.rotate(Math.atan2(dy,dx))
 g.fillStyle=ink
 g.fillRect(-1,-width/2,Math.hypot(dx,dy)+2,width)
 g.restore()
}
function drawArm(g,kit,pose,side){
 const spec=kit.spec,parts=kit.arms[side],arm=pose.arms[side]
 const [sx,sy]=arm.upper,[jx,jy]=arm.elbow,[wx,wy]=arm.lower
 const [cx,cy]=pose.torso
 // The inner sleeve is hidden at rest and visible only when the elbow opens.
 joinLayers(g,sx,sy,cx,cy-7,15,spec.inks[0])
 joinLayers(g,sx,sy,jx,jy,13,spec.inks[0])
 joinLayers(g,sx,sy,jx,jy,9,spec.inks[1])
 joinLayers(g,jx,jy,wx,wy,10,spec.inks[0])
 if(arm.extension>3)placePart(g,parts.guard,...arm.guard)
 placePart(g,parts.arm,...arm.upper)
 placePart(g,parts.sleeve,...arm.lower)
}
function drawHead(g,kit,index,m,pose,row,blink){
 const cell=m.cell,[hx,hy,angle]=pose.head
 const [lx,ly,rx,ry]=features[index][cell]
 const ex=(lx+rx)/2,ey=(ly+ry)/2
 const rotation=angle-Math.atan2(ry-ly,rx-lx)
 // Lift the hair first so the extended silhouette does not appear
 // in a single frame at the end of a hard stop.
 if(kit.crest&&cell===7){
  const rise=smooth(.36,.76,m.head.y)
  if(rise>0){
   const [u,v]=rotatePoint(0,-(29+25*rise),0,0,hx,hy,angle)
   placePart(g,kit.crest,u,v,angle,54,0)
  }
 }
 const face=kit.face
 face.clearRect(0,0,108,108)
 face.drawImage(kit.heads[cell],0,0)
 face.save();face.translate(-3,-6)
 drawFace(face,index,cell,row,blink)
 face.restore()
 placePart(g,face.canvas,hx,hy,rotation,ex,ey)
}
function drawBraid(g,kit,pose,cell){
 const [hx,hy,angle]=pose.head
 const [x,y]=rotatePoint(cell===8?70:73,cell===8?24:38,53,29,hx,hy,angle)
 const swing=pose.points[12]
 const bend=angle*.36-.082*swing+.018*(hx-53)+.055*pose.points[13]-.08*Math.tanh(pose.points[13])
 const [u,v]=rotatePoint(85,67,73,39,x,y,bend)
 placePart(g,kit.tail,u,v,bend-.09*swing,85,67)
 placePart(g,kit.braid,x,y,bend,73,39)
}
// Resolve fractional pivots on a three-times native grid. Only the final
// cockpit tile is reduced for the HUD. No face or pose crossfades.
let pilotStage
function drawPilot(ctx,index,m,row,blink){
 const kit=buildKit(index),breath=breathFrame(m,index),pose=getSegments(index,m,breath)
 const g=pilotStage??(pilotStage=partCanvas(342))
 g.clearRect(0,0,342,342)
 g.save();g.scale(3,3);g.translate(3,6)
 drawArm(g,kit,pose,0)
 drawArm(g,kit,pose,1)
 const [cx,cy]=pose.torso
 joinLayers(g,kit.spec.mirror,99,cx,cy-9,30,kit.spec.inks[0])
 placePart(g,kit.waist,...pose.waist)
 placePart(g,kit.nape,...pose.nape)
 const vest=kit.vests[m.vest+1]
 placePart(g,vest.image,...pose.torso.slice(0,3),...vest.anchor)
 for(const [i,panel] of vest.layers.entries()){
  placePart(g,panel,...panelPose(pose,vest,breath,m.supports[i]))
 }
 placePart(g,kit.hem,0,0)
 for(const arm of kit.arms)placePart(g,arm.palm,0,0)
 if(kit.braid)drawBraid(g,kit,pose,m.cell)
 drawHead(g,kit,index,m,pose,row,blink)
 g.restore()
 ctx.save()
 ctx.imageSmoothingEnabled=ctx.canvas.width===480
 ctx.drawImage(g.canvas,0,0,114,114)
 ctx.restore()
}
