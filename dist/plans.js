// IDs match the reference sheets. Favorites are local annotations, not loadout changes.
const roles=['Equilibrada','Rápida','Potente','Caza','Fragata','Cañonera','Dron aliado','Perseguidor','Guardián']
const missionNotes=[
 'Protege la formación de Mika.','Intercepta con Vera.','Artillería pesada para Nyx.',
 'Apunta hacia tu posición.','Dispara en abanico.','Lanza anillos de proyectiles.',
 'Te acompaña y dispara al objetivo más cercano.','Persigue la nave para embestirla.','Protege la salida de la vuelta.'
]
const designNotes=['Placas angulares y cortes rectos','Cascos curvos y aletas continuas','Rieles, blindaje modular y motores expuestos']
const planColors=['#81f8eb','#a5caff','#ffcd76']
let activeSheet=0,focusedRole=0,crewPreview=null
const favorites=new Set()
try{
 const saved=JSON.parse(localStorage.novaPlans||'[]')
 for(const id of saved)if(typeof id==='string'&&/^[ABC][1-9]$/.test(id))favorites.add(id)
}catch{}
function toggleReference(id){
 if(favorites.has(id))favorites.delete(id)
 else favorites.add(id)
 try{localStorage.novaPlans=JSON.stringify([...favorites])}catch{}
}
function planTile(sheet,role,mini=false){
 const code=series[sheet]+role
 const marked=favorites.has(code)
 return '<button class="tile'+(marked?' marked':'')+'" data-code="'+code+'" aria-label="'+code+' · '+roles[role-1]+(marked?' · Marcado':'')+'"'+(mini?' aria-pressed="'+(sheet===activeSheet)+'"':'')+'>'+
  '<b>'+code+'</b>'+(marked?'<em>★</em>':'')+'<img alt="" src="pixels/'+code+'.png"><span>'+(mini?directions[sheet]:roles[role-1])+'</span></button>'
}
function showPlans(sheet=picked[hull],role=0){
 activeSheet=sheet;focusedRole=role;crewPreview=null
 const code=series[sheet]+role
 const ink=planColors[sheet]
 const text=[...favorites].join(' · ')
 const top='<header><h2>'+(role?'Comparar':'Planos')+'</h2>'+(role?'':'<button id="openCrew">PILOTOS</button>')+'<button class="closePlan">'+(role?'PLANOS':'VOLVER')+'</button></header>'
 let content=''
 if(role){
  const craft=role<=3?shipCatalog[role-1][sheet]:null
  const title=craft?pilots[role-1]+' / '+craft.name:role===9?guardians[sheet]:roles[role-1]
  content='<div class="focusPlan"><b>'+code+'</b><img src="pixels/'+code+'.png" alt="'+title+'"><small>'+directions[sheet]+'</small></div>'+
   '<div class="planInfo"><h3>'+title+'</h3><p>'+(craft?craft.pattern:role===9?bossGuide[sheet].tip:missionNotes[role-1])+'</p></div>'+
   '<div class="gridPlan mini">'+series.map((_,i)=>planTile(i,role,true)).join('')+'</div>'+
   '<footer><button id="pin" aria-pressed="'+favorites.has(code)+'">'+(favorites.has(code)?'★ QUITAR ':'☆ MARCAR ')+code+'</button>'+
   (craft?'<button class="cta" id="tryCraft">VER EN HANGAR</button>':'<button class="cta" id="backPlan">VER FLOTA</button>')+'</footer>'
 }else{
  content='<nav aria-label="Plantillas">'+directions.map((name,i)=>'<button data-sheet="'+i+'" aria-pressed="'+(sheet===i)+'">'+series[i]+' · '+name+'</button>').join('')+'</nav>'+
   '<p class="designNote">'+designNotes[sheet]+'</p>'+
   '<div class="gridPlan">'+roles.map((_,i)=>planTile(sheet,i+1)).join('')+'</div>'+
   '<p>Toca una nave para ampliarla y comparar las tres series.</p>'+
   '<footer><div class="refs"><small>MARCADAS · '+favorites.size+'</small><span>'+(text||'Ejemplo · A1, B5 y C9')+'</span></div><button class="cta" id="copyRefs" '+(text?'':'disabled')+'>COPIAR CÓDIGOS</button></footer>'
 }
 menu('plans',top+content,[])
 panel.style.setProperty('--tint',ink)
 panel.querySelector('.closePlan').onclick=closePlan
 if(!role)panel.querySelector('#openCrew').onclick=()=>showCrew(hull)
 panel.querySelectorAll('[data-sheet]').forEach(button=>button.onclick=()=>showPlans(Number(button.dataset.sheet)))
 panel.querySelectorAll('[data-code]').forEach(button=>button.onclick=()=>{
  const target=button.dataset.code
  showPlans(series.indexOf(target[0]),Number(target[1]))
 })
 if(role){
  panel.querySelector('#pin').onclick=()=>{toggleReference(code);showPlans(sheet,role)}
  if(role<=3)panel.querySelector('#tryCraft').onclick=()=>{clearPlanLink();pilotSelect(role-1,sheet)}
  else panel.querySelector('#backPlan').onclick=()=>showPlans(sheet)
 }else panel.querySelector('#copyRefs').onclick=async event=>{
  const button=event.currentTarget
  try{
   await navigator.clipboard.writeText([...favorites].join(', '))
   button.textContent='COPIADOS ✓'
  }catch{
   const field=document.createElement('textarea')
   field.readOnly=true;field.value=[...favorites].join(', ')
   field.setAttribute('aria-label','Códigos seleccionados')
   panel.querySelector('.refs').replaceChildren(field)
   field.focus();field.select();button.textContent='COPIA EL TEXTO'
  }
 }
}
function clearPlanLink(){
 if(['#planos','#pilotos','#simulador'].includes(location.hash))history.replaceState(null,'',location.pathname+location.search)
}
function closePlan(){
 if(crewPreview){clearPlanLink();showPlans(activeSheet)}
 else if(focusedRole)showPlans(activeSheet)
 else{clearPlanLink();homeScreen()}
}
function navigatePlans(e){
 if(e.code==='Escape')closePlan()
 else if(crewPreview){
  const key=previewKeys.indexOf(e.code)
  if(key>=0)setPreviewDrive(key)
  else if(e.code==='KeyF')togglePoseSheet()
  else if(e.code==='KeyQ'||e.code==='KeyE')showCrew((crewPreview.index+(e.code==='KeyQ'?2:1))%3)
  else if(/^[1-4]$/.test(e.key))setPreviewDamage(Number(e.key)-1)
  else return
 }
 else if(e.code==='ArrowLeft'||e.code==='ArrowRight')showPlans((activeSheet+(e.code==='ArrowRight'?1:2))%3,focusedRole)
 else if(/^[1-9]$/.test(e.key))showPlans(activeSheet,Number(e.key))
 else return
 e.preventDefault()
}

// Use an independent rig so the viewer can rehearse a maneuver without
// spending health, selecting a different ship or touching the live run.
const damageLabels=['Intacto','Leve','Grave','Crítico']
function highlightPreview(selector,active){
 panel.querySelectorAll(selector+' button').forEach((button,i)=>button.setAttribute('aria-pressed',String(i===active)))
}
// A scaled flight deck uses the same position samples and collision limits
// as the game. Dragging and presets never affect the active run.
const previewKeys=['ArrowLeft','ArrowUp','ArrowRight','KeyR','ArrowDown','KeyS','KeyI','KeyD','KeyB']
const previewLabels=['Izquierda','Avanzar','Derecha','Respirar','Retroceder','Secuencia','Inversión','Diagonal','Frenada']
const driveVectors=[[-1,0],[0,-1],[1,0],[0,0],[0,1]]
const rehearsals={
 5:[[.48,0,0],[.45,-1,0],[.92,1,0],[.45,-1,0],[.56,0,0],[.56,0,-1],[1.10,0,1],[.54,0,-1],[.7,0,0],
    [.43,1,-1],[.86,-1,1],[.43,1,-1],[1.15,0,0]],
 6:[[.46,-1,0],[.92,1,0],[.92,-1,0],[.46,1,0],[.65,0,0]],
 7:[[.44,1,-1],[.88,-1,1],[.44,1,-1],[.4,0,0],[.44,-1,-1],[.88,1,1],[.44,-1,-1],[.5,0,0]],
 8:[[.61,0,-1],[.95,0,0],[.61,0,1],[1.05,0,0]]
}
// Independent viewing rigs keep the running maneuver intact when a tile
// is inspected. Each contact sheet is rendered once per pilot and damage level.
const banks=[-.94,-.55,0,.55,.94],pitches=[-.91,-.45,0,.45,.91]
function previewPose(index,column,row){
 const m=createRig(index)
 for(const segment of [m.lumbar,m.chest,m.head,m.hair]){
  segment.x=banks[column]
  segment.y=pitches[row]
 }
 m.crestLift=smooth(.18,.96,m.head.y)
 chooseDrawing(m,1)
 m.cell=selectHead(index,m.head.x,m.head.y)
 return m
}
function drawPoseAtlas(demo){
 const {index,c,p,level}=demo
 const rig=demo.study||demo.rig
 if(!demo.atlas||demo.atlas.level!==level){
  const g=partCanvas(570)
  const health={...p,hurt:0,alarm:0}
  for(let row=0;row<5;row++)for(let col=0;col<5;col++){
   const frame=previewPose(index,col,row)
   g.save()
   g.translate(col*114-6,row*114-5)
   renderPortrait(g,index,health,frame)
   drawCockpitDamage(g,health,frame,level)
   g.strokeStyle='#070c1d';g.lineWidth=3;g.strokeRect(7.5,6.5,111,111)
   g.restore()
  }
  demo.atlas={image:g.canvas,level}
 }
 c.drawImage(demo.atlas.image,0,0)
 const nearest=(list,value)=>list.reduce((k,x,i)=>Math.abs(x-value)<Math.abs(list[k]-value)?i:k,0)
 const column=nearest(banks,rig.chest.x),row=nearest(pitches,rig.chest.y)
 c.strokeStyle=colors[index];c.lineWidth=6
 c.strokeRect(column*114+3,row*114+3,108,108)
}
// A light construction grid and leaders show the actual cutouts used by
// the cockpit renderer. No full portrait or backdrop is sampled here.
function drawPartsView(demo){
 const {index,c}=demo,kit=buildKit(index)
 c.fillStyle='#090e25';c.fillRect(0,0,342,342)
 c.fillStyle='#16203c'
 for(let n=11;n<342;n+=20){c.fillRect(n,0,1,342);c.fillRect(0,n,342,1)}
 c.save()
 c.translate(171,0);c.scale(2,2)
 c.strokeStyle='#516084';c.lineWidth=.75
 c.setLineDash([2,2])
 c.beginPath()
 c.moveTo(0,31);c.lineTo(0,157)
 for(const side of [-1,1]){
  c.moveTo(0,76);c.lineTo(side*48,76);c.lineTo(side*62,111);c.lineTo(side*65,155)
 }
 c.stroke()
 placePart(c,kit.heads[restCell],0,28,0,54,25)
 placePart(c,kit.nape,-52,29,0,16,17)
 if(kit.locks)placePart(c,kit.locks[0],56,27,0,index?77:60,26)
 if(kit.braid){
  placePart(c,kit.braid,48,25,0,79,52)
  placePart(c,kit.tail,70,29,0,83,81)
 }
 const vest=kit.suit
 placePart(c,vest.image,0,78,0,54,67)
 placePart(c,vest.collars[3],0,63,0,19,14)
 for(const [side,art] of vest.layers.entries())placePart(c,art,side?3:-3,85,0,54,67)
 placePart(c,vest.center,0,85,0,54,67)
 placePart(c,kit.waist,0,125,0,55,81)
 placePart(c,kit.hem,0,153,0,54,103)
 for(const [i,arm] of kit.arms.entries()){
  const dir=2*i-1,[x,y,ex,ey,wx,wy]=arm.points
  placePart(c,arm.arm,dir*48,72,0,x,y)
  placePart(c,arm.guard,dir*34,116,0,12,12)
  placePart(c,arm.sleeve,dir*61,112,0,ex,ey)
  placePart(c,arm.palm,dir*65,149,0,wx,wy)
 }
 c.restore()
}
function updatePreviewLabel(demo){
 const label=demo.view==='atlas'?'25 poses. Toca una para ampliarla':demo.view==='parts'?'Piezas del traje y la piloto':'Casco '+demo.p.hp+' %'
 demo.canvas.setAttribute('aria-label',crew[demo.index].name+' · '+label)
 panel.querySelector('.flightDeck small').textContent=demo.view==='atlas'?'Toca una pose':'Arrastra la nave'
}
function previewView(view){
 const demo=crewPreview
 demo.view=view
 if(view!=='motion'&&demo.guides){
  demo.guides=false
  panel.querySelector('#guides').setAttribute('aria-pressed','false')
 }
 const size=view==='atlas'?570:342
 if(demo.canvas.width!==size)demo.canvas.width=demo.canvas.height=size
 if(view==='motion')demo.c.setTransform(3,0,0,3,-18,-15)
 else demo.c.setTransform(1,0,0,1,0,0)
 demo.c.imageSmoothingEnabled=false
 for(const [id,name,title] of [['toggleSheet','atlas','Ver poses'],['parts','parts','Ver piezas']]){
  const button=panel.querySelector('#'+id)
  button.textContent=view===name?'Animación':title
  button.setAttribute('aria-pressed',String(view===name))
 }
 demo.canvas.className='crewSprite'+(view==='atlas'?' atlas':'')
 updatePreviewLabel(demo)
}
function togglePoseSheet(){
 previewView(crewPreview.view==='atlas'?'motion':'atlas')
}
function setPreviewDrive(value){
 const demo=crewPreview
 if(demo.view!=='motion')previewView('motion')
 if(demo.study)panel.querySelector('#freeze').click()
 const replay=demo.drive===value&&value<5&&value!==3
 demo.returning=value>=0&&value!==3&&(Math.abs(demo.rig.x-240)>190||Math.abs(demo.rig.y-464)>255)
 demo.drive=value
 demo.timer=0
 demo.segment=0
 demo.release=replay ? .33:0
 demo.pointer=null
 highlightPreview('.driveTabs',value)
}
function setPreviewDamage(level){
 const demo=crewPreview
 demo.level=level
 demo.p.hp=[100,75,50,20][level]
 demo.p.alarm=demo.p.hurt=0
 highlightPreview('.damageTabs',level)
 updatePreviewLabel(demo)
}
function previewToggle(id,setting){
 const button=panel.querySelector('#'+id),demo=crewPreview
 function sync(){
  button.setAttribute('aria-pressed',String(demo[setting]))
  if(setting==='paused')button.textContent=demo.paused?'Reanudar':'Pausa'
  if(setting==='paused'&&!demo.paused){
   demo.study=null
   if(demo.view==='parts')previewView('motion')
  }
  if(setting==='guides'&&demo.guides&&demo.view!=='motion')previewView('motion')
 }
 sync()
 button.onclick=()=>{demo[setting]=!demo[setting];sync()}
}
function showCrew(index=hull){
 const person=crew[index],drive=crewPreview?.drive>=0?crewPreview.drive:5,level=crewPreview?.level??0
 const view=crewPreview?.view??'motion',speed=crewPreview?.speed??1
 const tabs=(items,selected)=>items.map((name,i)=>
  '<button aria-pressed="'+(i===selected)+'">'+name+'</button>').join('')
 const speedLabel=n=>String(n).replace('.',',')+'×'
 const html='<header><h2>Pilotos</h2><button id="demoSpeed" aria-label="Velocidad de animación" title="Velocidad de animación">'+speedLabel(speed)+'</button><button id="toggleSheet" aria-pressed="false">Ver poses</button><button class="closePlan">PLANOS</button></header>'+
  '<nav aria-label="Pilotos" class="crewTabs">'+tabs(pilots,index)+'</nav>'+
  '<div class="pilotName"><b>'+person.name+'</b><span>'+person.role+' · '+person.ability+'</span></div>'+
  '<div class="flightDeck"><canvas width="342" height="342" class="crewSprite" role="img"></canvas>'+
  '<aside><canvas width="112" height="112" id="demoShip" aria-label="Arrastra la nave para probar maniobras"></canvas><small>Arrastra la nave</small>'+
  '<button id="gentle" title="Suavizar la aceleración de las maniobras">Giro suave</button>'+
  '<button id="guides">Articulaciones</button><button id="parts" aria-pressed="false">Ver piezas</button><button id="freeze">Pausa</button></aside></div>'+
  '<nav aria-label="Movimiento" class="driveTabs">'+tabs(previewLabels,drive)+'</nav>'+
  '<div class="damageCaption">Daño del casco</div>'+
  '<nav aria-label="Daño del casco" class="damageTabs">'+tabs(damageLabels,level)+'</nav>'+
  '<footer class="crewActions"><button id="testAlert">Alerta</button><button id="testShield">Escudo</button><button id="testHit">Impacto</button>'+
  '<button class="cta" id="crewHangar">VER NAVES</button></footer>'
 menu('plans',html,[])
 panel.style.setProperty('--tint',colors[index])
 const canvas=panel.querySelector('.crewSprite'),c=canvas.getContext('2d')
 c.setTransform(3,0,0,3,-18,-15)
 c.imageSmoothingEnabled=false
 const rig=createRig(index),p={max:100,hp:100,alarm:0,hurt:0,shield:0}
 rig.y=464
 const radar=panel.querySelector('#demoShip')
 const demo=crewPreview={index,drive,canvas,c,rig,p,timer:0,release:0,segment:0,view,speed,
  radar,pen:radar.getContext('2d'),gentle:crewPreview?.gentle??false,guides:crewPreview?.guides??false,
  paused:false,shield:crewPreview?.shield??false,pointer:null,dx:0,dy:0,trail:[],lastDot:0}
 const rate=panel.querySelector('#demoSpeed')
 rate.onclick=()=>{
  demo.speed=demo.speed===.25?1:demo.speed/2
  rate.textContent=speedLabel(demo.speed)
  rate.setAttribute('aria-label','Velocidad de animación '+rate.textContent)
 }
 panel.querySelector('#toggleSheet').onclick=togglePoseSheet
 panel.querySelector('#parts').onclick=()=>previewView(demo.view==='parts'?'motion':'parts')
 previewView(view)
 canvas.onclick=e=>{
  if(demo.view!=='atlas')return
  const rect=canvas.getBoundingClientRect()
  const axis=t=>Math.max(0,Math.min(4,Math.floor(t*5)))
  p.alarm=p.hurt=0
  demo.study=previewPose(index,axis((e.clientX-rect.left)/rect.width),axis((e.clientY-rect.top)/rect.height))
  previewView('motion')
  if(!demo.paused)panel.querySelector('#freeze').click()
 }
 setPreviewDamage(level)
 previewToggle('gentle','gentle')
 previewToggle('guides','guides')
 previewToggle('freeze','paused')
 previewToggle('testShield','shield')
 const resume=()=>{if(demo.view!=='motion')previewView('motion');if(demo.paused)panel.querySelector('#freeze').click()}
 radar.onpointerdown=e=>{
  if(demo.pointer&&!demo.pointer.done)return
  resume()
  setPreviewDrive(-1)
  radar.setPointerCapture(e.pointerId)
  demo.pointer={id:e.pointerId,x:e.clientX,y:e.clientY,ox:rig.x,oy:rig.y}
  demo.dx=demo.dy=0
 }
 radar.onpointermove=e=>{
  const ptr=demo.pointer
  if(ptr?.id!==e.pointerId)return
  const scale=112/radar.clientWidth
  ptr.tx=ptr.ox+(e.clientX-ptr.x)*scale*446/78
  ptr.ty=ptr.oy+(e.clientY-ptr.y)*scale*612/70
 }
 // Retain the final coordinate until the next sample, even if the
 // pointer is released between animation frames.
 radar.onpointerup=e=>{
  radar.onpointermove(e)
  if(demo.pointer?.id===e.pointerId)demo.pointer.done=true
 }
 radar.onlostpointercapture=e=>{
  if(demo.pointer?.id===e.pointerId)demo.pointer.done=true
 }
 panel.querySelector('.closePlan').onclick=closePlan
 panel.querySelectorAll('.crewTabs button').forEach((b,i)=>b.onclick=()=>showCrew(i))
 panel.querySelectorAll('.driveTabs button').forEach((b,i)=>b.onclick=()=>{resume();setPreviewDrive(i)})
 panel.querySelectorAll('.damageTabs button').forEach((b,i)=>b.onclick=()=>setPreviewDamage(i))
 panel.querySelector('#testAlert').onclick=()=>{resume();p.alarm=.75;p.hurt=0}
 panel.querySelector('#testHit').onclick=()=>{
  resume()
  p.shield=Number(demo.shield)
  p.alarm=demo.shield ? .55:0;p.hurt=demo.shield?0:.65
  const side=driveVectors[demo.drive]?.[0]??0
  strikeRig(rig,{vx:side?-side*155:36,vy:side?25:170},p)
 }
 panel.querySelector('#crewHangar').onclick=()=>{clearPlanLink();pilotSelect(index)}
}
function sampleManeuver(demo,dt){
 const {rig,p,index,drive,pointer}=demo
 let x=rig.x,y=rig.y
 if(drive<0){
  const follow=demo.gentle?1-Math.exp(-dt/.09):1
  const tx=Math.min(463,Math.max(17,pointer?.tx??x))
  const ty=Math.min(770,Math.max(158,pointer?.ty??y))
  x+=follow*(tx-x);y+=follow*(ty-y)
  if(pointer?.done&&Math.hypot(tx-x,ty-y)<.35)demo.pointer=null
 }else if(demo.returning){
  const distance=Math.hypot(240-x,464-y)
  const move=Math.min(1,dt*450/Math.max(1,distance))
  x+=(240-x)*move;y+=(464-y)*move
  if(distance<2){demo.returning=false;demo.release=.34;demo.dx=demo.dy=0}
 }else{
  let [dx,dy]=driveVectors[drive]??[0,0]
  const sequence=rehearsals[drive]
  if(demo.release>0){
   demo.release-=dt
   dx=dy=0
  }else if(sequence){
   const [duration,sx,sy]=sequence[demo.segment]
   dx=sx;dy=sy
   demo.timer+=dt
   if(demo.timer>=duration){
    demo.segment=(demo.segment+1)%sequence.length
    demo.timer-=duration
   }
  }else if(drive!==3){
   // The return stroke is slow so each direction can be replayed.
   demo.timer=(demo.timer+dt)%2.65
   const amount=demo.timer<.5?1:demo.timer<1?0:demo.timer<2.25?-.4:0
   dx*=amount;dy*=amount
  }
  const follow=demo.gentle?1-Math.exp(-dt/.20):1
  demo.dx+=(dx-demo.dx)*follow
  demo.dy+=(dy-demo.dy)*follow
  const distance=[330,390,260][index]*dt
  x+=demo.dx*distance;y+=demo.dy*distance
 }
 advanceRig(rig,Math.min(463,Math.max(17,x)),Math.min(770,Math.max(158,y)),dt,p)
 p.alarm=Math.max(0,p.alarm-dt)
 p.hurt=Math.max(0,p.hurt-dt)
}
function drawFlightDeck(demo){
 const {pen:g,rig,index,trail}=demo
 const x=17+(rig.x-17)*78/446,y=18+(rig.y-158)*70/612
 g.fillStyle='#070e23';g.fillRect(0,0,112,112)
 g.fillStyle='#162441'
 for(let k=8;k<112;k+=16){g.fillRect(k,0,1,112);g.fillRect(0,k,112,1)}
 g.fillStyle=colors[index]
 if(rig.elapsed-demo.lastDot>=.032){
  trail.push([Math.round(x),Math.round(y)])
  if(trail.length>12)trail.shift()
  demo.lastDot=rig.elapsed
 }
 trail.forEach(([u,v],i)=>{g.globalAlpha=(i+1)/17;g.fillRect(u-1,v-1,3,3)})
 g.globalAlpha=1
 drawCraft(g,shipCatalog[index][picked[index]],x,y,[25,21,30][index],rig.bank,rig.pitch,rig.elapsed)
}
function drawRigGuide(c,rig){
 const pose=getSegments(rig.pilot,rig,breathFrame(rig,rig.pilot))
 const [left,right]=pose.arms
 c.save();c.translate(9,11)
 const line=chain=>{
  c.beginPath()
  for(const [u,v] of chain)c.lineTo(u,v)
  c.strokeStyle='#06102b';c.lineWidth=1.8;c.stroke()
  c.strokeStyle='#78fff1';c.lineWidth=.75;c.stroke()
  for(const [u,v] of chain){c.fillStyle='#10152d';c.fillRect(u-1.6,v-1.6,3.2,3.2);c.fillStyle='#ffe565';c.fillRect(u-1,v-1,2,2)}
 }
 // Instrument the two moving panels using the same local points as
 // the flight renderer. The center guide stays on the fixed harness.
 const vest=buildKit(rig.pilot).suit
 const trace=rig.supports.map(s=>{
  const [x,y,a,u,v]=panelPose(pose,vest,breathFrame(rig,rig.pilot),s)
  return rotatePoint(u+10*s.side,v-7,u,v,x,y,a)
 })
 line([trace[0],pose.torso,trace[1]])
 line([pose.waist,pose.torso,pose.collar,pose.head])
 line([left.lower,left.elbow,left.upper,pose.collar,right.upper,right.elbow,right.lower])
 c.restore()
}
function animateCrew(dt){
 if(!crewPreview||!avatars.naturalWidth)return
 const {index,c,p,view,paused,speed}=crewPreview
 const rig=crewPreview.study||crewPreview.rig
 if(!paused&&dt>0)sampleManeuver(crewPreview,dt*speed)
 drawFlightDeck(crewPreview)
 if(view!=='motion'&&!poseSheets[index].naturalWidth)return
 if(view==='atlas')drawPoseAtlas(crewPreview)
 else if(view==='parts')drawPartsView(crewPreview)
 else{
  renderPortrait(c,index,p,rig)
  drawCockpitDamage(c,p,rig,damageTier(p.hp,p.max))
  if(crewPreview.guides)drawRigGuide(c,rig)
 }
}
