const assert=require('node:assert/strict')
const fs=require('node:fs')
const api=new Function('Image',['pilot','parts','plans'].map(name=>fs.readFileSync('dist/'+name+'.js','utf8')).join('\n')+
 ';return {createRig,advanceRig,poseJoints,strikeRig,breathFrame,getSegments,headView,rotatePoint,flightKits,features,previewPose,panelPose,flightCels}')(class{})
function checkParts(pilot,m){
 const pose=api.getSegments(pilot,m,api.breathFrame(m,pilot))
 const spec=api.flightKits[pilot]
 const [lx,ly,rx,ry]=api.features[pilot][api.headView(pilot,m.cell)]
 const eyeAngle=pose.head[2]-Math.atan2(ry-ly,rx-lx)
 const eye=(x,y)=>api.rotatePoint(x,y,(lx+rx)/2,(ly+ry)/2,...pose.head.slice(0,2),eyeAngle)
 const distance=([x,y],[u,v])=>Math.hypot(x-u,y-v)
 assert(Math.abs(distance(eye(lx,ly),eye(rx,ry))-Math.hypot(rx-lx,ry-ly))<1e-9)
 assert.equal(pose.waist[0],spec.mirror)
 assert(pose.neckFrame>=0&&pose.neckFrame<5)
 assert(Math.abs(distance(pose.collar,pose.torso)-distance(spec.neck,pose.torso.slice(3)))<1e-8)
 const transform=([x,y,angle,px,py],u,v)=>api.rotatePoint(u,v,px,py,x,y,angle)
 const attachments=[]
 for(const support of m.supports){
  const panel=api.panelPose(pose,{anchor:[55,78]},api.breathFrame(m,pilot),support)
  attachments.push(panel)
  assert(distance(panel,pose.torso)<2.4)
  assert(Math.abs(panel[2]-pose.torso[2])<=.065,'Excessive panel roll')
  assert(Math.abs(distance(transform(panel,42,63),transform(panel,54,79))-20)<1e-8)
 }
 assert(distance(...attachments)<1.15,'Center seam stretched')
 const [ax,ay]=transform(pose.waist,55,spec.waist[1]-13)
 const [bx,by]=transform(pose.torso,pose.torso[3],pose.torso[4]+2)
 assert(ay<=by+1,'Waist insert too short')
 assert(Math.abs(ax-bx)<9,'Zipper separated')
 for(const [side,arm] of pose.arms.entries()){
  const [sx,sy,ex,ey,wx,wy]=spec.hinge.map((n,i)=>side&&!(i%2)?2*spec.mirror-n:n)
  for(const part of [arm.upper,arm.lower,arm.guard,pose.head,pose.nape])assert(part.every(Number.isFinite))
  assert.deepEqual(transform(arm.lower,wx,wy),[wx,wy])
  const upperEnd=transform(arm.upper,ex,ey),lowerEnd=transform(arm.lower,ex,ey)
  assert(Math.abs(distance(upperEnd,arm.upper)-Math.hypot(ex-sx,ey-sy))<1e-8)
  assert(Math.abs(distance(lowerEnd,arm.lower)-Math.hypot(ex-wx,ey-wy))<1e-8)
  assert(distance(upperEnd,lowerEnd)<22,'Exposed elbow')
 }
}
const intact={hp:100,max:100},critical={hp:20,max:100}
for(const [pilot,speed] of [330,390,260].entries()){
 const poses=new Set()
 for(let row=0;row<5;row++)for(let col=0;col<5;col++){
  const m=api.previewPose(pilot,col,row)
  checkParts(pilot,m)
  poses.add(JSON.stringify(api.poseJoints(m)))
 }
 assert.equal(poses.size,25)
 const peaks=[]
 for(const hz of [30,60,120,240]){
  const m=api.createRig(pilot),dt=1/hz
  const base=api.poseJoints(m)
  let prev=base
  function move(x,y,seconds,p=intact,ramp=0){
   const result=[]
   for(let i=0;i<Math.round(hz*seconds);i++){
    const amount=ramp?Math.min(1,(i+1)*dt/ramp):1
    const previousCell=m.cell
    api.advanceRig(m,m.x+amount*x*speed*dt,m.y+amount*y*speed*dt,dt,p)
    if(previousCell!==m.cell){
     assert(Object.values(api.flightCels).some(path=>{
      const sequence=[2,...path]
      return sequence.includes(m.cell)&&sequence.includes(previousCell)&&
       Math.abs(sequence.indexOf(m.cell)-sequence.indexOf(previousCell))===1
     }),'Skipped an intermediate head drawing')
    }
    const joints=api.poseJoints(m)
    assert(joints.every(Number.isFinite))
    const jump=Math.hypot(joints[0]-prev[0],joints[1]-prev[1])
    assert(jump<190*dt+.1,'Eye line jump: '+jump)
    prev=joints
    result.push(joints.map((v,k)=>v-base[k]))
    checkParts(pilot,m)
   }
   return result
  }
  const peak=(samples,key)=>Math.max(...samples.map(v=>Math.abs(v[key])))
  const start=move(1,0,1),swing=peak(start,0)
  peaks.push(swing)
  assert(Math.min(...start.map(v=>v[0]))< -7&&swing<12,'Ordinary starts should stay in the gentle range')
  assert(peak(start,3)>2.4&&peak(start,10)>1.3,'Lumbar travel missing')
  assert(start.findIndex(v=>Math.abs(v[3])>1)<start.findIndex(v=>Math.abs(v[0])>.6*swing))
  assert(peak(start,12)>.2,'Hair follow-through missing')
  assert(Math.abs(start.at(-1)[0])<.1&&m.cell===2,'Cruise must settle')
  const reverse=move(-1,0,1)
  assert(Math.max(...reverse.map(v=>v[0]))>Math.max(14,1.5*swing),'Hard reversal lost its snap')
  const stop=move(0,0,1)
  assert(Math.min(...stop.map(v=>v[0]))< -7&&peak(stop,0)<1.08*swing,'Ordinary stop feels like a reversal')
  assert(peak(move(1,0,1,intact,.6),0)<swing*.7,'Gentle ramp too abrupt')
  move(0,0,1)
  const up=move(0,-1,1),brake=move(0,0,1)
  assert(Math.min(...up.map(v=>v[1]))< -4)
  assert(Math.max(...brake.map(v=>v[1]))>4.5&&peak(brake,1)<10)
  for(const x of [-1,1])for(const y of [-1,1]){
   const diagonal=move(x,y,1)
   assert(diagonal.some(v=>v[0]*x< -5&&v[1]*y>2))
   move(0,0,1)
  }
  const before=m.breathing
  const damaged=move(0,0,2,critical)
  const fast=m.breathing-before
  assert(damaged.at(-1)[1]>3)
  const restored=move(0,0,2)
  assert(Math.abs(restored.at(-1)[1])<.1)
  assert(m.breathing-before-fast<fast)
  // Check the actual travel between frames, including the breath wrap.
  let last=api.breathFrame(m),changes=0
  for(let i=0;i<hz*4;i++){
   api.advanceRig(m,m.x,m.y,dt)
   const next=api.breathFrame(m)
   if(Math.abs(next.chest-last.chest)>1e-7)changes++
   assert(Math.abs(next.chest-last.chest)<4.1*dt,'Breathing skipped a frame')
   assert(Math.abs(next.lag-last.lag)<4.2*dt,'Suit jumped during inhale')
   last=next
  }
  assert(changes>hz*3,'Breathing cadence below the display refresh rate')
  // Striking a leaning pilot adds momentum without teleporting any joint.
  move(1,0,.13)
  const atHit=api.poseJoints(m)
  api.strikeRig(m,{vx:0,vy:155},{shield:0})
  assert.deepEqual(api.poseJoints(m),atHit)
  assert(m.chest.hitY>30&&m.lumbar.x<0)
  const recovery=api.createRig(pilot)
  api.strikeRig(recovery,{vx:0,vy:155},{shield:0})
  const samples=[]
  for(let i=0;i<hz;i++){
   api.advanceRig(recovery,recovery.x,recovery.y,dt)
   samples.push(api.poseJoints(recovery)[1]-base[1])
  }
  assert(samples[0]<100*dt,'Impact displaced the portrait too abruptly')
  assert(Math.max(...samples)>5,'Impact lost its recoil')
  assert(Math.abs(samples.at(-1))<.1&&recovery.chest.hitY<.001)
  for(let i=0;i<hz*2;i++){
   const dx=i%2?360:-360
   api.advanceRig(m,m.x+dx*dt,m.y-dx*dt,dt)
   assert(api.poseJoints(m).every(Number.isFinite))
   checkParts(pilot,m)
  }
  api.advanceRig(m,m.x,m.y,0)
  for(let i=0;i<hz*2;i++)api.advanceRig(m,m.x,m.y,dt)
  assert(Math.abs(api.poseJoints(m)[0]-base[0])<.1)
 }
 assert(Math.max(...peaks)-Math.min(...peaks)<.6,'Frame rate affected peak')
 console.log('Pilot',pilot,'peak roll at 30, 60, 120, 240 Hz in pixels',peaks.map(v=>v.toFixed(2)))
}
console.log('Cruise, reversals, braking, diagonals, damage, grip lock and hit continuity OK')
