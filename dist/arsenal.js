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
 {icon:'bolt',name:'Ráfaga',color:'#ffcf55',detail:'+25 % de cadencia durante 4 s',duration:4},
 {icon:'nova',name:'Nova',color:'#d697ff',detail:'Fuego circular durante 4 s',duration:4},
 {icon:'shield',name:'Escudo',color:'#52dcff',detail:'Absorbe un impacto · Máx. 1'},
 {icon:'repair',name:'Reparación',color:'#70f4ab',detail:'+1 de vida · Solo en sectores 2 y 4'}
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
const moduleLimit=4
const modules=[
 {icon:'wing',name:'Doble ala',detail:'Dos tiros laterales al 24 % de daño.',color:'#62dcff'},
 {icon:'engine',name:'Impulsor',detail:'Aumenta la cadencia un 10 %.',color:'#ffb262'},
 {icon:'core',name:'Plasma',detail:'+12 % de daño. Guía los tiros laterales.',color:'#ec9dff'},
 {icon:'magnet',name:'Imán',detail:'Atrae cápsulas desde el doble de distancia.',color:'#88ffd4'},
 {icon:'slow',name:'Intercepción',detail:'Reduce un 8 % la velocidad de las balas.',color:'#9cbaff'},
 {icon:'cannon',name:'Artillería',detail:'Sube un nivel. En nivel 3, el disparo atraviesa un blanco.',color:'#ff958d'},
 {icon:'drone',name:'Escolta',detail:'Añade un tercer dron de apoyo.',color:'#8af7af'}
]
function configure(){
 const p=player,has=i=>p.modules.includes(i)
 p.level=p.baseLevel+Number(has(5))
 p.wings=Number(has(0));p.guidance=has(2)
 p.power=p.basePower*(has(2)?1.12:1)
 p.rate=p.baseRate*(has(1)?1.10:1)
 p.magnet=has(3)?150:75
 p.slow=has(4)?.92:1
 p.escortLevel=has(6)?2:1
}
function randomSelection(pool,n){
 return Array.from({length:n},()=>pool.splice(Math.floor(random()*pool.length),1)[0])
}
function inventory(){
 return '<div class="loadout">'+Array.from({length:moduleLimit},(_,i)=>{
  const entry=modules[player.modules[i]]
  return '<div>'+(entry?iconHTML(entry.icon,entry.color):'<i></i>')+'<span>'+(entry?entry.name:'Libre')+'</span></div>'
 }).join('')+'</div>'
}
function choose(bonus=false){
 if(stage===2)unlock(1)
 const p=player,full=p.modules.length>=moduleLimit
 const after=()=>{if(risk&&!bonus)choose(true);else route()}
 const heading='<small>VUELTA '+lap+' · SECTOR '+stage+'</small>'
 if(bonus){
  const choices=[0,1].map(i=>[card(supplies[i],i),()=>{collect(i);after()}])
  choices.push([card({icon:'score',name:'Créditos',detail:'Suma 1.500 puntos.',color:'#ffd58c'},2),()=>{score+=1500;after()}])
  menu('choice',heading+'<h2>Botín de la brecha</h2><p>El efecto comienza al entrar al siguiente sector.</p>',choices)
  return
 }
 const options=randomSelection(modules.filter((_,i)=>!p.modules.includes(i)),full?2:3)
 function show(){
  const choices=options.map((item,i)=>[card(item,i),()=>{
   const id=modules.indexOf(item)
   if(!full){p.modules.push(id);configure();after();return}
   const swap=p.modules.map((old,index)=>[card(modules[old],index),()=>{
    p.modules[index]=id;configure();after()
   }])
   swap.push(['VOLVER',show])
   menu('choice swap',heading+'<h2>Retira un módulo</h2><p>Instalarás '+item.name+' en su lugar.</p>',swap)
  }])
  if(full)choices.push([card({icon:'score',name:'Mantener equipo',detail:'Conserva tus módulos y gana 1.000 puntos.',color:'#ffd58c'},2),()=>{score+=1000;after()}])
  const unlockNote=stage===2&&unlocked.includes(perks[hull])?'<p>Próxima partida · '+perks[hull]+'</p>':''
  menu('choice',heading+'<h2>'+(full?'Ajusta tu equipo':'Elige un módulo')+'</h2>'+inventory()+'<p>'+(full?'Equipo completo · Cambia un módulo o suma puntos.':'Instalados '+p.modules.length+' de '+moduleLimit+' · Vida '+p.hp+'/'+p.max)+'</p>'+unlockNote,choices)
 }
 show()
}
function pause(){
 if(mode==='paused'){play();return}
 if(mode!=='play')return
 const active=[player.rapid,player.nova,player.shield,0]
 const guide=supplies.map((item,index)=>{
  const amount=active[index]
  const status=amount?(index===2?'ACTIVO':Math.ceil(amount)+' s'):''
  return '<div>'+iconHTML(item.icon,item.color)+'<div><b>'+item.name+'</b><span>'+item.detail+'</span></div><kbd style="color:'+item.color+'">'+status+'</kbd></div>'
 }).join('')
 menu('paused','<small>VUELTA '+lap+' · SECTOR '+stage+'</small><h2>Pausa</h2><p>'+pilots[hull]+' / '+currentCraft().name+' · '+crew[hull].ability+'<br>'+crew[hull].skill+'</p>'+inventory()+'<div class="guide">'+guide+'<p>Ráfaga y Nova se reemplazan entre sí.</p></div><p>Blindaje enemigo ×'+factor(lap)+' · '+kills+' bajas</p>',[['CONTINUAR',play]])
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
