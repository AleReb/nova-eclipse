// Chassis and pilots are independent of the persistent pilot rank.
const series=['A','B','C'],directions=['Prisma','Marea','Forja']
const shipCatalog=[
 [
  {name:'Géminis',key:'A1',span:51,style:'cross',ports:[-0.24,0.24],pattern:'Dos haces que se cruzan a media distancia.'},
  {name:'Vector',key:'B1',span:56,style:'direct',ports:[-0.06,0.06],pattern:'Fuego frontal en línea recta.'},
  {name:'Ala Delta',key:'C1',span:46,style:'sweep',ports:[-0.305,0.305],pattern:'Barrido de izquierda a derecha en tres tiempos.'}
 ],
 [
  {name:'Saeta',key:'A2',span:30,style:'swift',ports:[0],pattern:'Disparo frontal un 20 % más veloz.'},
  {name:'Aguja',key:'B2',span:26,style:'direct',ports:[0],pattern:'Fuego frontal en línea recta.'},
  {name:'Víbora',key:'C2',span:23,style:'alternate',ports:[0],pattern:'Alterna la trayectoria a ambos lados del casco.'}
 ],
 [
  {name:'Titán',key:'A3',span:69,style:'parallel',ports:[-0.205,-0.1,0.1,0.205],pattern:'Dos cañones paralelos de tiro simultáneo.'},
  {name:'Bastión',key:'B3',span:61,style:'direct',ports:[-0.245,-0.15,0.15,0.245],pattern:'Fuego frontal en línea recta.'},
  {name:'Yunque',key:'C3',span:60,style:'fan',ports:[-0.34,-0.21,0.21,0.34],pattern:'Fuego en abanico de tres vías.'}
 ]
]
const battleArt={}
for(const line of series)for(let role=1;role<=9;role++){
 const id=line+role,image=new Image()
 image.src='hulls/'+id+'.webp'
 battleArt[id]=image
}
const picked=[0,0,0]
try{
 const saved=JSON.parse(localStorage.novaShips||'[]')
 for(let i=0;i<3;i++)if([0,1,2].includes(saved[i]))picked[i]=saved[i]
}catch{}
function currentCraft(){return shipCatalog[hull][picked[hull]]}
function texture(key){
 const image=battleArt[key]
 return image&&image.complete!==false&&(image.naturalWidth??image.width)>0?image:null
}
// Split one salvo across its primary barrels, preserving the original damage budget.
function salvo(craft,level,round){
 const style=craft.style
 const linked=style==='cross'||style==='parallel'
 const count=style==='fan'?3:linked?Math.max(2,level):level
 const result=[]
 for(let i=0;i<count;i++){
  const lane=i-(count-1)/2
  let dx=lane*11,dy=-15,vx=0,vy=-600
  switch(style){
   case 'cross':
    dx=lane*17/(count-1);dy=dx===0?-6:-25;vx=-dx*3.5
    break
   case 'parallel':
    dx=lane*18/(count-1);dy=dx===0?-6:-25
    break
   case 'swift':
    dx=lane*4;dy=-24;vy=-720
    break
   case 'sweep':vx=((round-1)%3-1)*54;break
   case 'alternate':dx=lane*4+(round%2?-4:4);vx=round%2?-13:13;break
   case 'fan':dx=lane*15;vx=lane*60;break
  }
  result.push({dx,dy,vx,vy,weight:level/count})
 }
 return result
}
function firePrimary(p,heavy){
 const craft=currentCraft()
 for(const shot of salvo(craft,p.barrels,p.salvo)){
  shots.push({heavy,x:p.x+shot.dx,y:p.y+shot.dy,vx:shot.vx,vy:shot.vy,
   weight:shot.weight,hit:new Set()})
 }
 for(let i=1;i<=p.wings;i++)for(const side of [-1,1]){
  shots.push({heavy,x:p.x+side*i*10,y:p.y-15,vx:side*i*90,wing:true,guided:p.guidance,hit:new Set()})
 }
}
function drawCraft(c,craft,x,y,width,bank,throttle,t){
 const art=texture(craft.key)
 if(!art)return false
 const height=width*art.height/art.width
 c.save()
 c.translate(x,y)
 c.rotate(bank*.075)
 c.scale(1-.16*Math.abs(bank),1)
 const size=width/craft.span
 if(craft.ports){
  for(let port of craft.ports){
   const cx=port*width,cy=height*({B1:.393,B2:.374,B3:.417}[craft.key]??.437)
   const w=size*(craft.ports.length===1?2.55:craft.ports.length===2?2.6:2.1)
   const length=w*(3.6+Math.sin(t*35+port*13)*.48-throttle*.8)
   const ink=c.createLinearGradient(cx,cy,cx,cy+length)
   ink.addColorStop(0,'#efffff');ink.addColorStop(.35,'#70ffff')
   ink.addColorStop(1,'#128cff00')
   c.fillStyle=ink
   c.beginPath();c.moveTo(cx-w,cy);c.lineTo(cx+w,cy)
   c.lineTo(cx-bank*w*.6,cy+length);c.fill()
  }
 }
 c.imageSmoothingEnabled=!!craft.ports
 c.drawImage(art,-width*.5,-height*.5,width,height)
 c.restore()
 return true
}
const guardians=['Centinela','Mantis','Fundición']
function hostileLine(){return (picked[hull]+lap-1)%series.length}
function guardianName(){return guardians[hostileLine()]}
function paintEnemy(e){
 const kind=e.type
 const key=series[hostileLine()]+(e.swarm?8:kind===3?9:kind+4)
 const art=texture(key)
 if(!art)return false
 const span=e.swarm?29:[39,48,64,142][kind]
 const width=Math.min(span,span*art.width/art.height)
 const height=width*art.height/art.width
 ctx.save()
 ctx.translate(e.x,e.y)
 if(kind!==3&&!e.swarm)ctx.rotate(Math.cos(e.age*2)*.065)
 ctx.drawImage(art,-width/2,-height/2,width,height)
 if(!e.swarm&&e.cool<.28&&e.y>138){
  const wind=Math.min(1,1-e.cool/.28)
  ctx.globalAlpha=.38+wind*.48
  disk(0,0,(kind===3?12:5)*wind,'#ff7039')
  disk(0,0,(kind===3?7:3)*wind,'#fffbd9')
 }
 ctx.restore()
 return true
}

// Preview the mounted gun pattern in the hangar with the same salvo geometry as combat.
let berth=null
function renderHangar(){
 const {pilot,model,display,tiles}=berth
 const craft=shipCatalog[pilot][model]
 const c=display.getContext('2d')
 const art=texture(craft.key)
 const ink=colors[pilot]
 c.clearRect(0,0,400,388)
 c.save()
 c.strokeStyle=ink;c.lineWidth=3;c.globalAlpha=.65
 for(let sx of [-1,1])for(let sy of [-1,1]){
  const x=200+sx*169,y=194+sy*161
  c.beginPath();c.moveTo(x-sx*31,y);c.lineTo(x,y);c.lineTo(x,y-sy*31);c.stroke()
 }
 c.fillStyle=ink
 for(let side of [-1,1])for(let i=-5;i<=5;i++){
  c.globalAlpha=.18+.58*Math.max(0,1-Math.abs(i-5*Math.sin(clock*1.9))*.52)
  c.fillRect(200+side*169,194+i*19,side*(i%5===0?-17:-9),3)
 }
 c.restore()
 if(art){
  const width=Math.min(270,229*art.width/art.height)
  const center=211+Math.sin(clock*2.8)*4
  const scale=width/(craft.span*.85)
  const period=.32
  for(let k=0;k<2;k++){
   const t=clock%period+k*period
   const round=Math.floor(clock/period)-k+4
   for(const s of salvo(craft,ranks[pilot]===2?2:1,round)){
    const rise=-s.vy*t*.39
    const drift=craft.style==='cross'?s.vx*t*scale*1.65:s.vx*t*2.35
    const x=200+s.dx*scale+drift,y=center+s.dy*scale-rise
    c.fillStyle=ink;c.fillRect(x-3,y-25,6,25)
    c.fillStyle='#ffffff';c.fillRect(x-1,y-23,2,21)
   }
  }
  drawCraft(c,craft,200,center,width,0,0,clock)
 }
 for(let i=0;i<tiles.length;i++){
  const tile=tiles[i],option=shipCatalog[pilot][i],art=texture(option.key)
  if(!art||tile.ready)continue
  tile.ready=drawCraft(tile.getContext('2d'),option,80,55,Math.min(134,96*art.width/art.height),0,0,0)
 }
}
function pilotSelect(index=hull,model=picked[index]){
 const person=crew[index],ink=colors[index],hp=[5,3,8][index]+Number(index===0&&ranks[index]>0)
 const badge=ranks[index]===2?perks[index]+' · Artillería inicial de nivel 2':ranks[index]?perks[index]+' · Vence al Guardián para empezar con artillería de nivel 2':'Supera el sector 2 para obtener '+perks[index].toLowerCase()+'.'
 const craft=shipCatalog[index][model]
 const line=directions[model]
 const pilotsBar=pilots.map((name,i)=>'<button aria-pressed="'+(i===index)+'">'+portrait(i)+name+'</button>').join('')
 const craftBar=shipCatalog[index].map((s,i)=>'<button aria-pressed="'+(i===model)+'"><canvas width="160" height="120" aria-hidden="true"></canvas>'+s.key+' · '+s.name+'</button>').join('')
 menu('hangar','<header><h2>Hangar</h2><small>FLOTA · 9 NAVES</small></header>'+
  '<nav aria-label="Pilotos" class="rosterBar">'+pilotsBar+'</nav>'+
  '<div class="flightDeck"><canvas aria-label="'+craft.name+' en vuelo" width="400" height="388"></canvas>'+
  '<article><small>'+craft.key+' · '+line.toUpperCase()+'</small><h2>'+craft.name+'</h2>'+
  '<div class="flightClass">♥ '+hp+' · '+classes[index]+'</div><p>'+craft.pattern+'</p></article></div>'+
  '<nav aria-label="Naves" class="modelBar">'+craftBar+'</nav>'+
  '<article class="file"><b>'+person.name+' · '+person.role+'</b><p>'+person.bio+'</p>'+
  '<div class="system"><strong>'+person.ability+'</strong> '+person.skill+'</div><div class="progress">'+badge+'</div></article>'+
  '<footer><button class="cancel">VOLVER</button><button class="selectPilot">EQUIPAR '+craft.name.toUpperCase()+'</button></footer>',[])
 panel.style.setProperty('--pilot',ink)
 berth={pilot:index,model,display:panel.querySelector('.flightDeck canvas'),tiles:panel.querySelectorAll('.modelBar canvas')}
 panel.querySelectorAll('.rosterBar button').forEach((button,i)=>button.onclick=()=>pilotSelect(i))
 panel.querySelectorAll('.modelBar button').forEach((button,i)=>button.onclick=()=>pilotSelect(index,i))
 panel.querySelector('.cancel').onclick=homeScreen
 panel.querySelector('.selectPilot').onclick=()=>{
  hull=index;picked[index]=model
  try{localStorage.novaHull=hull;localStorage.novaShips=JSON.stringify(picked)}catch{}
  homeScreen()
 }
 renderHangar()
}
function navigateHangar(e){
 const {pilot,model}=berth
 const step=e.code==='ArrowLeft'||e.code==='ArrowUp'?-1:1
 if(e.code==='ArrowLeft'||e.code==='ArrowRight')pilotSelect(pilot,(model+3+step)%3)
 else if(e.code==='ArrowUp'||e.code==='ArrowDown')pilotSelect((pilot+3+step)%3)
 else if(/^[1-3]$/.test(e.key))pilotSelect(Number(e.key)-1)
 else if(e.code==='Enter'&&e.target.tagName!=='BUTTON')panel.querySelector('.selectPilot').click()
 else return
 e.preventDefault()
}
