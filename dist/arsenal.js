const supplies=[
 {icon:'bolt',sound:'capsules/bolt',volume:0.34,name:'Ráfaga',color:'#ffcf55',detail:'+25 % de cadencia durante 4 s',duration:4},
 {icon:'nova',sound:'capsules/nova',volume:0.25,name:'Nova',color:'#d697ff',detail:'Fuego circular durante 4 s',duration:4},
 {icon:'shield',sound:'capsules/shield',volume:0.3,name:'Escudo',color:'#52dcff',detail:'Absorbe un impacto · Máx. 1'},
 {icon:'repair',sound:'capsules/repair',volume:0.32,name:'Reparación',color:'#70f4ab',detail:'+1 de vida · Máx. del casco'}
]
function drawPickup(d){
 const item=supplies[d.i],x=Math.round(d.x),y=Math.round(d.y)
 const r=23+Math.round(2*Math.sin(clock*4.5))
 for(const side of [-1,1]){
  rect(x+side*r-1,y-5,3,10,item.color)
  rect(x+side*(r+3)-1,y-2,3,4,'#ffffdf')
 }
 stamp(ctx,item,x,y,38)
}
function card(item,index){
 return iconHTML(item.icon,item.color)+'<span><b>'+item.name+'</b><span>'+item.detail+'</span></span><kbd>'+(index+1)+'</kbd>'
}
// Module ranks last for the run and never require a free slot.
// Derived stats are rebuilt from the base values so choosing order is irrelevant.
const modules=[
 {icon:'wing',name:'Doble ala',color:'#62dcff'},
 {icon:'engine',name:'Impulsor',color:'#ffb262'},
 {icon:'core',name:'Plasma',color:'#ec9dff'},
 {icon:'magnet',name:'Imán',color:'#88ffd4'},
 {icon:'slow',name:'Intercepción',color:'#9cbaff'},
 {icon:'cannon',name:'Artillería',color:'#ff958d'},
 {icon:'drone',name:'Escolta',color:'#8af7af'}
]
function statsFor(levels){
 const [wing,engine,core,magnet,slow,cannon,escort]=levels
 const gain=Math.sqrt
 const level=player.baseLevel+cannon
 return {
  wings:Number(wing>0),wingDamage:wing?.24*(1+.28*gain(wing-1)):0,
  rateFactor:1+.10*gain(engine),powerFactor:1+.12*gain(core),guidance:core>0,
  magnet:75*(1+gain(magnet)),pickupPoints:50+25*magnet,
  slow:1-.48*gain(slow)/(5+gain(slow)),
  level,barrels:Math.min(3,level),
  cannonDamage:level===1?1:level===2?1.25:1.47+.14*gain(level-3),
  escortLevel:1+escort,escortDamage:.66*(1+.27*gain(Math.max(0,escort-1)))
 }
}
function configure(){
 const p=player
 Object.assign(p,statsFor(p.modules))
 p.evolutions=combinations(p.modules)
 // At extreme rates bundle excess pulses into the same shot to limit screen clutter.
 const rate=p.baseRate*p.rateFactor
 p.rate=Math.min(.185/.058,rate)
 p.power=p.basePower*p.powerFactor*(rate/p.rate)
}
function shotDamage(s,p){
 if(s.escort)return p.escortDamage
 if(s.radial)return .8
 const damage=s.wing?p.wingDamage:s.weight*p.cannonDamage/p.barrels
 return (s.heavy?2:1)*(s.lance?1.2:1)*p.power*damage
}
function percent(value){
 return Number((value*100).toFixed(2)).toLocaleString('es-CL')+' %'
}
function upgradeDetail(i,rank){
 const levels=player.modules.slice()
 levels[i]=rank
 const next=statsFor(levels)
 switch(i){
  case 0:return 'Dos tiros laterales al '+percent(next.wingDamage)+' de daño cada uno.'
  case 1:return 'Cadencia total +'+percent(next.rateFactor-1)+'.'
  case 2:return 'Daño +'+percent(next.powerFactor-1)+'. Guía los tiros laterales.'
  case 3:return 'Radio de atracción de '+Math.round(next.magnet)+' px y '+next.pickupPoints+' puntos por cápsula.'
  case 4:return 'Velocidad de las balas enemigas −'+percent(1-next.slow)+'.'
  case 5:return 'Daño frontal +'+percent(next.cannonDamage-1)+'.'+(next.level>=3?' Atraviesa un blanco.':'')
  case 6:return (rank===1?'Añade un tercer dron de apoyo.':'Daño de los tres drones +'+percent(next.escortDamage/.66-1)+'.')
 }
}
function inventory(){
 const items=modules.map((item,i)=>{
  const rank=player.modules[i]
  if(!rank)return ''
  return '<div aria-label="'+item.name+' nivel '+rank+'" title="'+item.name+'">'+iconHTML(item.icon,item.color)+'<span>NV '+rank+'</span></div>'
 }).join('')
 return items?'<div class="loadout">'+items+'</div>':''
}
function randomSelection(pool,n){
 return Array.from({length:n},()=>pool.splice(Math.floor(random()*pool.length),1)[0])
}
function choose(bonus=false){
 if(stage===2)unlock(1)
 const p=player
 const after=()=>{if(risk&&!bonus)choose(true);else route()}
 const heading=sectorTrack(true)
 const ids=modules.map((_,i)=>i)
 const owned=ids.filter(i=>p.modules[i])
 const fresh=ids.filter(i=>!p.modules[i])
 // Before all seven are installed always offer both a new system and a rank increase.
 const options=owned.length&&fresh.length?[randomSelection(owned,1)[0],randomSelection(fresh,1)[0]]:[]
 options.push(...randomSelection(ids.filter(i=>!options.includes(i)),3-options.length))
 const choices=randomSelection(options,3).map((id,i)=>{
  const rank=p.modules[id]+1,item=modules[id]
  const name=item.name+' · NV '+rank
  const note=recipeNote(id)
  const detail=upgradeDetail(id,rank).replaceAll(' %','&nbsp;%')+(note?'<em>'+note+'</em>':'')
  return [card({...item,name,detail},i),()=>{
   p.modules[id]++;configure();after()
  }]
 })
 if(bonus){
  // Replace one card only when the defensive reward can be used.
  const item=p.hp<p.max?3:!p.shield?2:null
  if(item!==null){
   const supply=supplies[item]
   choices[2]=[card(supply,2),()=>{
    if(item===3)p.hp=Math.min(p.max,p.hp+1)
    else p.shield=1
    effect(supply.sound,supply.volume,.085)
    after()
   }]
  }
  menu('choice',heading+'<h2>Botín de la brecha</h2><p>Elige un premio extra · Vida '+p.hp+'/'+p.max+'<br>Los módulos se conservan hasta el fin de la partida.</p>',choices)
  return
 }
 const unlockNote=stage===2&&lap===1&&unlocked.includes(perks[hull])?'<p>Próxima partida · '+perks[hull]+'</p>':''
 const count=p.modules.reduce((total,n)=>total+n,0)
 menu('choice',heading+'<h2>Elige una mejora</h2>'+assignmentCard(assignment,true)+'<p>'+(stage===4?'Próximo combate · Guardián '+guardianName():'Las mejoras se acumulan durante toda la partida.')+'</p>'+inventory()+'<small>MEJORAS '+count+' · VIDA '+p.hp+'/'+p.max+'</small>'+unlockNote,choices)
}
function pause(){
 if(mode==='paused'){play();return}
 if(mode!=='play')return
 const active=[player.rapid,player.nova,player.shield,0]
 const guide=supplies.map((item,index)=>{
  const amount=active[index]
  const status=amount?(index===2?'ACTIVO':Math.ceil(amount)+' s'):''
  const listen=muted?'':'<button class="listen" data-supply="'+index+'" aria-label="Escuchar '+item.name+'">'+controlIcon('sound')+'</button>'
  return '<div>'+iconHTML(item.icon,item.color)+'<div><b>'+item.name+'</b><span>'+item.detail+'</span></div><kbd style="color:'+item.color+'">'+status+'</kbd>'+listen+'</div>'
 }).join('')
 const boss=stage===5?bossGuide[hostileLine()]:null
 const brief=survival?'Resiste la oleada y vence al dúo.':boss?boss.tip:zones[campaign.zone].tip
 const goal=assignment?assignmentCard(assignment,assignment.complete):'<p>'+brief+'</p>'
 const header=training?'<small>SIMULADOR · PRÁCTICA</small>':survival?'<small>SUPERVIVENCIA · OLEADA '+survival.index+'</small>':sectorTrack()
 const pilot=pilots[hull]+' / '+currentCraft().name+' · '+crew[hull].ability
 const extra=training?'<button class="exitFlight">SALIR DEL SIMULADOR</button>':survival?'<button class="exitFlight">FINALIZAR PATRULLA</button>':''
 menu('paused',header+'<h2>Pausa</h2>'+goal+'<p>'+pilot+'<br>'+crew[hull].skill+'</p>'+inventory()+
 '<div class="guide">'+guide+'</div><p>Blindaje ×'+factor(Math.min(lap,11))+' · '+score+' pts · '+kills+(kills===1?' baja':' bajas')+'</p>'+
 '<div class="pauseActions"><button class="resume">CONTINUAR</button><button class="recipesBtn">EVOLUCIONES</button></div>'+extra,[])
 panel.querySelector('.resume').onclick=play
 panel.querySelector('.recipesBtn').onclick=showRecipes
 if(extra)panel.querySelector('.exitFlight').onclick=training?showTraining:survivalResult
 panel.querySelectorAll('.listen').forEach(button=>{
  button.onclick=()=>previewSupply(supplies[Number(button.dataset.supply)],button)
 })
}
function barrage(e,p){
 const limit=bulletCap(false)
 const angle=Math.atan2(p.y-e.y,p.x-e.x)
 const count=Math.min([1,3,5][e.type]+Math.min(lap-1,4)*2,limit-threats.length)
 if(count<1)return
 const radial=e.type>=2
 const phase=time+(e.round||0)*.17
 for(let i=0;i<count;i++){
  const a=radial?phase+i*2*pi/count:angle+(i-(count-1)/2)*(lap===1?.28:.20)
  threats.push({x:e.x,y:e.y,vx:Math.cos(a)*175,vy:Math.sin(a)*175})
 }
 e.round=(e.round||0)+1
 e.cool=2.7/pressure.fireRate
}
