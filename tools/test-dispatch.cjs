// Run with node tools/test-dispatch.cjs from the site root.
const fs=require('node:fs')
const assert=require('node:assert/strict')
const code=['battle','effects','expedition','evolutions','wreck','pixels','hud','dispatch','arsenal','mission','ships','pilot']
 .map(name=>fs.readFileSync('dist/'+name+'.js','utf8')).join('\n')
const game=fs.readFileSync('dist/index.html','utf8').split('<script>').pop().split('</script>')[0]
const fixtures=`
const window={},location={},localStorage={}
const Image=class {}
const node={getContext:()=>({}),insertAdjacentHTML(){},setAttribute(){},blur(){}}
const document={querySelector:()=>node,createElement:()=>({getContext:()=>({fillRect(){},translate(){}}),toDataURL:()=>''})}
let inspected
`
const run=new Function('assert',fixtures+'\n'+code+'\n'+game.split('openGallery()\nwindow.addEventListener')[0]+`
effect=()=>{}
menu=(state,html,buttons)=>{mode=state;inspected=buttons}
muted=true
function mission(id,red=false){
 start()
 stage=2;risk=red
 const order=orders.find(o=>o.id===id)
 dispatchDeck=orders.filter(o=>o!==order)
 dispatchDeck.splice(Number(red),0,order)
 sector()
 assert.equal(assignment.id,id)
}
for(const [name,rows] of Object.entries(glyphs)){
 assert.equal(rows.length,13,name)
 for(const row of rows)assert.match(row,/^[.#*+]{13}$/,name)
}
for(const item of [...modules,...supplies,...orders])assert.ok(glyphs[item.icon||item.id])
// All combinations of the three route choices, in normal and patrol laps.
for(let orbit=1;orbit<=6;orbit++)for(let mask=0;mask<8;mask++){
 lap=orbit;best=orbit===1?0:999
 const seen=new Set()
 for(stage=1;stage<=4;stage++){
  risk=stage>1&&!!(mask&(1<<(stage-2)))
  const offered=stage===1?null:dispatchDeck[risk?1:0]
  if(offered){
   assert.notEqual(dispatchDeck[0].id,dispatchDeck[1].id)
   assert.ok(routeButton(risk).includes(offered.action))
  }
  const order=newAssignment()
  if(offered)assert.equal(order.id,offered.id)
  if(stage===1&&lap===1)assert.equal(order.id,'beacon')
  assert.equal(order.reward,risk?'Reparación o equipo':'+1.000 pts')
  assert.ok(!seen.has(order.id));seen.add(order.id)
 }
 assert.equal(newAssignment(),null)
}
mission('beacon')
for(const t of [2,9,15,21]){
 time=t
 updateAssignment(1/60)
 if(assignment.complete)break
 const marker=assignment.markers.at(-1)
 assert.ok(marker)
 player.x=marker.x;player.y=marker.y+20
 updateAssignment(1/60)
 player.y=660
}
assert.equal(assignment.markers.length,0)
assert.equal(score,1000)
objectiveGain('beacon')
assert.equal(score,1000)
mission('target',true)
player.hp-=2
for(let i=0;i<6;i++){
 const e={type:1}
 time=1+5*i
 tagContact(e)
 assert.equal(!!e.tagged,i<5)
}
onKill({});assert.equal(assignment.progress,0)
for(let i=0;i<5;i++)onKill({tagged:true})
assert.equal(score,0)
assert.equal(player.hp,player.max-1)
choose()
inspected[0][1]()
assert.match(inspected[2][0],/Reparación/)
inspected[2][1]()
assert.equal(player.hp,player.max)
mission('target',true)
player.shield=0
objectiveGain('target',3)
assert.equal(player.shield,1)
mission('target',true)
player.shield=1
objectiveGain('target',3)
objectiveGain('target',3)
assert.equal(player.modules[3],1)
choose()
inspected[0][1]()
assert.ok(inspected.every(([html])=>html.includes('NV ')))
inspected[1][1]()
assert.equal(player.modules.reduce((a,b)=>a+b,0),3)
mission('link')
time=3
updateAssignment(0)
player.x=assignment.x;player.y=assignment.y
for(let i=0;i<120;i++)updateAssignment(1/60)
player.x=0;updateAssignment(1)
assert.ok(Math.abs(assignment.progress-2)<1e-6)
player.x=assignment.x
for(let i=0;i<120;i++)updateAssignment(1/60)
assert.equal(score,1000)
mission('streak')
onKill({});onKill({})
player.shield=1;player.safe=0
hit({vx:1,vy:50})
assert.equal(assignment.progress,2)
player.safe=0;hit({vx:1,vy:50})
assert.equal(assignment.progress,0)
for(let i=0;i<10;i++)onKill({})
onHullLoss();assert.equal(assignment.progress,8)
assert.equal(score,1000)
mission('dodge',true)
const pass=()=>({x:player.x+20,y:player.y,vx:0,vy:165})
threats=[pass()]
update(1/60)
assert.equal(assignment.progress,0)
player.safe=0;threats.push(pass())
update(1/60);update(1/60)
assert.equal(assignment.progress,1)
threats.push(pass(),pass())
update(1/60);assert.equal(score,0)
assert.equal(player.hp,player.max)
time=duration/2
assert.equal(progressReadout().fraction,.5)
assert.equal(progressReadout().value,'0:14')
time=duration
assert.equal(progressReadout().value,String(enemies.length))
assert.ok(progressReadout().cleanup)
mission('target')
time=duration;enemies=[];update(1/60)
assert.ok(!assignment.complete)
assert.equal(mode,'choice')
assert.equal(inspected.length,3)
stage=5;sector();update(1/60)
assert.equal(assignment,null)
assert.equal(progressReadout().value,'100%')
enemies[0].hp=bossHealth()/4
assert.equal(progressReadout().value,'25%')
console.log(Object.keys(glyphs).length,'pixel icons, 48 routes, 5 assignments, score, shield, optional objectives, cleanup and boss OK')
`)
run(assert)
