// Health compounds every orbit. Visual density and projectile velocity are bounded
// separately so that even late orbits keep readable escape routes.
function difficulty(orbit){
 const n=Math.max(0,orbit-1)
 const armor=1.30**n
 const density=Math.min(2.35,1.22**n)
 return {
  armor, boss:Math.round(165*armor),
  density, fireRate:Math.min(1.9,1.20**n),
  bulletSpeed:Math.min(1.52,1.065**n),
  pursuit:Math.min(166,79*1.105**n),
  squadSize:Math.min(9,Math.round(2*1.38**n)),
  points:Math.min(8,1.16**n)
 }
}
function factor(orbit){
 return difficulty(orbit).armor.toLocaleString('es-CL',{minimumFractionDigits:2,maximumFractionDigits:2})
}
const crew=[
 {
  name:'Mika Sato',role:'Capitana de rescate',ability:'Custodia',
  skill:'Empieza cada sector con un escudo que absorbe un impacto.',
  bio:'Fue la última en salir de la estación Faro. Aún lleva en el casco la lista de quienes faltan.',
  voice:'«Cuento tres luces en la sombra. Voy a traerlas de vuelta».',
  ending:'Mika tacha el último nombre. Por primera vez en horas, se quita el casco.'
 },
 {
  name:'Vera Cruz',role:'Mensajera orbital',ability:'Rebufo',
  skill:'Al esquivar por poco, +35 % de cadencia durante 2 s. Se recarga en 5 s.',
  bio:'Aprendió a volar entre las grúas del astillero. Su hermano pilota la última nave del convoy.',
  voice:'«Cuando veas mi estela, acelera. Yo me ocupo del resto».',
  ending:'La última nave cruza a toda velocidad. Vera reconoce la risa de su hermano entre la estática.'
 },
 {
  name:'Nyx Vale',role:'Artillera veterana',ability:'Ruptura',
  skill:'Cada quinta salva de cañón inflige el doble de daño y atraviesa hasta tres enemigos.',
  bio:'Diseñó el blindaje del Guardián. Todavía recuerda el único punto débil que dejó fuera de los planos.',
  voice:'«Yo le enseñé a resistir. También sé dónde apuntar».',
  ending:'Nyx borra su firma del sistema de defensa. El radar se apaga y la tercera nave sale a la luz.'
 }
]
const rescueLog=[
 'El primer transporte cruza el anillo. Desde la otra orilla llega una señal de auxilio. Quedan dos naves.',
 'El segundo transporte está a salvo. El último avanza sin luces. Solo se oye un pulso de radio.',
 'Los tres transportes han cruzado.'
]
function chapter(orbit,pilot){
 if(orbit===3)return rescueLog[2]+' '+crew[pilot].ending
 if(orbit>3)return 'Patrulla libre · El corredor sigue abierto. Otra formación se aproxima al anillo.'
 return rescueLog[orbit-1]
}
function sectorMessage(){
 if(lap>3)return 'Patrulla libre · Órbita '+lap
 return ['','El convoy espera al otro lado del anillo.','La señal del convoy llega desde el siguiente sector.','El Guardián ha detectado el transporte.','Último sector antes del Guardián. Prepara la escolta.'][stage]
}
function briefing(){
 const c=crew[hull]
 menu('story','<div class="scene"></div><article><small>ÓRBITA DE FARO · 2186</small><h2>El último convoy</h2>'+
 '<p>Al comenzar el eclipse, el Guardián de la estación Faro abrió fuego contra las naves que debía proteger. Tres transportes civiles quedaron atrapados dentro del anillo.</p>'+
 '<p>Cruza cuatro sectores y destruye al Guardián para rescatar un transporte por vuelta. Si tu nave cae, otra piloto puede tomar el relevo. Tras el tercer rescate se abre la supervivencia.</p>'+
 '<div class="radio">'+portrait(hull)+'<div><b>'+c.name+'</b><br>'+c.voice+'</div></div></article>',
 [['DESPEGAR CON '+pilots[hull].toUpperCase(),()=>{try{localStorage.novaBriefing='seen'}catch{}start()}],['VOLVER',homeScreen]])
}
function launch(){
 let seen=false
 try{seen=localStorage.novaBriefing==='seen'}catch{}
 if(seen)start()
 else briefing()
}
