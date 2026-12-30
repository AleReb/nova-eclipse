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
   '<div class="planInfo"><h3>'+title+'</h3><p>'+(craft?craft.pattern:missionNotes[role-1])+'</p></div>'+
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
 if(['#planos','#pilotos'].includes(location.hash))history.replaceState(null,'',location.pathname+location.search)
}
function closePlan(){
 if(crewPreview){clearPlanLink();showPlans(activeSheet)}
 else if(focusedRole)showPlans(activeSheet)
 else{clearPlanLink();homeScreen()}
}
function navigatePlans(e){
 if(e.code==='Escape')closePlan()
 else if(crewPreview){
  const {index,drive}=crewPreview
  if(e.code==='ArrowLeft'||e.code==='ArrowRight')showCrew((index+(e.code==='ArrowRight'?1:2))%3)
  else if(e.code==='ArrowUp'||e.code==='ArrowDown')setPreviewDrive(Math.max(-1,Math.min(1,drive+(e.code==='ArrowDown'?1:-1))))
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
function setPreviewDrive(value){
 crewPreview.drive=value
 highlightPreview('.driveTabs',value+1)
}
function setPreviewDamage(level){
 const demo=crewPreview
 demo.level=level
 demo.p.hp=[100,75,50,20][level]
 demo.p.alarm=demo.p.hurt=0
 highlightPreview('.damageTabs',level)
 demo.canvas.setAttribute('aria-label',crew[demo.index].name+' · Casco '+demo.p.hp+' %')
}
function showCrew(index=hull){
 const person=crew[index],drive=crewPreview?.drive??0,level=crewPreview?.level??0
 const tabs=(items,selected)=>items.map((name,i)=>
  '<button aria-pressed="'+(i===selected)+'">'+name+'</button>').join('')
 const html='<header><h2>Pilotos</h2><button class="closePlan">PLANOS</button></header>'+
  '<nav aria-label="Pilotos" class="crewTabs">'+tabs(pilots,index)+'</nav>'+
  '<div class="pilotName"><b>'+person.name+'</b><span>'+person.role+' · '+person.ability+'</span></div>'+
  '<canvas width="114" height="114" class="crewSprite" role="img"></canvas>'+
  '<nav aria-label="Movimiento" class="driveTabs">'+tabs(['Avanzar','Reposo','Retroceder'],drive+1)+'</nav>'+
  '<div class="damageCaption">Daño del casco</div>'+
  '<nav aria-label="Daño del casco" class="damageTabs">'+tabs(damageLabels,level)+'</nav>'+
  '<footer class="crewActions"><button id="testAlert">Alerta</button><button id="testHit">Impacto</button>'+
  '<button class="cta" id="crewHangar">VER NAVES</button></footer>'
 menu('plans',html,[])
 panel.style.setProperty('--tint',colors[index])
 const canvas=panel.querySelector('.crewSprite'),c=canvas.getContext('2d')
 c.translate(-6,-5)
 c.imageSmoothingEnabled=false
 const rig=createRig(),p={max:100,hp:100,alarm:0,hurt:0,shield:0}
 crewPreview={index,drive,canvas,c,rig,p}
 setPreviewDamage(level)
 panel.querySelector('.closePlan').onclick=closePlan
 panel.querySelectorAll('.crewTabs button').forEach((b,i)=>b.onclick=()=>showCrew(i))
 panel.querySelectorAll('.driveTabs button').forEach((b,i)=>b.onclick=()=>setPreviewDrive(i-1))
 panel.querySelectorAll('.damageTabs button').forEach((b,i)=>b.onclick=()=>setPreviewDamage(i))
 panel.querySelector('#testAlert').onclick=()=>{p.alarm=.75;p.hurt=0}
 panel.querySelector('#testHit').onclick=()=>{
  p.alarm=0;p.hurt=.65
  strikeRig(rig,{vx:48,vy:140},p)
 }
 panel.querySelector('#crewHangar').onclick=()=>{clearPlanLink();pilotSelect(index)}
}
function animateCrew(dt){
 if(!crewPreview||!avatars.naturalWidth)return
 const {index,drive,c,rig,p}=crewPreview
 advanceRig(rig,rig.x,rig.y+[330,390,260][index]*drive*dt,dt)
 p.alarm=Math.max(0,p.alarm-dt)
 p.hurt=Math.max(0,p.hurt-dt)
 renderPortrait(c,index,p,rig)
 drawCockpitDamage(c,p,rig,damageTier(p.hp,p.max))
}
