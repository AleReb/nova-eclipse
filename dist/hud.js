// Five columns by seven rows. A strip per colour avoids hundreds of
// per-pixel draw calls per frame and keeps the cockpit font device independent.
const consoleLetters={
 '0':[14,17,17,17,17,17,14],'1':[4,12,4,4,4,4,14],'2':[14,17,1,6,8,16,31],
 '3':[30,1,1,14,1,1,30],'4':[2,6,10,18,31,2,2],'5':[31,16,16,30,1,1,30],
 '6':[14,16,16,30,17,17,14],'7':[31,1,2,4,8,8,8],'8':[14,17,17,14,17,17,14],
 '9':[14,17,17,15,1,1,14],A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],
 C:[15,16,16,16,16,16,15],D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],
 F:[31,16,16,30,16,16,16],G:[15,16,16,23,17,17,15],H:[17,17,17,31,17,17,17],
 I:[14,4,4,4,4,4,14],J:[7,2,2,2,2,18,12],K:[17,18,20,24,20,18,17],
 L:[16,16,16,16,16,16,31],M:[17,27,21,21,17,17,17],N:[17,25,21,21,19,17,17],
 O:[14,17,17,17,17,17,14],P:[30,17,17,30,16,16,16],Q:[14,17,17,17,21,18,13],
 R:[30,17,17,30,20,18,17],S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],
 U:[17,17,17,17,17,17,14],V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,21,10],
 X:[17,17,10,4,10,17,17],Y:[17,17,10,4,4,4,4],Z:[31,1,2,4,8,16,31],
 '/':[1,1,2,4,8,16,16],'+':[0,4,4,31,4,4,0],'%':[25,25,2,4,8,19,19],
 '.':[0,0,0,0,0,6,6],':':[0,6,6,0,6,6,0],'-':[0,0,0,31,0,0,0]
}
const strips=new Map()
function consoleText(value,x,y,color,scale=2,max=480,right=false){
 if(!strips.has(color)){
  const strip=document.createElement('canvas')
  strip.width=6*96;strip.height=7
  const g=strip.getContext('2d')
  g.fillStyle=color
  for(const [letter,rows] of Object.entries(consoleLetters)){
   rows.forEach((row,j)=>{
    for(let k=0;k<5;k++)if(row&(16>>k))g.fillRect(letter.charCodeAt(0)*6+k,j,1,1)
   })
  }
  strips.set(color,strip)
 }
 const strip=strips.get(color)
 const text=String(value).toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 const units=text.length*6-1
 const sx=Math.min(scale,max/units)
 // Keep double-width stems intact at mobile scale, even with tight tracking.
 const glyphWidth=Math.min(scale*5,Math.max(1,Math.ceil(sx*5)))
 const left=right?x-Math.round(units*sx):x
 for(let i=0;i<text.length;i++){
  const letter=text.charCodeAt(i)
  if(letter>32&&letter<96)ctx.drawImage(strip,letter*6,0,5,7,left+Math.round(i*sx*6),y,glyphWidth,scale*7)
 }
}
function meter(x,y,width,height,parts,fraction,ink){
 const step=width/parts,filled=Math.round(width*Math.min(1,Math.max(0,fraction)))
 for(let i=0;i<parts;i++){
  const left=Math.round(step*i),span=Math.round(step*(i+1))-left-2
  rect(x+left,y,span,height,'#2b3e60')
  const fill=Math.min(span,filled-left)
  if(fill<1)continue
  rect(x+left,y,fill,height,ink)
  if(height>=6){
   rect(x+left,y,fill,2,'#ffffff91')
   rect(x+left,y+height-3,fill,3,'#090b395a')
  }
 }
}
function progressReadout(){
 if(survival){
  if(!survival.duo){
   const left=Math.ceil(Math.max(0,duration-time))
   return {fraction:time/duration,ink:'#77f9c4',title:'Resiste',value:'0:'+String(left).padStart(2,'0')}
  }
  const hp=enemies.reduce((sum,e)=>e.type===3?sum+e.hp:sum,0)
  const fraction=Math.max(0,hp/survival.maxHp)
  return {fraction,ink:'#ff728b',title:'Dúo',value:Math.ceil(fraction*100)+'%'}
 }
 if(stage===5){
  const boss=enemies.find(e=>e.type===3)
  const fraction=boss?Math.max(0,boss.hp/bossHealth()):0
  return {fraction,ink:'#ff5877',title:guardianName(),value:Math.ceil(fraction*100)+'%',boss:true}
 }
 if(time>=duration){
  const count=enemies.length
  return {fraction:count/Math.max(1,count,sweepSize),ink:'#ffcb65',title:count===1?'Enemigo':'Enemigos',value:String(count),cleanup:true}
 }
 return {fraction:time/duration,ink:risk?'#ff865d':'#46ebde',title:training?zones[campaign.zone].name:'Sector '+stage+'/5',value:'0:'+String(Math.ceil(duration-time)).padStart(2,'0')}
}
let lastStatus=''
function drawProgress(){
 const info=progressReadout()
 consoleText(survival?'Ola '+survival.index:training?'Prueba':(lap<10?'Vuelta ':'V. ')+lap,133,84,'#c1cfe8',2,95)
 consoleText(info.title,235,84,info.ink,2,118)
 consoleText(info.value,405,84,'#fffbda',2,47,true)
 rect(132,103,275,17,'#405275')
 rect(133,104,273,15,'#050b21')
 meter(135,106,271,11,info.cleanup?Math.max(1,sweepSize):27,info.fraction,info.ink)
 if(mode==='play'){
  const task=assignment?' · '+objectiveText(assignment):''
  const phase=training?'Simulador':survival?flightName():'Vuelta '+lap
  const status=pilots[hull]+' · Vida '+player.hp+'/'+player.max+' · '+phase+' · '+info.title+' '+info.value+task+' · '+score+' puntos'
  if(status!==lastStatus){canvas.setAttribute('aria-label',status);lastStatus=status}
 }
}
function drawBoosts(p){
 const states=[p.rapid,p.nova,p.shield]
 for(let i=0;i<3;i++){
  const x=314+38*i,value=states[i],item=supplies[i]
  const active=value>0
  stamp(ctx,active?item:{...item,color:'#586989'},x,55,32)
  if(active){
   const duration=i===0&&p.rebufo===p.rapid?2:item.duration
   meter(x-15,72,32,4,4,i===2?1:value/duration,item.color)
  }
 }
}
function drawObjective(){
 const task=assignment,done=task?.complete
 const field=!task&&!survival&&stage!==5
 const icon=field?['bolt','wing','core'][campaign.zone]:!task?'boss':done?'check':task.icon
 const color=field?zones[campaign.zone].ink:!task?'#ff788e':done?'#82ffac':task.color
 const enemy=enemies.find(e=>e.type===3)
 const status=enemy?.shield>0?'Escudo':enemy?.charge?'Embestida':enemy?.forge>0?'Fábrica':'Guardián'
 const message=field?['Tormenta','Capital','Asteroides'][campaign.zone]:survival?'Dúos '+survival.beaten:!task?status:done?task.label+' OK':objectiveText(task)
 const flash=noticeTime>0&&notice!=='RUPTURA'
 const pickup=flash&&supplies.find(item=>item.name.toUpperCase()===notice)
 const badge=flash?(pickup||{icon:notice==='REBUFO'?'engine':'check',color:noticeInk}):{icon,color}
 stamp(ctx,badge,145,56,26,false)
 consoleText(flash?notice:message,165,49,flash?noticeInk:color,2,130)
}
function dashboard(p,tint){
 const hp=Math.max(0,p.hp),lifeColor=hp*3<=p.max?'#ff654b':'#ff7191'
 rect(125,0,355,123,'#0e1730')
 rect(125,0,355,2,'#334667')
 rect(126,36,286,43,'#080f25')
 rect(126,35,286,1,'#2c4262')
 rect(126,79,286,1,'#2c4262')
 rect(0,123,480,2,'#416080')
 for(let x of [4,122])for(let y of [3,121]){
  rect(x,y,x===4?10:-10,y===3?3:-3,'#fffce1')
  rect(x,y,x===4?3:-3,y===3?10:-10,'#fffce1')
 }
 consoleText(pilots[hull],133,8,tint,3)
 stamp(ctx,{icon:'heart',color:lifeColor},222,17,22,false)
 consoleText(hp+'/'+p.max,240,10,'#ffe3ea')
 meter(212,29,64,4,p.max,hp/p.max,lifeColor)
 stamp(ctx,{icon:'score',color:'#ffc549'},298,18,21,false)
 consoleText(String(score).padStart(7,'0'),405,11,'#fff1b2',2,92,true)
 drawObjective()
 drawBoosts(p)
 drawProgress()
}
function drawSystems(){
 // These labels sit behind the ship. Dim them near the flight path.
 const left=(noticeTime>0&&notice==='RUPTURA'?'RUPTURA 5/5':skillStatus())+'  NV '+player.level
 const right=escorts.length+'  NV '+player.escortLevel
 const limit=Math.min(264,left.length*12+44)
 ctx.save()
 ctx.globalAlpha=player.y>712?.25:1
 rect(4,769,limit,28,'#070f24ed')
 rect(4,769,3,28,colors[hull])
 stamp(ctx,{icon:['shield','engine','cannon'][hull],color:colors[hull]},23,783,20,false)
 consoleText(left,40,776,colors[hull],2,limit-42)
 rect(327,769,149,28,'#070f24ed')
 rect(473,769,3,28,'#8af7af')
 stamp(ctx,modules[6],347,783,24,false)
 consoleText(right,367,776,'#bfffd5',2,100)
 ctx.restore()
}
function sectorTrack(cleared=false){
 const steps=Array.from({length:5},(_,i)=>{
  const done=i+1<stage||(i+1===stage&&cleared)
  const active=i+1===stage&&!done
  const glyph=done?iconHTML('check','#6df9d9',false):i===4?iconHTML('boss','#ff7892',false):i+1
  return '<span class="'+(done?'clearedStep':active?'activeStep':'futureStep')+'">'+glyph+'</span>'
 }).join('')
 return '<div class="routeLine"><small>VUELTA '+lap+(lap<=3?' · A SALVO '+(lap-1)+'/3':' · PATRULLA')+'</small><div class="track" role="img" aria-label="Sector '+stage+' de 5'+(cleared?' superado':'')+'">'+steps+'</div></div>'
}
