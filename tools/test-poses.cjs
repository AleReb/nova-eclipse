const assert=require('node:assert/strict')
const fs=require('node:fs')
const api=new Function('Image',fs.readFileSync('dist/pilot.js','utf8')+
 ';return {createRig,advanceRig,poseJoints,posePair,strikeRig,breathFrame,jointMap,joints}')(class{})
const intact={hp:100,max:100},critical={hp:20,max:100}
for(const [pilot,speed] of [330,390,260].entries()){
 const peaks=[]
 for(const hz of [30,60,120,240]){
  const m=api.createRig(pilot),dt=1/hz
  const base=api.poseJoints(m)
  let prev=base
  function move(x,y,seconds,p=intact,ramp=0){
   const result=[]
   for(let i=0;i<Math.round(hz*seconds);i++){
    const amount=ramp?Math.min(1,(i+1)*dt/ramp):1
    api.advanceRig(m,m.x+amount*x*speed*dt,m.y+amount*y*speed*dt,dt,p)
    const joints=api.poseJoints(m)
    assert(joints.every(Number.isFinite))
    const jump=Math.hypot(joints[0]-prev[0],joints[1]-prev[1])
    assert(jump<190*dt+.1,'Eye line jump: '+jump)
    prev=joints
    result.push(joints.map((v,k)=>v-base[k]))
    if(hz===60&&i%4===0){
     const pair=api.posePair(m)
     for(const cell of new Set([pair.a,pair.b])){
      const map=api.jointMap(pilot,cell,joints)
      const eye=Math.round(joints[1])*114+Math.round(joints[0])
      const [ex,ey]=api.joints[pilot][cell]
      assert(Math.hypot(map[eye]%114-ex,Math.floor(map[eye]/114)-ey)<2)
      for(let j=104*114;j<map.length;j++)assert.equal(map[j],j)
     }
    }
   }
   return result
  }
  const peak=(samples,key)=>Math.max(...samples.map(v=>Math.abs(v[key])))
  const start=move(1,0,1),swing=peak(start,0)
  peaks.push(swing)
  assert(Math.min(...start.map(v=>v[0]))< -10)
  assert(peak(start,3)>3&&peak(start,10)>1.5,'Lumbar travel missing')
  assert(start.findIndex(v=>Math.abs(v[3])>1)<start.findIndex(v=>Math.abs(v[0])>7))
  assert(peak(start,12)>.2,'Hair follow-through missing')
  assert(Math.abs(start.at(-1)[0])<.1&&m.cell===2,'Cruise must settle')
  const reverse=move(-1,0,1)
  assert(Math.max(...reverse.map(v=>v[0]))>swing+1)
  const stop=move(0,0,1)
  assert(Math.min(...stop.map(v=>v[0]))< -9)
  assert(peak(move(1,0,1,intact,.6),0)<swing*.7,'Gentle ramp too abrupt')
  move(0,0,1)
  const up=move(0,-1,1),brake=move(0,0,1)
  assert(Math.min(...up.map(v=>v[1]))< -4)
  assert(Math.max(...brake.map(v=>v[1]))>6)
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
  const states=new Set()
  for(let i=0;i<hz*4;i++){
   api.advanceRig(m,m.x,m.y,dt)
   states.add(api.breathFrame(m,pilot))
  }
  assert.equal(states.size,72)
  // Striking a leaning pilot adds momentum without teleporting any joint.
  move(1,0,.13)
  const atHit=api.poseJoints(m)
  api.strikeRig(m,{vx:0,vy:155},{shield:0})
  assert.deepEqual(api.poseJoints(m),atHit)
  assert(m.chest.vy>30&&m.lumbar.x<0)
  for(let i=0;i<hz*2;i++){
   const dx=i%2?360:-360
   api.advanceRig(m,m.x+dx*dt,m.y-dx*dt,dt)
   assert(api.poseJoints(m).every(Number.isFinite))
  }
  api.advanceRig(m,m.x,m.y,0)
  for(let i=0;i<hz*2;i++)api.advanceRig(m,m.x,m.y,dt)
  assert(Math.abs(api.poseJoints(m)[0]-base[0])<.1)
 }
 assert(Math.max(...peaks)-Math.min(...peaks)<.6,'Frame rate affected peak')
 console.log('Pilot',pilot,'peak roll at 30, 60, 120, 240 Hz in pixels',peaks.map(v=>v.toFixed(2)))
}
console.log('Cruise, reversals, braking, diagonals, damage, grip lock and hit continuity OK')
