// Regression tests for the isolated training deck and its input handlers.
const assert=require('node:assert/strict'),fs=require('node:fs')
const controls=new Map()
const panel={style:{setProperty(){}},querySelectorAll(){return []},querySelector(key){
 if(!controls.has(key))controls.set(key,{
  clientWidth:112,getContext:()=>({setTransform(){}}),setAttribute(){},setPointerCapture(){},click(){this.onclick()}
 })
 return controls.get(key)
}}
const src=['pilot','plans'].map(name=>fs.readFileSync('dist/'+name+'.js','utf8')).join('\n')
const api=new Function('Image','panel','colors','crew','pilots','menu',src+
 ';return {showCrew,sampleManeuver,setPreviewDrive,get:()=>crewPreview}')(class{},panel,[],[{},{},{}],['a','b','c'],()=>{})
for(const pilot of [0,1,2]){
 api.showCrew(pilot)
 const demo=api.get(),radar=demo.radar,rig=demo.rig
 const sheet=panel.querySelector('#toggleSheet')
 sheet.click()
 assert.equal(demo.view,'atlas')
 assert.equal(demo.canvas.width,570)
 demo.canvas.getBoundingClientRect=()=>({left:15,top:18,width:300,height:300})
 demo.canvas.onclick({clientX:27,clientY:310})
 assert(demo.paused&&demo.study.chest.x<-.9&&demo.study.chest.y>.9)
 assert.equal(demo.view,'motion')
 const parts=panel.querySelector('#parts')
 parts.click()
 assert.equal(demo.view,'parts')
 panel.querySelector('#guides').click()
 assert(demo.guides&&demo.view==='motion')
 panel.querySelector('#guides').click()
 panel.querySelector('#freeze').click()
 assert(!demo.paused&&!demo.study)
 const advance=(n=1)=>{for(let f=0;f<n;f++)api.sampleManeuver(demo,1/60)}
 const event=(x,y)=>({pointerId:12,clientX:x,clientY:y})
 radar.onpointerdown(event(56,56))
 radar.onpointermove(event(76,35))
 advance()
 assert(rig.x>240&&rig.y<464&&demo.drive===-1)
 radar.onpointermove(event(25,90))
 advance()
 assert(rig.x<240&&rig.y>464&&rig.vx<0&&rig.vy>0)
 radar.onpointerup(event(0,0))
 radar.onlostpointercapture(event(0,0))
 advance()
 assert.equal(rig.x,17);assert.equal(rig.y,158);assert.equal(demo.pointer,null)
 api.setPreviewDrive(6)
 advance(120)
 assert(!demo.returning&&rig.x>17&&rig.x<463)
 for(const preset of [0,1,2,3,4,5,6,7,8]){
  api.setPreviewDrive(preset)
  advance(600)
  assert(rig.x>=17&&rig.x<=463&&rig.y>=158&&rig.y<=770)
  assert(Number.isFinite(rig.chest.x+rig.chest.y))
 }
 panel.querySelector('#testShield').click()
 panel.querySelector('#testHit').click()
 assert.equal(rig.shielded,true)
 panel.querySelector('#testShield').click()
 panel.querySelector('#testHit').click()
 assert.equal(rig.shielded,false)
}
console.log('All presets, pointer reversal, release, edge return and shield OK')
