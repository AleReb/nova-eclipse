const assert=require('node:assert/strict')
const fs=require('node:fs')
const api=new Function('Image',fs.readFileSync('dist/pilot.js','utf8')+
 ';return {createRig,advanceRig,poseJoints,posePair,flightCels,breathFrame,jointMap,joints}')(class{})
const turns=[['right',1,0],['left',-1,0],['up',0,-1],['down',0,1]]
for(const [pilot,speed] of [330,390,260].entries()){
 for(const hz of [30,60,120,240]){
  const m=api.createRig(pilot),dt=1/hz
  let [x,y]=api.poseJoints(m)
  function step(dx,dy){
   api.advanceRig(m,m.x+dx*speed*dt,m.y+dy*speed*dt,dt)
   const [u,v]=api.poseJoints(m)
   assert(Math.hypot(u-x,v-y)<130*dt+.6,'Discontinuous eye line')
   assert(m.lean>=0&&m.lean<=1)
   x=u;y=v
  }
  for(const [dir,dx,dy] of turns){
   const frames=new Set(),keys=new Set()
   for(let i=0;i<hz;i++){
    step(dx,dy)
    frames.add(x+','+y)
    keys.add(m.cell)
   }
   const [mid,peak]=api.flightCels[dir]
   assert(keys.has(mid)&&keys.has(peak)&&m.cell===mid)
   assert(frames.size>=Math.min(.45*hz,27))
  }
  for(let i=0;i<hz;i++)step(0,0)
  assert.equal(m.cell,2)
  assert.equal(m.lean,0)
  const breath=new Set()
  for(let i=0;i<hz*4;i++){
   step(0,0)
   breath.add(api.breathFrame(m,pilot))
  }
  assert.equal(breath.size,72)
 }
 // Every intermediate drawing keeps the seat edge and gloves pinned.
 for(const [direction] of turns){
  for(let i=0;i<=64;i++){
   const m={pilot,direction,lean:i/64}
   const pair=api.posePair(m)
   if(!pair.t||pair.t===1)continue
   const target=api.poseJoints(m,pair)
   for(const cell of [pair.a,pair.b]){
    const map=api.jointMap(pilot,cell,target)
    const eye=Math.round(target[1])*114+Math.round(target[0])
    const [x,y]=api.joints[pilot][cell]
    assert(Math.hypot(map[eye]%114-x,Math.floor(map[eye]/114)-y)<2)
    for(let j=104*114;j<map.length;j++)assert.equal(map[j],j)
   }
  }
 }
}
console.log('Three pilots, turns, reversals, breathing and seat anchors OK')
