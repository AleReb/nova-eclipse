// Use the game scripts directly. Only DOM rendering and audio are replaced.
const fs=require('node:fs')
const assert=require('node:assert/strict')
const html=fs.readFileSync('dist/index.html','utf8')
const scripts=[...html.matchAll(/<script src="([^"?]+)/g)].map(m=>fs.readFileSync('dist/'+m[1],'utf8'))
scripts.push(html.split('<script>').pop().split('openGallery()\nwindow.addEventListener')[0])
const fixture=`
let seed=7129
const Math=Object.create(globalThis.Math)
Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
const localStorage={},window={},location={},Image=class{}
const element={getContext:()=>({fillRect(){},translate(){}}),setAttribute(){},toDataURL(){},insertAdjacentHTML(){}}
const document={querySelector:()=>element,createElement:()=>element}
`
new Function('assert',fixture+scripts.join('\n')+`
let options,summary
menu=(state,markup,buttons)=>{mode=state;options=buttons;summary=markup}
pilotSelect=(index,model,result)=>{mode='hangar';summary=result}
muted=true
function tick(n,safe=true){
 for(let i=0;i<n&&mode==='play';i++){
  if(safe)player.safe=2
  update(1/60)
  assert.ok(Number.isFinite(player.hp+score+player.power+time))
  assert.ok(enemies.every(e=>Number.isFinite(e.hp+e.x+e.y)))
  assert.ok(threats.length<=104)
 }
}
for(let i=0;i<3;i++){
 trialFlight(i);tick(184)
 const e=enemies.find(e=>e.type===3)
 assert.equal(e.identity,i)
 if(i===0){
  e.shield=4
  const hp=e.hp
  damageContact(e,3);assert.equal(e.hp,hp);assert.equal(e.shield,1)
  damageContact(e,2);assert.equal(e.hp,hp-1);assert.equal(e.shield,0)
 }
 if(i===1){
  assert.ok(e.charge)
  const x=e.charge.x
  player.x=400;tick(103)
  assert.equal(e.charge.x,x)
  assert.ok(e.y>450)
  tick(123);assert.equal(e.charge,null)
 }
 if(i===2){assert.ok(e.forge>0);tick(60);assert.ok(enemies.some(v=>v.forged))}
}
for(const i of [3,4,5]){
 trialFlight(i);tick(280)
 if(i===3){
  assert.ok(hazard.strip)
  player.x=hazard.strip.x;player.safe=0;hazard.strip.age=1.39
  advanceHazard(.02);assert.ok(hazard.ionLock>0)
 }
 if(i===4)assert.ok(enemies.some(e=>e.capital))
 if(i===5)assert.ok(enemies.some(e=>e.rock))
 const health=player.hp
 tick(1700);assert.equal(mode,'end')
 assert.equal(player.hp,health)
}
assert.deepEqual(localStorage,{})
start()
assert.ok(Object.values(player.evolutions).every(x=>!x))
player.modules.fill(1);configure()
assert.ok(Object.values(player.evolutions).every(Boolean))
player.salvo=6;firePrimary(player,false)
assert.ok(shots.some(s=>s.lance))
const count=shots.length;collect(1);assert.equal(shots.length,count+8)
const x=player.x,y=player.y
threats=[{x,y:y-50},{x,y:y-35}]
advanceEvolutions(.01,player);advanceEvolutions(.01,player)
assert.equal(threats.length,1)
const a={x,y,hp:4},b={x:x+30,y,hp:5}
enemies=[a,b];chainArc(a,player);assert.ok(b.hp<5&&a.hp===4)
for(const red of [false,true]){
 start()
 const z=nextZone(red)
 const offer=dispatchDeck[red?1:0].id
 stage=2;flyRoute(red)
 assert.equal(campaign.zone,z);assert.equal(assignment.id,offer)
 assert.equal(risk,red)
}
start()
player.modules[1]=4;configure()
stage=5;sector();tick(140)
const foe=enemies.find(e=>e.type===3)
foe.hp=47
const saved=[time,score,lap,stage,foe.identity]
function wreckShip(){
 player.hp=0;endEncounter()
 assert.equal(mode,'wreck')
 advanceWreck(1.65)
}
wreckShip()
assert.equal(mode,'relay');assert.equal(options.length,2)
options[1][1]()
assert.equal(hull,2);assert.equal(mode,'play');assert.equal(player.hp,8)
assert.equal(player.modules[1],4);assert.equal(foe.hp,47)
assert.deepEqual([time,score,lap,stage,hostileLine()],saved)
wreckShip();assert.equal(options.length,1);options[0][1]()
assert.equal(hull,1)
wreckShip();assert.equal(mode,'hangar');assert.equal(summary.stage,5)
assert.equal(availableCrew().length,0)
start()
let magnetRewards=0
for(let orbit=1;orbit<=3;orbit++){
 assert.equal(lap,orbit)
 for(let sectorId=1;sectorId<=4;sectorId++){
  assert.equal(stage,sectorId)
  tick(3800);assert.equal(mode,'choice')
  if(assignment.reward.startsWith('Imán NV'))magnetRewards++
  options[0][1]()
  if(mode==='choice')options[0][1]()
  if(sectorId<4){assert.equal(mode,'route');options[sectorId%2][1]()}
 }
 assert.equal(stage,5);tick(160)
 enemies.find(e=>e.type===3).hp=0
 tick(1);assert.equal(mode,'cleared')
 options[0][1]()
}
assert.equal(survival.index,1)
assert.ok(player.modules.reduce((a,b)=>a+b)===18+magnetRewards)
for(let j=1;j<=4;j++){
 tick(1640)
 const pair=enemies.filter(e=>e.type===3)
 assert.equal(pair.length,2);assert.notEqual(pair[0].identity,pair[1].identity)
 assert.ok(progressReadout().fraction>0)
 for(const e of pair)damageContact(e,99999)
 tick(1)
 assert.equal(mode,'play');assert.equal(survival.index,j+1)
 assert.equal(survival.beaten,j)
 assert.equal(player.modules.reduce((a,b)=>a+b),18+magnetRewards+j)
}
survivalResult();assert.equal(mode,'end');assert.equal(localStorage.novaPairs,4)
const before=JSON.stringify(localStorage)
trialFlight(6);tick(280);assert.equal(enemies.filter(e=>e.type===3).length,2)
wreckShip();assert.equal(mode,'end');assert.equal(JSON.stringify(localStorage),before)
console.log('3 bosses, 3 zones, 4 combinations, branching, relay and last loss, 3 laps, 4 endless pairs and isolated training OK')
`)(assert)
