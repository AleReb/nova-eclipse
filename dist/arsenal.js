// One vector library for the playfield, dashboard and inventory.
const symbols={
 bolt:'M18 3H11L5 17H12L9 29L26 12H18L23 3Z',
 nova:'M16 2L19 10L26 6L22 13L30 16L22 19L26 26L19 22L16 30L13 22L6 26L10 19L2 16L10 13L6 6L13 10Z M16 12L12 16L16 20L20 16Z',
 shield:'M16 2L28 7V14Q28 23 16 30Q4 23 4 14V7Z M16 7V24Q23 20 23 14V10Z',
 repair:'M11 3H21V11H29V21H21V29H11V21H3V11H11Z',
 wing:'M16 3L19 17L29 10L26 23L18 20L16 29L14 20L6 23L3 10L13 17Z',
 engine:'M4 14L16 3L28 14V20L16 10L4 20Z M4 24L16 14L28 24V30L16 20L4 30Z',
 core:'M16 2L29 16L16 30L3 16Z M16 8L9 16L16 24L23 16Z M16 12L19 16L16 20L13 16Z',
 magnet:'M3 4H10V17A6 6 0 0 0 22 17V4H29V17A13 13 0 0 1 3 17Z M3 9H10V11H3Z M22 9H29V11H22Z',
 slow:'M4 4H28V8H25L19 16L25 24H28V28H4V24H7L13 16L7 8H4Z M12 8L16 13L20 8Z M16 19L12 24H20Z',
 cannon:'M6 8L10 3L14 8V26H6Z M18 8L22 3L26 8V26H18Z',
 drone:'M3 9L9 4L13 17L9 25L4 20Z M29 9L23 4L19 17L23 25L28 20Z M13 22L16 14L19 22L16 29Z',
 score:'M16 3L20 11L29 13L22 19L24 28L16 24L8 28L10 19L3 13L12 11Z',
 path:'M13 29V15L6 8L11 3L16 9L21 3L26 8L19 15V29Z',
 danger:'M16 2L31 28H1Z M14 11H18V20H14Z M14 22V25H18V22Z'
}
const supplies=[
 {icon:'bolt',sound:'capsules/bolt',volume:0.34,name:'Ráfaga',color:'#ffcf55',detail:'+25 % de cadencia durante 4 s',duration:4},
 {icon:'nova',sound:'capsules/nova',volume:0.25,name:'Nova',color:'#d697ff',detail:'Fuego circular durante 4 s',duration:4},
 {icon:'shield',sound:'capsules/shield',volume:0.3,name:'Escudo',color:'#52dcff',detail:'Absorbe un impacto · Máx. 1'},
 {icon:'repair',sound:'capsules/repair',volume:0.32,name:'Reparación',color:'#70f4ab',detail:'+1 de vida · Solo en sectores 2 y 4'}
]
const framePath='M7 1H25L31 7V25L25 31H7L1 25V7Z'
function iconHTML(id,color){
 return '<svg viewBox="-2 -2 36 36" aria-hidden="true" style="color:'+color+'"><path d="'+framePath+'" fill="#080e24" stroke="currentColor" stroke-width="2"/><path transform="translate(3.2 3.2) scale(.8)" d="'+symbols[id]+'" fill-rule="evenodd" fill="currentColor"/></svg>'
}
const stampCache=new Map()
function stamp(c,item,x,y,size){
 if(!stampCache.has(item.icon)){
  const tile=document.createElement('canvas')
  tile.width=tile.height=72
  const g=tile.getContext('2d')
  g.scale(2,2);g.translate(2,2)
  const frame=new Path2D(framePath)
  g.fillStyle='#080e24';g.fill(frame)
  g.strokeStyle=item.color;g.lineWidth=2;g.stroke(frame)
  g.translate(3.2,3.2);g.scale(.8,.8)
  g.fillStyle=item.color;g.fill(new Path2D(symbols[item.icon]),'evenodd')
  stampCache.set(item.icon,tile)
 }
 c.drawImage(stampCache.get(item.icon),Math.round(x-size/2),Math.round(y-size/2),size,size)
}
function drawPickup(d){
 const item=supplies[d.i],r=22+1.6*Math.sin(clock*4.5)
 ctx.save()
 ctx.translate(d.x,d.y)
 ctx.strokeStyle=item.color;ctx.lineWidth=2
 for(const sx of [-1,1]){
  ctx.beginPath();ctx.moveTo(sx*r,-5);ctx.lineTo(sx*(r+3),0);ctx.lineTo(sx*r,5);ctx.stroke()
 }
 stamp(ctx,item,0,0,38)
 ctx.restore()
}
function drawBoosts(p){
 const states=[p.rapid,p.nova,p.shield]
 for(let i=0;i<3;i++){
  let value=states[i],item=supplies[i],x=282+49*i
  ctx.save()
  ctx.globalAlpha=value?1:.26
  stamp(ctx,item,x,81,26)
  if(value){
   ctx.fillStyle=item.color
   ctx.fillRect(x-13,96,26*(i===2?1:Math.min(1,value/(i===0&&p.rapid===p.rebufo?2:item.duration))),3)
  }
  ctx.restore()
 }
 if(noticeTime>0)label(notice,264,117,14,noticeInk)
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
 // At extreme rates bundle excess pulses into the same shot to limit screen clutter.
 const rate=p.baseRate*p.rateFactor
 p.rate=Math.min(.185/.058,rate)
 p.power=p.basePower*p.powerFactor*(rate/p.rate)
}
function shotDamage(s,p){
 if(s.escort)return p.escortDamage
 if(s.radial)return .8
 const damage=s.wing?p.wingDamage:s.weight*p.cannonDamage/p.barrels
 return (s.heavy?2:1)*p.power*damage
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
 const heading='<small>VUELTA '+lap+' · SECTOR '+stage+'</small>'
 if(bonus){
  const choices=[0,1].map(i=>[card(supplies[i],i),()=>{collect(i);after()}])
  choices.push([card({icon:'score',name:'Créditos',detail:'Suma 1.500 puntos.',color:'#ffd58c'},2),()=>{score+=1500;after()}])
  menu('choice',heading+'<h2>Botín de la brecha</h2><p>El efecto comienza al entrar al siguiente sector.</p>',choices)
  return
 }
 const ids=modules.map((_,i)=>i)
 const owned=ids.filter(i=>p.modules[i])
 const fresh=ids.filter(i=>!p.modules[i])
 // Before all seven are installed always offer both a new system and a rank increase.
 const options=owned.length&&fresh.length?[randomSelection(owned,1)[0],randomSelection(fresh,1)[0]]:[]
 options.push(...randomSelection(ids.filter(i=>!options.includes(i)),3-options.length))
 const choices=randomSelection(options,3).map((id,i)=>{
  const rank=p.modules[id]+1,item=modules[id]
  const name=item.name+' · NV '+rank
  return [card({...item,name,detail:upgradeDetail(id,rank)},i),()=>{
   p.modules[id]++;configure();after()
  }]
 })
 const unlockNote=stage===2&&lap===1&&unlocked.includes(perks[hull])?'<p>Próxima partida · '+perks[hull]+'</p>':''
 const count=p.modules.reduce((total,n)=>total+n,0)
 menu('choice',heading+'<h2>Elige una mejora</h2><p>Cada nivel se suma hasta el final de la partida.</p>'+inventory()+'<small>MEJORAS '+count+' · VIDA '+p.hp+'/'+p.max+'</small>'+unlockNote,choices)
}
function pause(){
 if(mode==='paused'){play();return}
 if(mode!=='play')return
 const active=[player.rapid,player.nova,player.shield,0]
 const guide=supplies.map((item,index)=>{
  const amount=active[index]
  const status=amount?(index===2?'ACTIVO':Math.ceil(amount)+' s'):''
  const listen=muted?'':'<button class="listen" data-supply="'+index+'" aria-label="Escuchar '+item.name+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 9h4l5-4v14l-5-4H3z"/><path fill="none" stroke="currentColor" stroke-width="2" d="M15 9q3 3 0 6m3-9q6 6 0 12"/></svg></button>'
  return '<div>'+iconHTML(item.icon,item.color)+'<div><b>'+item.name+'</b><span>'+item.detail+'</span></div><kbd style="color:'+item.color+'">'+status+'</kbd>'+listen+'</div>'
 }).join('')
 menu('paused','<small>VUELTA '+lap+' · SECTOR '+stage+'</small><h2>Pausa</h2><p>'+pilots[hull]+' / '+currentCraft().name+' · '+crew[hull].ability+'<br>'+crew[hull].skill+'</p>'+inventory()+'<div class="guide">'+guide+'<p>Ráfaga y Nova se combinan. Cada cápsula suma 4 s.</p></div><p>Blindaje enemigo ×'+factor(lap)+' · '+kills+(kills===1?' baja':' bajas')+'</p>',[['CONTINUAR',play]])
 panel.querySelectorAll('.listen').forEach(button=>{
  button.onclick=()=>previewSupply(supplies[Number(button.dataset.supply)],button)
 })
}
function barrage(e,p){
 const boss=e.type===3
 const limit=(boss?54:30)+Math.min(50,(lap-1)*12)
 const angle=Math.atan2(p.y-e.y,p.x-e.x)
 const count=Math.min([1,3,5,10][e.type]+Math.min(lap-1,4)*(boss?4:2),limit-threats.length)
 if(count<1)return
 const radial=e.type>=2
 const phase=time+(e.round||0)*.17
 for(let i=0;i<count;i++){
  const a=radial?phase+i*2*pi/count:angle+(i-(count-1)/2)*(lap===1?.28:.20)
  threats.push({x:e.x,y:e.y,vx:Math.cos(a)*175,vy:Math.sin(a)*175})
 }
 if(boss&&threats.length<limit)threats.push({x:e.x,y:e.y,vx:245*Math.cos(angle),vy:245*Math.sin(angle)})
 e.round=(e.round||0)+1
 e.cool=(boss?(e.hp<bossHealth()/2?.75:1.05):2.7)/pressure.fireRate
}
