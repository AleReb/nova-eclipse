// The chosen path determines scenery, the enemy mix and the sector hazard.
// The rescue target is fixed when the run starts, even after a crew change.
const zones=[
 {name:'Órbita azul',event:'Tormenta iónica',mix:[0,0,0,1,2],fleet:'Cazas',tip:'Sal de la franja azul o perderás cadencia.',ink:'#76e5ff'},
 {name:'Astillero',event:'Nave capital',mix:[1,1,0,1,2],fleet:'Fragatas',tip:'Ataca el núcleo entre las dos torretas.',ink:'#ffab72'},
 {name:'Cinturón',event:'Asteroides',mix:[2,0,2,1,0],fleet:'Cañoneras',tip:'Destruye las rocas o esquiva su caída.',ink:'#ffda82'}
]
const bossGuide=[
 {name:'Centinela',ink:'#62faff',tip:'Rompe el escudo o espera que se apague.'},
 {name:'Mantis',ink:'#ff808f',tip:'Sal de la trayectoria de la embestida.'},
 {name:'Fundición',ink:'#ffb462',tip:'Derriba los drones antes del abordaje.'}
]
let campaign={lead:0,lost:[],zone:0},survival=null,training=null
let hazard,alertLine,arcs=[]
function nextZone(red){
 return (campaign.zone+(red?2:1))%zones.length
}
function flyRoute(red){
 campaign.zone=nextZone(red)
 risk=red
 sector()
}
function inform(text,ink,seconds=1.45){
 alertLine={text,ink,remaining:seconds}
}
function resetHazard(){
 hazard={zone:campaign.zone,timer:training?3.1:7,remaining:0,round:0,rockTimer:0,ionLock:0,strip:null}
 alertLine=null
 arcs=[]
}
function advanceHazard(dt){
 const h=hazard
 if(alertLine)alertLine.remaining-=dt
 for(const arc of arcs)arc.life-=dt
 arcs=arcs.filter(a=>a.life>0)
 h.ionLock=Math.max(0,h.ionLock-dt)
 if(stage===5||survival?.duo||training?.id===6)return
 h.timer-=dt
 const zone=zones[h.zone]
 if(h.timer<=0&&!h.round){
  h.round=1;h.remaining=11;h.rockTimer=1.5
  inform(zone.tip,zone.ink,2.35)
 }
 if(h.remaining<=0)return
 h.remaining-=dt;h.rockTimer-=dt
 if(h.zone===0){
  if(h.rockTimer<=0&&h.round<=3){
   h.strip={x:Math.max(65,Math.min(415,Math.round(player.x))),age:0}
   h.rockTimer=3.6;h.round++
  }
  if(h.strip){
   const s=h.strip
   s.age+=dt
   if(s.age>=1.4&&!s.fired){
    s.fired=true
    if(Math.abs(player.x-s.x)<59&&player.safe<=0){
     h.ionLock=1.65;player.alarm=.5
     inform('Interferencia · Cadencia reducida',zone.ink,1.65)
    }
   }
   if(s.age>=1.68)h.strip=null
  }
 }else if(h.zone===1&&h.round===1&&h.rockTimer<=0){
  h.round++
  const side=player.x<240?-1:1
  enemies.push({capital:true,side,type:2,x:240+side*300,y:206,r:43,age:0,cool:2.4,hp:28*pressure.armor,maxHp:28*pressure.armor})
 }else if(h.zone===2&&h.rockTimer<=0){
  h.rockTimer=risk?.92:1.25
  const radius=[18,23,16][h.round%3]
  const lane=(h.round*3+lap)%7
  enemies.push({rock:true,x:55+lane*61,y:100,r:radius,type:0,age:0,cool:Infinity,
   vx:lane<3?30:-30,vy:126+(h.round%3)*23,hp:(radius>20?7:4)*pressure.armor})
  h.round++
 }
}
function updateSpecialEnemy(e,dt){
 if(e.rock){
  e.x+=e.vx*dt;e.y+=e.vy*dt
 }else if(e.capital){
  e.x-=e.side*dt*45
  e.y=210+Math.sin(e.age*1.5)*19
  if(e.cool<=0&&e.x>62&&e.x<418){
   for(const side of [-1,1]){
    const x=e.x+side*54,y=e.y+12
    const aim=Math.atan2(player.y-y,player.x-x)
    if(Math.hypot(player.x-x,player.y-y)>72){
     for(const d of [-.24,0,.24])enemyShot(x,y,aim+d,151,bulletCap(false))
    }
   }
   e.cool=2.35
  }
  if(Math.abs(e.x-240)>350)e.y=900
 }
}
function summonGuardian(id,slot=0){
 const paired=slot!==0
 const maxHp=paired?Math.round(bossHealth()*.48):bossHealth()
 const base=240+slot*109
 const e={type:3,identity:id,slot,base,x:base,y:75,age:0,r:paired?39:51,
  hp:maxHp,maxHp,cool:2.1+(slot===1?.75:0),special:2.8+(slot===1?1.3:0),
  shield:0,shieldTime:0,forge:0,charge:null,round:0}
 enemies.push(e)
 return e
}
function moveGuardian(e,dt){
 const paired=e.slot!==0
 const high=paired&&e.slot>0?262:221
 const rest=e.base+Math.sin(e.age*[.89,1.25,.72][e.identity])*(paired?51:143)
 if(e.charge){
  const c=e.charge
  c.t+=dt
  const out=smooth(1.18,1.93,c.t),back=smooth(2.12,3.67,c.t)
  e.x=c.startX+(c.x-c.startX)*out+(rest-c.x)*back
  e.y=c.startY+(c.y-c.startY)*out+(high-c.y)*back
  if(c.t>=3.67){e.charge=null;e.cool=.62;e.special=3.3}
  return
 }
 e.x=rest
 e.y=Math.min(high,75+e.age*100)
 e.special-=dt
 if(e.special<=0){
  if(e.identity===0){
   e.shield=Math.ceil(e.maxHp*.065);e.shieldTime=2.65;e.special=7.5
   inform('Centinela · Escudo activo',bossGuide[0].ink)
  }
  if(e.identity===1){
   e.charge={startX:e.x,startY:e.y,x:Math.max(48,Math.min(432,player.x)),y:Math.min(734,Math.max(503,player.y+55)),t:0}
   inform('Mantis · Embestida',bossGuide[1].ink,1.1)
  }
  if(e.identity===2){
   e.forge=1.15;e.special=5.85
   inform('Fundición · Drones en camino',bossGuide[2].ink)
  }
 }
 if(e.shieldTime>0){
  e.shieldTime-=dt
  if(e.shieldTime<=0)e.shield=0
 }
 if(e.forge>0){
  e.forge-=dt
  if(e.forge<=0){
   for(const side of [-1,1]){
    const x=e.x+side*(paired?43:62),y=e.y+15
    if(enemies.length<22&&Math.hypot(x-player.x,y-player.y)>75){
     enemies.push({swarm:true,forged:true,line:2,type:0,x,y,age:0,r:12,hp:pressure.armor,cool:Infinity})
    }
   }
  }
 }
}
function bulletCap(boss){
 return (boss?54:30)+Math.min(50,(lap-1)*12)
}
function enemyShot(x,y,a,v,limit){
 if(threats.length<limit)threats.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v})
}
function guardianBarrage(e,p){
 if(e.charge||e.forge>0)return
 const aim=Math.atan2(p.y-e.y,p.x-e.x),limit=bulletCap(true)
 const paired=e.slot!==0,critical=e.hp<e.maxHp*.5
 const n=Math.round(([9,7,11][e.identity]+Math.min(lap-1,4)*3)*(paired?.55:1))
 for(let i=0;i<n;i++){
  const lane=i-(n-1)*.5
  let angle=aim+lane*.145
  if(e.identity===1)angle=aim+lane*.21+Math.sin(e.round*2)*.23
  if(e.identity===2)angle=e.round*.39+i*2*pi/n
  enemyShot(e.x,e.y,angle,e.identity===1?193:165,limit)
 }
 if(e.identity!==1)enemyShot(e.x,e.y,aim,232,limit)
 e.round++
 e.cool=(critical?.84:1.12)*(paired?1.28:1)/pressure.fireRate
}
function createContact(){
 const mix=zones[campaign.zone].mix
 const type=Math.min(mix[Math.floor(random()*mix.length)],Math.min(2,stage+lap-1))
 const base=65+random()*350
 const e={type,x:base,base,y:-35,age:0,hp:[2,3,6][type]*pressure.armor,
  cool:(lap===1?1+random():.68+random()*.65)/pressure.fireRate,r:type===2?25:17}
 enemies.push(e)
 tagContact(e)
}
function directEnemies(){
 if(spawn>0)return
 if(stage===5){
  summonGuardian(hostileLine())
  spawn=Infinity
 }else if(survival){
  if(enemies.length<18)createContact()
  spawn=survival.duo?3.8:Math.max(.49,.86/pressure.density)
 }else if(time<duration){
  createContact()
  spawn=Math.max(.44,(risk?.85:1)*(1.16-stage*.12)*(.85+random()*.3)/pressure.density)
 }
}
function moveContact(e,dt,p){
 e.age+=dt;e.cool-=dt
 if(e.type===3)moveGuardian(e,dt)
 else if(e.rock||e.capital)updateSpecialEnemy(e,dt)
 else if(e.swarm){
  const a=Math.atan2(p.y-e.y,p.x-e.x),v=pressure.pursuit*dt
  e.x+=Math.cos(a)*v;e.y+=Math.sin(a)*v
  if(e.age>10)e.hp=0
 }else{
  e.x=e.base+Math.sin(e.age*2)*49
  e.y+=dt*[154,99,75][e.type]
 }
 if(!e.capital&&e.cool<=0&&e.y>139&&e.y<730&&distance(e,p)>68){
  if(e.type===3)guardianBarrage(e,p)
  else barrage(e,p)
 }
}
function damageContact(e,amount){
 if(e.shield>0){
  const hit=Math.min(amount,e.shield)
  amount-=hit;e.shield-=hit
  if(e.shield===0){
   burst(e,'#6affff')
   if(!alertLine?.remaining||alertLine.remaining<=0||alertLine.text.startsWith('Centinela'))inform('Centinela · Escudo roto','#88fff3',.95)
  }
 }
 e.hp-=amount
 if(e.hp>0)return
 if(!e.rock){kills++;onKill(e)}
 if(!e.rock&&e.type!==3&&kills%30===0&&drops.length<1&&nextDrop>6)supply(e.x,e.y)
 const value=e.rock?30:e.capital?850:100*(1+e.type)
 score+=Math.round(pressure.points*(e.type===3?3000:(risk?2:1)*value))
 effect('boom',e.type===3?.6:.22,.13)
 burst(e,e.rock?'#f6b87c':'#ff906e')
}
function resolveShots(e,p){
 for(const s of shots){
  if(s.y<=123||s.hit.has(e)||distance(e,s)>=e.r+4)continue
  s.hit.add(e)
  if(s.hit.size>=((s.heavy||s.lance)?4:(s.escort||s.radial||p.level<3)?1:2))s.y=-100
  damageContact(e,shotDamage(s,p))
  if(s.wing&&p.evolutions.arc&&p.arcDelay<=0)chainArc(e,p)
  if(e.hp<=0)break
 }
}
