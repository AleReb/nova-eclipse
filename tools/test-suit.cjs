const fs=require('node:fs'),assert=require('node:assert/strict')
const rig=new Function('Image',fs.readFileSync('dist/pilot.js','utf8')+';return {createRig,advanceRig,strikeRig}')(class{})
for(const pilot of [0,1,2]){
 for(const hz of [30,60,120,240]){
  const dt=1/hz,m=rig.createRig(pilot)
  const shift=(x,y,time)=>{
   const frames=[]
   for(let i=0;i<hz*time;i++){
    rig.advanceRig(m,m.x+x*dt,m.y+y*dt,dt)
    const pair=m.supports.map(s=>[s.frameX,s.frameY])
    frames.push(pair)
    for(const s of m.supports){
     assert(Number.isFinite(s.x)&&Number.isFinite(s.y))
     assert(Math.abs(s.frameX)<=2&&Math.abs(s.frameY)<=4)
    }
   }
   return frames
  }
  const left=shift(-330,0,1),right=shift(330,0,1),up=shift(0,-330,1),down=shift(0,330,1),stop=shift(0,0,1)
  rig.strikeRig(m,{vx:48,vy:140},{shield:0})
  const hit=shift(0,0,1)
  rig.strikeRig(m,{vx:48,vy:140},{shield:1})
  const shield=shift(0,0,1)
  for(const sequence of [left,right,up,down,stop,hit,shield])assert(sequence.at(-1).flat().every(n=>n===0))
  const peakTime=hit.findIndex(pair=>pair[0][1]===Math.min(...hit.map(k=>k[0][1])))
  assert((peakTime+1)*dt>=.06&&(peakTime+1)*dt<=.14,'Abrupt impact')
  if(hz>=60)assert(Math.abs(hit[0][0][1])<.8,'First hit frame too large')
  assert(left.some(s=>s[0][1]<s[1][1]-.3))
  assert(right.some(s=>s[0][1]>s[1][1]+.3))
  assert(up.some(s=>s[0][1]>1.7)&&up.some(s=>s[0][1]<-.4),'Vertical rebound missing')
  assert(hit.some(s=>s[0][1]<=-3)&&hit.some(s=>s[0][1]>=1))
  assert(shield.every(s=>Math.abs(s[0][1])<=2))
  for(let n=0;n<1000;n++){
   const x=Math.sin(n*.627)*550,y=Math.sin(n*.45)*620
   shift(x,y,dt)
  }
  shift(0,0,1)
  assert(m.supports.every(s=>s.frameX===0&&s.frameY===0))
 }
}
console.log('Motion, impact, shield, settling and rapid changes OK')
