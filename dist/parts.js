// Local coordinates in the original 108px atlas. Trace seams once, at load
// time. Every part keeps its native proportions throughout the maneuver.
const flightKits=[
 {
  heads:[
   [0,57,24,57,30,53,37,55,42,52,44,46,50,41,78,39,108,39],
   [0,45,31,45,32,45,39,48,47,51,51,49,57,45,65,41,80,41,108,42],
   [0,45,43,45,46,43,52,49,57,50,63,44,70,44,108,42],
   [0,41,44,42,48,46,53,50,60,50,66,46,76,43,108,41],
   [0,40,44,40,56,43,63,47,70,54,78,55,86,51,108,54],
   [0,46,44,46,48,42,54,44,59,44,62,41,70,44,108,44],
   [0,45,45,45,48,39,51,38,56,35,61,38,66,43,108,44],
   [0,42,33,42,42,49,49,55,56,56,62,52,68,49,72,46,108,46],
   [0,40,32,40,34,58,40,61,49,68,55,71,64,65,72,60,75,43,108,41]
  ],
  chest:[37,48,40,45,48,44,51,51,59,51,63,44,70,45,74,48,69,53,69,56,77,57,76,67,81,74,79,82,72,87,64,88,46,88,34,85,29,80,29,73,34,66,33,58,41,57,41,53],
  waist:[36,80,75,80,72,89,70,99,40,99,38,89],
  hem:[28,97,38,97,38,98,71,98,73,96,80,97,85,108,25,108],
  arm:[15,54,33,51,43,56,35,62,34,69,30,76,28,84,16,84,16,75,12,69],
  sleeve:[16,79,26,77,32,83,28,92,24,102,9,101,12,86],
  palm:[1,98,15,96,24,99,27,108,0,108],
  hinge:[29,62,21,84,16,99],mirror:55,
  neck:[55,52],inks:['#17132a','#382b67','#8f8bc4','#eeeeff']
 },{
  heads:[
   [0,60,29,60,32,50,38,53,45,54,50,48,51,41,69,40,75,39,89,50,101,52,108,51],
   [0,46,37,46,47,50,52,50,60,42,75,41,95,55,108,54],
   [0,45,39,45,46,44,50,50,55,50,61,44,69,45,77,50,87,53,108,53],
   [0,53,29,51,40,44,48,42,55,48,61,49,67,44,81,49,108,51],
   [0,54,23,54,31,40,45,36,59,38,68,49,73,52,83,51,94,47,108,46],
   [0,41,42,41,47,39,52,41,59,41,63,38,81,42,86,51,108,51],
   [0,40,42,40,51,33,58,32,65,37,77,40,108,49],
   [0,36,30,37,41,48,49,54,57,56,63,51,73,44,80,40,108,41],
   [0,37,31,38,38,60,42,66,50,73,56,74,64,70,71,59,76,42,108,40]
  ],
  chest:[30,47,39,44,45,44,48,51,58,51,61,44,68,45,75,48,69,53,77,55,78,63,74,67,78,78,73,86,66,88,42,88,34,83,32,76,36,64,31,62,31,56,36,53],
  waist:[32,79,77,79,76,90,72,99,35,99,33,89],
  hem:[25,98,35,97,73,97,83,99,84,108,25,108],
  arm:[16,54,31,53,39,54,35,66,33,77,37,84,25,88,9,86,10,69],
  sleeve:[8,76,17,73,31,75,35,83,28,90,26,100,12,101,8,89],
  palm:[0,96,15,96,26,98,29,108,0,108],
  hinge:[28,63,21,82,19,99],mirror:54,
  neck:[54,54],inks:['#160f27','#713819','#db6006','#ffac16']
 },{
  heads:[
   [0,48,20,47,27,43,32,47,38,48,45,41,55,40,59,36,65,32,70,29,108,26],
   [0,47,30,45,36,44,42,48,48,46,57,41,65,41,69,36,76,37,108,38],
   [0,43,35,43,41,41,46,41,50,46,55,47,60,42,69,41,76,39,80,35,108,32],
   [0,41,41,41,47,40,55,45,60,44,66,41,73,41,80,37,108,32],
   [0,23,45,24,60,32,66,40,72,47,79,47,84,45,93,45,108,41],
   [0,41,36,41,43,39,50,39,56,41,63,38,71,42,79,40,108,40],
   [0,40,40,40,48,36,54,34,61,37,70,40,78,37,108,36],
   [0,35,32,35,41,43,49,51,55,53,64,46,73,43,80,40,108,38],
   [0,30,28,30,31,42,36,48,37,59,47,65,53,70,60,68,70,57,74,45,76,41,78,36,108,36]
  ],
  chest:[36,45,41,42,46,42,49,49,58,49,62,41,68,42,70,46,67,52,73,55,77,67,74,80,70,85,36,85,32,79,31,64,35,53,41,51],
  waist:[32,78,73,78,71,99,35,99],
  hem:[27,98,34,96,75,96,82,99,83,108,26,108],
  arm:[12,48,32,47,41,56,34,66,31,76,31,86,17,85,14,74,11,68],
  sleeve:[15,79,29,78,32,84,29,91,24,102,8,102,12,85],
  palm:[1,98,16,96,26,99,29,108,0,108],
  hinge:[26,60,22,84,16,99],mirror:54,
  braid:[66,40,74,34,81,39,88,47,93,55,93,61,91,67,84,68,77,62,76,55,71,52],
  tail:[81,66,90,66,93,77,88,86,81,94,78,96,73,89,74,81,80,76],
  neck:[54,51],inks:['#180c31','#3e1c6e','#8562c6','#ffcf23']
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
// Keep the ink attached to the face. Test all eight neighbors because
// single-pixel diagonals are intentional in the hair and microphone.
function keepConnected(art,[lx,ly,rx,ry]){
 const g=art.getContext('2d'),w=art.width,h=art.height
 const rgba=g.getImageData(0,0,w,h),data=rgba.data
 const seen=new Uint8Array(w*h),queue=[]
 const visit=k=>{
  if(!seen[k]&&data[k*4+3]>67){seen[k]=1;queue.push(k)}
 }
 visit(Math.round((lx+rx)/2)+w*Math.round((ly+ry)/2))
 if(!queue.length)return art
 for(let i=0;i<queue.length;i++){
  const k=queue[i],x=k%w
  for(let b=-w;b<=w;b+=w){
   if(x>0)visit(k+b-1)
   if(x<w-1)visit(k+b+1)
   visit(k+b)
  }
 }
 for(let k=0;k<seen.length;k++)data[k*4+3]=seen[k]?255:0
 g.putImageData(rgba,0,0)
 return art
}
// Short, ribbed elbow gussets sit beneath both sleeve ends. They keep
// their own length as the shoulder and the control grip move apart.
function elbowGuard(spec,mirror,opening){
 const g=partCanvas(24)
 const box=(x,y,w,h,k)=>{g.fillStyle=spec.inks[k];g.fillRect(x,y,w,h)}
 if(mirror){g.translate(24,0);g.scale(-1,1)}
 const height=5+opening*2
 for(let y=-height;y<=height;y++){
  const d=Math.abs(y),r=6-Math.max(0,d-height+3)
  const seam=(d+2)%5
  box(12-r,12+y,r*2,1,0)
  if(d>=height-1||seam===0)continue
  box(13-r,12+y,r*2-2,1,1)
  box(13-r,12+y,r-1,1,seam===1?3:2)
  if(seam===2)box(13,12+y,2,1,2)
 }
 return g.canvas
}
// Draw five neck lengths at native resolution. The lower edge is hidden
// behind the collar and the shaded top follows the underside of the chin.
function neckCel(index,frame){
 const g=partCanvas(32)
 const inks=[
  ['#130e21','#972f31','#e56c43','#ffab70','#ffcf92'],
  ['#160c21','#8b2820','#e66134','#ffb378','#ffcf97'],
  ['#16091b','#72192a','#ac3721','#e46b3d','#ff9656']
 ][index]
 const h=11+2*frame
 for(let y=0;y<h+3;y++){
  const w=6+(y<3||y>=h-2?1:0)+(y>=h?2:0)
  for(let x=-w;x<=w;x++){
   let ink=x===-w||x===w?0:x===w-1||x===1-w?1:3
   if(ink===3){
    if(y<5-Math.floor(Math.abs(x)/2))ink=1
    else if(y<7-Math.floor(Math.abs(x)/2)||x>=w-3||x<=2-w)ink=2
    else if(x===-2||x===-3&&y>8)ink=4
    if(y>h-5&&Math.abs(x)===3)ink=2
   }
   g.fillStyle=inks[ink];g.fillRect(16+x,25-h+y,1,1)
  }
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
// Trace each complete front section, including the fabric above the badge.
// The fastening strip stays on the inner suit. The panel travels over it.
const panelCuts=[
 [[43,61,49,62,54,65,54,85,43,86,34,84,30,80,30,72,35,66,40,65],
  [56,65,62,61,67,61,71,65,76,67,80,74,79,81,73,85,64,86,56,85]],
 [[41,57,49,58,53,62,53,81,47,82,42,81,39,78,38,70],
  [55,62,59,58,66,57,70,67,70,74,66,80,61,82,55,81]],
 [[43,57,50,58,54,61,54,79,47,80,42,78,40,73,41,65],
  [56,61,61,58,66,57,70,66,71,74,67,79,61,80,56,79]]
]
// A placket keeps the collar connected to the sternum. Seven distinct
// pixel-art cels change the fold and trim, never the width of the emblem.
function collarCel(index,step){
 const g=partCanvas(38)
 const colors=[
  ['#0c0820','#26214b','#474276','#7ba4df','#e4efff'],
  ['#15071c','#722621','#af431d','#fc8319','#fff093'],
  ['#160922','#31104d','#67287d','#e99013','#ffdf38']
 ][index]
 const dot=(x,y,k)=>{g.fillStyle=colors[k];g.fillRect(x,y,1,1)}
 for(const side of [-1,1]){
  const high=step-3
  for(let row=0;row<13;row++){
   const inside=7+Math.max(0,Math.floor((row-7)*.45))
   const outside=Math.max(inside+2,15-Math.floor(row*.44))
   for(let d=inside;d<=outside;d++){
    const x=19+side*d
    const y=6+row+Math.floor((d-inside)*.32)+Math.round(high*(1-row/13))
    const k=row===0||d===outside||d===inside?0:
     row===1?4:row===2||d===outside-1?3:row>10?1:2
    dot(x,y,k)
   }
  }
 }
 return g.canvas
}
function buildSuit(index,kit){
 const fabric=partCanvas()
 fabric.drawImage(kit.chest,0,0)
 const anchor=closures[index][restCell].slice(0,2)
 const fastener=partCanvas(),[u,v]=anchor
 fastener.drawImage(kit.chest,u-2,v-13,4,17,u-2,v-13,4,17)
 const panels=panelCuts[index].map((edge,side)=>{
  const patch=cutSprite(index,restCell,edge)
  const g=patch.getContext('2d')
  g.globalCompositeOperation='destination-in'
  g.drawImage(kit.chest,0,0)
  // A few collar pixels in Vera's old cut belong to the stationary
  // collar. Do not carry them down with the moving section.
  if(index===1){
   const rim=g.getImageData(39,57,30,3)
   for(let i=0;i<rim.data.length;i+=4){
    if(rim.data[i]<110||rim.data[i]<rim.data[i+2])rim.data[i+3]=0
   }
   g.putImageData(rim,39,57)
  }
  const backing=partCanvas()
  backing.drawImage(patch,0,0)
  backing.globalCompositeOperation='source-in'
  backing.fillStyle=['#322957','#211335','#250d42'][index]
  backing.fillRect(0,0,108,108)
  backing.globalCompositeOperation='source-atop'
  const [skin,shade]=facePaint[index]
  const top=index===0?61:57
  backing.fillStyle=shade
  backing.fillRect(u-13,0,26,top+11)
  backing.fillStyle=skin
  backing.fillRect(u-12,0,24,top+5)
  // Feather only the backing colors underneath the panel in three
  // inked steps. The original trim moves with the foreground.
  const fold=[['#241a44','#382958','#554878'],['#130f25','#211335','#312449'],['#18092c','#250d42','#431762']][index]
  for(let j=0;j<3;j++){
   backing.fillStyle=fold[j]
   backing.fillRect(0,v+2+j,108,1)
  }
  fabric.drawImage(backing.canvas,0,0)
  return patch
 })
 // Carry the skin tone across the center under the moving seam.
 fabric.fillStyle=facePaint[index][0]
 fabric.fillRect(u-4,v-14,8,4)
 fabric.fillStyle=facePaint[index][1]
 fabric.fillRect(u-3,v-10,6,4)
 // Shorten the backing at the lip. A collar sprite above it hides the
 // original straight edge on both sides of the neck.
 const top=[45,44,42][index]
 fabric.clearRect(0,0,108,top+3)
 return {image:fabric.canvas,anchor,layers:panels,center:fastener.canvas,
  collars:Array.from({length:7},(_,step)=>collarCel(index,step)),top}
}
// The pivot stays close to the central fastening. Turning a rigid panel
// around that point lets the outside follow a wider arc than the seam.
function panelPose(pose,vest,breath,support){
 const [x,y,a]=pose.torso,[u,v]=vest.anchor
 const tx=support.frameX,ty=support.frameY
 const lift=.64*breath.lag-.17*breath.chest
 const dx=.43*tx
 const dy=panelTravel(.44*ty+lift,2.04)
 const angle=.065*Math.tanh((.029*tx+support.side*(.0135*ty+.023*lift))/.065)
 return [...rotatePoint(dx,dy,0,0,x,y,a),a+angle,u,v]
}
function drawSuit(g,kit,m,pose,breath){
 const vest=kit.suit,[x,y,a]=pose.torso,[u,v]=vest.anchor
 g.save()
 g.translate(x,y)
 g.rotate(a)
 g.translate(-u,-v)
 g.drawImage(vest.image,0,0)
 const center=kit.spec.neck[0]
 const tilt=Math.round(3+3*Math.tanh(m.chest.y*1.7))
 g.drawImage(vest.collars[tilt],center-19,vest.top-6)
 let seamX=0,seamY=0,roll=0
 for(const [i,art] of vest.layers.entries()){
  const [px,py,pa]=panelPose(pose,vest,breath,m.supports[i])
  const [dx,dy]=rotatePoint(px,py,x,y,0,0,-a)
  placePart(g,art,u+dx,v+dy,pa-a,u,v)
  seamX+=dx*.5;seamY+=dy*.5;roll+=(pa-a)*.5
 }
 // Overlap the two inner hems with the original inked fastening. The
 // lower end meets the fixed strip on the abdomen throughout recoil.
 placePart(g,vest.center,u+seamX,v+seamY,roll,u,v)
 g.restore()
}
// Back locks have their own sprites so that goggles, eyes and bangs
// keep their registration as the hair changes sides in a reversal.
function windLocks(index){
 const outlines=index===0?[
  [46,9,78,9,78,39,60,39,47,33],
  [24,17,41,17,48,12,60,5,59,32,40,39,24,39]
 ]:[
  [55,6,108,2,108,53,90,53,74,39,60,36,54,23],
  [6,5,55,4,52,31,32,40,23,53,6,53]
 ]
 return outlines.map((edge,i)=>{
  const art=cutSprite(index,i?4:0,edge)
  const x=index===0?(i?54:51):(i?44:62)
  return keepConnected(art,[x,21,x,21])
 })
}
// Keep the same silhouette and accessories in every direction. Replace
// just the features inside the hairline, registered to the eyes. The
// forehead, microphone and earrings stay in the outside layer.
function faceWindows(index,heads){
 const [l,t,r,b]=features[index][restCell],x=(l+r)/2,y=(t+b)/2
 const edge=[
  [-12,-4,-7,-7,-4,-3,0,1,2,-5,9,-7,12,-4,11,4,6,10,3,13,-4,13,-10,7],
  [-9,3,-3,2,3,2,7,3,6,7,4,11,-4,11,-8,7],
  [-12,-7,-6,-6,0,-5,8,-7,12,-5,11,3,6,10,4,13,-5,13,-11,6]
 ][index]
 return heads.map((head,cell)=>{
  if(cell===restCell||cell<5||cell===8)return heads[restCell]
  const patch=partCanvas()
  const [lx,ly,rx,ry]=features[index][cell]
  const ex=(lx+rx)/2,ey=(ly+ry)/2
  const corners=edge.map((n,i)=>n+(i%2?ey:ex))
  const detail=cutSprite(index,cell,corners)
  patch.drawImage(heads[restCell],0,0)
  patch.globalCompositeOperation='source-atop'
  placePart(patch,detail,x,y,Math.atan2(b-t,r-l)-Math.atan2(ry-ly,rx-lx),ex,ey)
  return patch.canvas
 })
}
// Locks slide out from behind the temples. Both pieces stay attached
// through zero roll, so a reversal never flips the visible sprite.
function drawLocks(g,kit,index,m,pose){
 const [x,y,angle]=pose.head
 const roll=.47*m.head.x+.53*m.hair.x
 const short=index===0
 const travel=short?19:28
 const lift=4*m.crestLift+1.5*Math.tanh(m.hair.y)
 for(const side of [-1,1]){
  const reach=smooth(.04,.92,-side*roll)
  const tip=side*((short?15:21)+travel*reach)
  const outer=short?(side>0?72:30):(side>0?101:6)
  const pivotY=short?30:28
  g.save()
  g.translate(x,y);g.rotate(angle)
  g.beginPath();g.moveTo(0,-11);g.lineTo(side*14,-17)
  g.lineTo(side*29,-33);g.lineTo(side*68,-33)
  g.lineTo(side*68,33);g.lineTo(0,11);g.closePath();g.clip()
  const flutter=.028*pose.points[12]+.027*side*lift
  placePart(g,kit.locks[side>0?0:1],tip,-3-3*reach-lift+.46*pose.points[13],flutter,outer,pivotY)
  g.restore()
 }
}
function buildKit(index){
 if(assembledKits.has(index))return assembledKits.get(index)
 const spec=flightKits[index],kit={spec,heads:[],arms:[],face:partCanvas()}
 for(const name of ['chest','hem','braid','tail']){
  if(spec[name])kit[name]=cutSprite(index,restCell,spec[name])
 }
 keepConnected(kit.hem,[53,102,57,102])
 kit.suit=buildSuit(index,kit)
 // The reclined drawing exposes the full abdomen beneath the jacket.
 if(index===2){
  const tie=partCanvas(16)
  for(const [j,ink] of ['#170a24','#61293a','#dc7518','#ffda32','#190925'].entries()){
   tie.fillStyle=ink
   tie.fillRect(2,5+j,12,1)
  }
  tie.fillStyle='#fffcbd';tie.fillRect(4,7,4,2)
  kit.tie=tie.canvas
 }
 kit.waist=waistLining(index,cutSprite(index,6,spec.waist),spec)
 kit.necks=Array.from({length:5},(_,j)=>neckCel(index,j))
 kit.nape=kit.necks[3]
 for(let cell=0;cell<9;cell++){
  const top=index===2&&cell===8?[108,36,79,36,78,31,74,24,58,19,48,9,0,0]:[108,0]
  const head=cutSprite(index,cell,[0,0,...spec.heads[cell],...top])
  // Remove two hair tips that become detached after rotating the
  // portrait into its 114 px HUD tile. Trim only the outer outline.
  if(index===0&&cell===7)head.getContext('2d').clearRect(0,37,31,5)
  if(index===1&&cell===2)head.getContext('2d').clearRect(85,9,23,7)
  kit.heads.push(keepConnected(head,features[index][cell]))
 }
 kit.views=faceWindows(index,kit.heads)
 if(index!==2)kit.locks=windLocks(index)
 // Isolate just the crest of the deep nod, excluding the rim of
 // Vera's goggles and the lower braid on Nyx's right.
 const crestEdges=[
  [31,0,66,0,68,17,65,25,60,30,48,28,41,21,35,20,31,18],
  [19,0,98,0,95,21,89,18,79,18,76,22,63,27,44,27,34,24,24,22],
  [36,10,48,10,54,15,70,22,76,33,63,34,59,39,46,38,36,30]
 ]
 kit.crest=keepConnected(cutSprite(index,8,crestEdges[index]),[50,24,58,24])
 for(let side=0;side<2;side++){
  const reflect=points=>points.map((v,i)=>side&&!(i%2)?2*spec.mirror-v:v)
  const guards=Array.from({length:4},(_,j)=>elbowGuard(spec,side,j))
  const arm={points:reflect(spec.hinge),guards,guard:guards[3]}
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
 g.translate(x,y)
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
 // Ease out of the neutral pose without a vertical velocity step.
 const lean=Math.max(0,-m.chest.y)
 const lift=4.3*Math.tanh((lean<.12?lean*lean/.24:lean-.06)*1.5)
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
  const guard=[...elbow,Math.atan2(padX-jx,jy-padY),12,12]
  const extension=Math.hypot(jx-padX,jy-padY)-Math.hypot(ex-sx,ey-sy)
  arms.push({extension,upper:[padX,padY,upperAngle,sx,sy],lower:[wx,wy,forearmAngle,wx,wy],guard,elbow})
 }
 const waist=[spec.mirror,97-breath.belt,Math.atan2(points[10],13)*.92,55,97]
 const head=[hx-3,hy-6-breath.chin,ha]
 const neckAngle=Math.atan2(head[0]-collar[0],Math.max(10,collar[1]-head[1]))
 const gap=Math.hypot(head[0]-collar[0],collar[1]-head[1])
 const neckFrame=Math.max(0,Math.min(4,Math.round((gap-18)/2)))
 const nape=[...collar,neckAngle,16,25]
 return {points,torso,waist,collar,head,arms,nape,neckFrame}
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
 const opening=Math.max(0,Math.min(3,Math.floor((arm.extension+1)/4)))
 placePart(g,parts.guards[opening],...arm.guard)
 placePart(g,parts.arm,...arm.upper)
 placePart(g,parts.sleeve,...arm.lower)
}
function headView(index,cell){
 return cell<5?restCell:cell===8?7:cell
}
function drawHead(g,kit,index,m,pose,row,blink){
 const [hx,hy,angle]=pose.head,cell=headView(index,m.cell)
 const [l,t,r,b]=features[index][restCell]
 const ex=(l+r)/2,ey=(t+b)/2
 const eyeAngle=Math.atan2(b-t,r-l)
 if(kit.locks)drawLocks(g,kit,index,m,pose)
 // The crown is tucked inside the hair at rest. Keep the base of
 // each lock covered even at the maximum forward pitch.
 const rise=m.crestLift
 if(rise>.001){
  const depth=[22,24,34][index]+[24,20,14][index]*rise
  const [u,v]=rotatePoint(.52*pose.points[12],-depth,0,0,hx,hy,angle)
  placePart(g,kit.crest,u,v,angle+.024*pose.points[12],54,0)
 }
 const face=kit.face
 face.clearRect(0,0,108,108)
 // Reaction sprites have their own eyelids and mouth. Stamp them at
 // native integer coordinates before the one rotation into seat space.
 const reacting=row>0
 face.drawImage(kit.views[reacting||blink?restCell:cell],0,0)
 face.save()
 face.globalCompositeOperation='source-atop'
 face.translate(-3,-6)
 drawFace(face,index,restCell,row,blink)
 face.restore()
 placePart(g,face.canvas,hx,hy,angle-eyeAngle,ex,ey)
}
function drawBraid(g,kit,pose,m){
 const [hx,hy,angle]=pose.head
 const lean=smooth(.2,.95,m.head.y)
 const [x,y]=rotatePoint(17-lean,6-3*lean,0,0,hx,hy,angle)
 const swing=pose.points[12]
 const bend=angle*.42-.091*swing+.012*(hx-53)+.04*pose.points[13]
 const [u,v]=rotatePoint(85,65,73,39,x,y,bend)
 placePart(g,kit.tail,u,v,bend-.117*swing+.032*pose.points[13],85,68)
 placePart(g,kit.braid,x,y,bend,73,39)
 placePart(g,kit.tie,u,v,bend-.04*swing,8,7)
}
// Resolve each transform only once. Keep the source pixels crisp on the
// intermediate surface and sample the finished portrait in a single pass.
// Close-ups use two samples per output axis, the HUD uses three.
const pilotStages=new Map()
function drawPilot(ctx,index,m,row,blink){
 const kit=buildKit(index),breath=breathFrame(m,index),pose=getSegments(index,m,breath)
 const resolution=ctx.canvas.width===342?6:3
 const size=portraitSize*resolution
 if(!pilotStages.has(size))pilotStages.set(size,partCanvas(size))
 const g=pilotStages.get(size)
 g.clearRect(0,0,size,size)
 g.save();g.scale(resolution,resolution);g.translate(3,6)
 drawArm(g,kit,pose,0)
 drawArm(g,kit,pose,1)
 const [cx,cy]=pose.torso
 joinLayers(g,kit.spec.mirror,99,cx,cy-9,30,kit.spec.inks[0])
 placePart(g,kit.waist,...pose.waist)
 placePart(g,kit.necks[pose.neckFrame],...pose.nape)
 drawSuit(g,kit,m,pose,breath)
 placePart(g,kit.hem,0,0)
 for(const arm of kit.arms)placePart(g,arm.palm,0,0)
 if(kit.braid)drawBraid(g,kit,pose,m)
 drawHead(g,kit,index,m,pose,row,blink)
 g.restore()
 ctx.save()
 ctx.imageSmoothingEnabled=true
 ctx.imageSmoothingQuality=resolution===6?'low':'medium'
 ctx.drawImage(g.canvas,0,0,114,114)
 ctx.restore()
}
