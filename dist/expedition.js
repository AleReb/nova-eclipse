// Only pilot-specific stats and consumables are rebuilt on a relay.
// The flight director, enemies, objectives, route, score and timer stay live.
function equipPilot(index,levels){
 hull=index
 const trained=ranks[index]>0
 const hp=[trained?6:5,3,8][index]
 player={x:240,y:660,safe:1,rebufo:0,reset:0,hurt:0,alarm:0,shield:0,rapid:0,nova:0,pulse:0,
  hp,max:hp,salvo:0,basePower:index===2?(trained?4:3):1,baseRate:[1,trained?1.95:1.7,.67][index],
  baseLevel:ranks[index]===2?2:1,modules:levels.slice(),arcDelay:0,guardDelay:0}
 configure()
}
function resetCampaign(){
 lap=1;kills=0;dropIndex=0;stage=1;score=0;risk=false;unlocked=[];particles=[]
 training=null;survival=null;keys={};drag=null;wreck=null
 campaign={lead:hull,lost:[],zone:0}
 equipPilot(hull,modules.map(()=>0))
}
function availableCrew(){
 return [0,1,2].filter(i=>!campaign.lost.includes(i))
}
function rollCall(){
 if(training)return '<p>Práctica individual · Sin relevos</p>'
 const line=pilots.map((name,i)=>{
  const down=campaign.lost.includes(i)
  return '<span class="'+(down?'down':i===hull?'onDuty':'standby')+'">'+portrait(i)+
   '<span>'+name+'<small>'+(down?'BAJA':i===hull?'EN VUELO':'RESERVA')+'</small></span></span>'
 }).join('')
 return '<div class="callSigns">'+line+'</div>'
}
function flightName(){
 if(training)return 'Simulador'
 return survival?'Oleada '+survival.index:'Vuelta '+lap+' · Sector '+stage
}
function flightLost(){
 if(training){trainingResult(false);return}
 campaign.lost.push(hull)
 const next=availableCrew()
 if(!next.length){
  if(survival){survivalResult();return}
  const result={lap,stage,score,kills,best,rescued:Math.min(3,lap-1),unlocked}
  hull=campaign.lead
  pilotSelect(hull,picked[hull],result)
  return
 }
 const total=player.modules.reduce((s,v)=>s+v,0)
 const transfer=total?' Conservas '+total+(total===1?' mejora.':' mejoras.'):' Conservas el puntaje.'
 const choices=next.map((i,k)=>{
  const craft=shipCatalog[i][picked[i]]
  const hp=[ranks[0]?6:5,3,8][i]
  const card='<div class="reserve" style="--ink:'+colors[i]+'">'+portrait(i)+
   '<div><b>'+pilots[i]+' · '+craft.name+'</b><span>'+crew[i].ability+' · Vida '+hp+'</span></div>'+
   '<img alt="" src="pixels/'+craft.key+'.png"><kbd>'+(k+1)+'</kbd></div>'
  return [card,()=>relay(i)]
 })
 menu('relay','<small>'+flightName().toUpperCase()+' · '+score+' PTS</small><h2>Elige el relevo</h2>'+
 '<p>'+pilots[hull]+' perdió su nave. El combate continúa donde lo dejaste.'+transfer+'</p>'+
 rollCall()+inventory(),choices)
}
function relay(index){
 if(mode!=='relay'||!availableCrew().includes(index))return
 equipPilot(index,player.modules)
 if(hull===0)player.shield=1
 player.safe=2.5
 motion=createRig(hull);fire=0;noticeTime=0;particles=[];arcs=[]
 keys={};drag=null
 threats=threats.filter(b=>distance(b,player)>120)
 deployEscorts()
 inform(pilots[index].toUpperCase()+' · Protección de entrada',colors[index],2.45)
 play()
}
function saveRecord(){
 if(training)return
 best=Math.max(best,score)
 try{localStorage.novaBest=best}catch{}
}
function startSurvival(trial=false){
 lap=4;stage=1;risk=false;assignment=null;campaign.zone=0
 survival={index:1,duo:false,beaten:0,maxHp:0,elapsed:0}
 pressure=difficulty(lap)
 time=spawn=fire=0;duration=trial?4:25;wave=5;nextDrop=6
 shieldDropped=false;repairDue=false;sweepSize=0
 enemies=[];shots=[];threats=[];drops=[];particles=[];noticeTime=0
 player.x=240;player.y=660;player.safe=1.8
 motion=createRig(hull)
 resetHazard();deployEscorts();play()
}
function survivalClock(dt){
 survival.elapsed+=dt
 if(survival.duo||time<duration)return
 survival.duo=true
 const first=(survival.index-1)%3
 const a=summonGuardian(first,-1),b=summonGuardian((first+1)%3,1)
 survival.maxHp=a.maxHp+b.maxHp
 spawn=3.8;wave=7
 inform(guardians[first]+' + '+guardians[(first+1)%3],'#ffad87',2.3)
}
function endEncounter(){
 if(player.hp<=0){finish(false);return}
 const bosses=enemies.some(e=>e.type===3)
 if(survival){
  if(!survival.duo||bosses)return
  if(training){trainingResult(true);return}
  survival.beaten++
  saveRecord()
  survival.index++;survival.duo=false;lap++
  // No intermission or full heal. The lightest installed rank gets one point.
  const low=Math.min(...player.modules)
  const pool=player.modules.flatMap((n,i)=>n===low?[i]:[])
  const id=pool[Math.floor(random()*pool.length)]
  player.modules[id]++
  configure()
  if(player.escortLevel>=2&&escorts.length<3)deployEscorts()
  campaign.zone=(campaign.zone+1)%3
  pressure=difficulty(Math.min(11,lap))
  time=0;duration=Math.max(18,26-survival.index);wave=4;spawn=.8
  shieldDropped=false;player.safe=Math.max(player.safe,1.4)
  resetHazard()
  inform('Oleada '+survival.index+' · '+modules[id].name+' NV '+player.modules[id],'#97ffad',2.7)
  return
 }
 if(stage===5){
  if(!bosses){if(training)trainingResult(true);else clearLap()}
 }else if(time>=duration&&!enemies.length){
  if(training)trainingResult(true)
  else choose()
 }
}
function survivalResult(){
 saveRecord()
 const seconds=Math.floor(survival.elapsed)
 let record=survival.beaten
 try{
  record=Math.max(record,Number(localStorage.novaPairs)||0)
  localStorage.novaPairs=record
 }catch{}
 hull=campaign.lead
 menu('end','<small>CONVOY A SALVO · SUPERVIVENCIA</small><h2>Fin de patrulla</h2>'+
 '<p>'+Math.floor(seconds/60)+' min '+seconds%60+' s · '+survival.beaten+' dúos vencidos<br>Mejor marca · '+record+' dúos</p>'+
 '<p>'+kills+' bajas · '+score+' puntos<br>Récord · '+best+'</p>',[['NUEVA PARTIDA',start],['MENÚ PRINCIPAL',homeScreen]])
}
// A sandbox uses the actual game loop and never writes medals, scores or ranks.
function showTraining(){
 training=null;survival=null
 const cases=[...bossGuide,...zones]
 const tiles=cases.map((item,i)=>{
  const img=i<3?'<img alt="" src="pixels/'+series[i]+'9.png">':'<i style="background-position:'+(i-3)*50+'% center"></i>'
  return '<button class="scenario" data-case="'+i+'" style="--ink:'+item.ink+'">'+img+'<b>'+item.name+'</b><span>'+(i<3?['Escudo','Embestida','Drones'][i]:item.event)+'</span></button>'
 }).join('')
 menu('training','<small>PRÁCTICA · '+pilots[hull].toUpperCase()+' / '+currentCraft().name.toUpperCase()+'</small>'+
 '<h2>Simulador</h2><p>Prueba las cuatro evoluciones con una nave. El récord y los rescates quedan intactos.</p>'+
 '<div class="simGrid">'+tiles+'</div>'+
 '<button class="duoTest" data-case="6">'+iconHTML('boss','#ff946e',false)+'DUELO DOBLE · SUPERVIVENCIA</button>',[['VOLVER',()=>{clearPlanLink();homeScreen()}]])
 panel.querySelectorAll('[data-case]').forEach(b=>b.onclick=()=>trialFlight(Number(b.dataset.case)))
}
function trialFlight(id){
 resetCampaign()
 training={id}
 player.modules.fill(1);configure()
 if(id===6){if(hull===0)player.shield=1;startSurvival(true);return}
 stage=id<3?5:1
 campaign.zone=id%3
 sector()
 if(id>=3){assignment=null;duration=17}
}
function trainingResult(won){
 const id=training.id
 const title=id===6?'Dúo':id<3?guardians[id]:zones[id-3].event
 menu('end','<small>SIMULADOR · '+title.toUpperCase()+'</small><h2>'+(won?'Prueba superada':'Nave destruida')+'</h2>'+
 '<p>'+kills+' bajas · '+score+' puntos de práctica</p>',[['REINTENTAR',()=>trialFlight(id)],['SIMULADOR',showTraining]])
}
