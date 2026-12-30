// IDs match the reference sheets. Favorites are local annotations, not loadout changes.
const roles=['Equilibrada','Rápida','Potente','Caza','Fragata','Cañonera','Dron aliado','Perseguidor','Guardián']
const missionNotes=[
 'Protege la formación de Mika.','Intercepta con Vera.','Artillería pesada para Nyx.',
 'Apunta hacia tu posición.','Dispara en abanico.','Lanza anillos de proyectiles.',
 'Te acompaña y dispara al objetivo más cercano.','Persigue la nave para embestirla.','Protege la salida de la vuelta.'
]
const designNotes=['Placas angulares y cortes rectos','Cascos curvos y aletas continuas','Rieles, blindaje modular y motores expuestos']
const planColors=['#81f8eb','#a5caff','#ffcd76']
let activeSheet=0,focusedRole=0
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
  '<b>'+code+'</b>'+(marked?'<em>★</em>':'')+'<img alt="" src="hulls/'+code+'.webp"><span>'+(mini?directions[sheet]:roles[role-1])+'</span></button>'
}
function showPlans(sheet=picked[hull],role=0){
 activeSheet=sheet;focusedRole=role
 const code=series[sheet]+role
 const ink=planColors[sheet]
 const text=[...favorites].join(' · ')
 const top='<header><h2>'+(role?'Comparar':'Planos de flota')+'</h2><button class="closePlan">'+(role?'PLANOS':'VOLVER')+'</button></header>'
 let content=''
 if(role){
  const craft=role<=3?shipCatalog[role-1][sheet]:null
  const title=craft?pilots[role-1]+' / '+craft.name:role===9?guardians[sheet]:roles[role-1]
  content='<div class="focusPlan"><b>'+code+'</b><img src="hulls/'+code+'.webp" alt="'+title+'"><small>'+directions[sheet]+'</small></div>'+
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
 if(location.hash==='#planos')history.replaceState(null,'',location.pathname+location.search)
}
function closePlan(){
 if(focusedRole)showPlans(activeSheet)
 else{clearPlanLink();homeScreen()}
}
function navigatePlans(e){
 if(e.code==='Escape')closePlan()
 else if(e.code==='ArrowLeft'||e.code==='ArrowRight')showPlans((activeSheet+(e.code==='ArrowRight'?1:2))%3,focusedRole)
 else if(/^[1-9]$/.test(e.key))showPlans(activeSheet,Number(e.key))
 else return
 e.preventDefault()
}
