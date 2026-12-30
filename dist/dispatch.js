// Red objectives pay immediately, even when hull and shield are full.
function breachReward(){
 if(player.hp<player.max){
  player.hp++
  return '+1 vida'
 }
 if(!player.shield){
  player.shield=1
  return 'Escudo'
 }
 player.modules[3]++
 configure()
 return 'Imán NV '+player.modules[3]
}
const orders=[
 {id:'beacon',label:'Balizas',color:'#64fff1',goal:3,action:'Recoge 3 de las 4 balizas de radio.'},
 {id:'target',label:'Caza',color:'#ffcf62',goal:3,action:'Derriba 3 naves marcadas en amarillo.'},
 {id:'link',label:'Enlace',color:'#6cfff0',goal:4,action:'Acumula 4 s dentro del anillo turquesa.'},
 {id:'dodge',label:'Evasión',color:'#a5c8ff',goal:3,action:'Deja pasar 3 balas muy cerca de tu nave.'},
 {id:'streak',label:'Racha',color:'#ffa65c',goal:8,action:'Derriba 8 enemigos sin perder vida.'}
]
// Deal once per lap. Two distinct offers remain even for sector four.
// Previewing or pausing never consumes an offer. An unchosen order can
// appear later, but a pilot cannot be assigned the same one twice.
let assignment,dispatchDeck=[]
function dealOrders(){
 const pool=orders.slice()
 const start=lap===1&&!best?0:Math.floor(random()*3)
 const first=pool.splice(start,1)[0]
 return [first,...randomSelection(pool,pool.length)]
}
function newAssignment(){
 if(stage===5)return null
 if(stage===1)dispatchDeck=dealOrders()
 const [order]=dispatchDeck.splice(risk?1:0,1)
 // Give the remaining two unseen jobs priority in the next offer.
 if(stage>1)dispatchDeck.push(dispatchDeck.shift())
 return {...order,icon:order.id,progress:0,complete:false,issued:0,markers:[],reward:risk?'Reparación o equipo':'+1.000 pts'}
}
function objectiveText(task){
 return task.label+' '+Math.floor(task.progress)+'/'+task.goal+(task.id==='link'?'s':'')
}
function objectiveGain(id,amount=1){
 const task=assignment
 if(!task||task.complete||task.id!==id)return
 task.progress=Math.min(task.goal,task.progress+amount)
 if(task.goal-task.progress>1e-8)return
 task.progress=task.goal
 task.complete=true
 if(risk)task.reward=breachReward()
 else score+=1000
 task.markers.length=0
 notice=task.reward.toUpperCase();noticeTime=1.6;noticeInk='#83ffae'
 effect(task.reward==='+1 vida'?'capsules/repair':'capsules/shield',.18,.18)
}
function tagContact(enemy){
 const task=assignment
 if(task?.id!=='target'||task.complete||enemy.swarm||enemy.type===3||task.issued>=5)return
 if(time<1+task.issued*(duration-7)/5)return
 enemy.tagged=true
 task.issued++
}
function onKill(enemy){
 if(enemy.tagged)objectiveGain('target')
 objectiveGain('streak')
}
function onHullLoss(){
 if(assignment?.id==='streak'&&!assignment.complete)assignment.progress=0
}
function updateAssignment(dt){
 const task=assignment
 if(!task||task.complete)return
 if(task.id==='beacon'){
  if(task.issued<4&&time>=2+task.issued*(duration-9)/3){
   const lane=(task.issued+lap-1)%4
   task.markers.push({x:[142,335,215,377][lane],y:148})
   task.issued++
  }
  for(const beacon of task.markers){
   beacon.y+=106*dt
   if(distance(beacon,player)<=44){
    beacon.found=true
    burst(beacon,task.color)
    objectiveGain('beacon')
    if(!task.complete)effect('capsules/bolt',.16,.1)
   }
  }
  task.markers=task.markers.filter(b=>!b.found&&b.y<828)
 }else if(task.id==='link'&&time>=1.8&&time<duration){
  task.x=240+132*Math.sin((time-1.8)*.43)
  task.y=585+62*Math.cos((time-1.8)*.55)
  task.inRange=distance(task,player)<=70
  if(task.inRange)objectiveGain('link',dt)
 }
}
function brackets(x,y,r,color){
 for(const dx of [-1,1])for(const dy of [-1,1]){
  const a=Math.round(x+dx*r),b=Math.round(y+dy*r)
  rect(a,b,-dx*10,-dy*3,color)
  rect(a,b,-dx*3,-dy*10,color)
 }
}
function drawAssignment(){
 const task=assignment
 if(!task||task.complete)return
 if(task.id==='beacon'){
  for(const b of task.markers){
   const x=Math.round(b.x),y=Math.round(b.y)
   rect(x-16,y-16,32,32,'#05243bf2')
   brackets(x,y,20+Math.round(2*Math.sin(time*5)),task.color)
   stamp(ctx,task,x,y,26,false)
  }
 }else if(task.id==='link'&&task.x!==undefined&&time<duration){
  const x=Math.round(task.x),y=Math.round(task.y)
  // Keep the centre transparent so hazards remain visible under the ring.
  for(let i=0;i<64;i++){
   const a=i*pi/32-pi/2
   const filled=i<task.progress*16
   const size=filled?6:3
   const left=Math.round(x+70*Math.cos(a)-size/2),top=Math.round(y+70*Math.sin(a)-size/2)
   rect(left-1,top-1,size+2,size+2,'#041526bf')
   rect(left,top,size,size,filled?'#ffef96':task.inRange?'#c5fff5':task.color)
  }
  if(!task.inRange)stamp(ctx,task,x,y,26,false)
 }
}
function drawContact(enemy){
 if(!enemy.tagged||assignment?.complete)return
 const r=enemy.r+7
 brackets(enemy.x,enemy.y,r,assignment.color)
}
function routeButton(red){
 const order=dispatchDeck[red?1:0]
 const color=red?'#ff8e6e':'#6dffea'
 const destination=nextZone(red)
 const place=zones[destination]
 const heading=red?'Brecha roja':'Ruta segura'
 const detail=red?'Más enemigos · Mejora extra o reparación':'Oleadas normales · Menos enemigos'
 const mission=iconHTML(order.id,order.color,false)
 const photo='<i class="routePhoto" style="background-position:'+destination*50+'% center"><img src="pixels/'+series[destination]+(destination+4)+'.png" alt=""></i>'
 return '<div class="flightOption" style="--route:'+color+'"><div class="routeTitle">'+photo+
 '<div><small>'+heading+'</small><b>'+place.name+'</b></div><kbd>'+(red?2:1)+'</kbd></div>'+
 '<p><span>'+place.fleet+' · '+place.event+'</span>'+detail+'</p>'+
 '<div class="sideJob">'+mission+'<div><b style="color:'+order.color+'">'+order.label+
 '<span>'+(red?'Vida o equipo':'+1.000 pts')+'</span></b>'+order.action+'</div></div></div>'
}
function assignmentCard(task,review=false){
 const done=review&&task.complete
 const icon=done?'check':task.id
 const accent=done?'#87ffb6':task.color
 const bonus=review&&!done?'Sin bonificación':task.reward
 const title=task.progress!==undefined?objectiveText(task):task.label
 return '<div class="dispatch" style="--signal:'+accent+'">'+iconHTML(icon,accent,false)+
 '<div><b>'+title+'<span>'+bonus+'</span></b>'+
 (review?'':task.action)+'</div></div>'
}
