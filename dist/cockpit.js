// All damage is fixed to the canopy, in native 114 px cockpit coordinates.
// Deriving it from hull integrity also covers repairs, new sectors and restarts.
function damageTier(hp,max){
 if(hp>=max)return 0
 if(hp*3<=max)return 3
 return hp*5<=max*3?2:1
}
const fractureGroups=[
 [
  [[0,5],[7,10],[9,16],[16,19],[19,26],[25,30],[26,35]],
  [[9,16],[6,22],[7,25],[1,31]],[[16,19],[20,15],[27,13],[31,8]],
  [[7,10],[13,7],[15,0]],[[19,26],[14,30],[14,35]]
 ],
 [
  [[113,37],[108,32],[106,25],[99,22],[97,16],[89,10],[88,6]],
  [[106,25],[109,19],[108,14],[113,9]],[[99,22],[97,28],[91,31],[90,37]],
  [[97,16],[101,13],[103,5],[108,0]],[[108,32],[103,38],[104,44]],
  [[0,81],[5,80],[9,74],[16,72],[20,67]],[[9,74],[7,68],[9,63]]
 ],
 [
  [[113,93],[106,89],[102,81],[96,79],[94,70],[88,65]],
  [[106,89],[105,96],[98,100],[95,107],[91,113]],[[102,81],[106,77],[111,77],[113,72]],
  [[96,79],[90,84],[84,83],[81,86]],[[105,96],[111,101],[113,107]],
  [[0,109],[8,106],[13,100],[21,98],[26,91],[32,89]],[[13,100],[9,94],[11,90]],
  [[21,98],[24,104],[29,107],[32,113]],[[27,13],[34,13],[36,7],[42,0]]
 ]
]
const canopyLayers=[]
function canopyLayer(level){
 if(canopyLayers[level])return canopyLayers[level]
 const plate=document.createElement('canvas')
 plate.width=plate.height=portraitSize
 const pen=plate.getContext('2d')
 // The broken backlights and static occupy only the fixed corner monitors.
 for(let side=0;side<Math.min(level,2);side++){
  pen.save()
  if(side){pen.translate(portraitSize,0);pen.scale(-1,1)}
  pen.fillStyle=level===1?'#070e2470':'#06081adb'
  for(let y=9;y<39;y++){
   const x=Math.max(0,12-Math.floor((y-9)/2))
   pen.fillRect(x,y,Math.max(0,Math.min(23,29-Math.floor((y-9)/3))-x),1)
  }
  for(let y=16;y<39;y+=5){
   const x=Math.max(2,13-Math.floor((y-9)/2))
   pen.fillStyle=y%2?'#963647':'#506885'
   pen.fillRect(x,y,Math.min(21-x,4+(7*y)%11),1)
  }
  if(level>1){
   pen.fillStyle='#080a1fe8'
   pen.fillRect(0,44,12,15)
   pen.fillStyle='#993643'
   pen.fillRect(1,45,8,2)
   pen.fillRect(2,53,5,1)
  }
  pen.restore()
 }
 for(let i=0;i<level;i++)for(const path of fractureGroups[i]){
  for(let k=1;k<path.length;k++){
   const [x,y]=path[k-1],dx=path[k][0]-x,dy=path[k][1]-y
   const steps=Math.max(Math.abs(dx),Math.abs(dy))
   for(let j=0;j<steps;j++){
    const px=x+Math.round(dx*j/steps),py=y+Math.round(dy*j/steps)
    pen.fillStyle='#050823ee'
    pen.fillRect(px,py,2,2)
    pen.fillStyle=k===1||j%4===0?'#f5fcff':'#94b6d7'
    pen.fillRect(px,py,1,1)
   }
  }
 }
 canopyLayers[level]=plate
 return plate
}
function drawCockpitDamage(c,p,m,level){
 if(!level)return
 const loss=1-Math.max(0,p.hp)/p.max
 const t=m.elapsed
 c.save()
 c.translate(6,5)
 c.beginPath();c.rect(0,0,portraitSize,portraitSize);c.clip()
 c.globalAlpha=.53+.47*loss
 c.drawImage(canopyLayer(level),0,0)
 if(level>=2){
  const pulse=.5+.5*Math.sin(4.2*t)
  for(const side of [0,1]){
   c.save()
   if(side){c.translate(portraitSize,0);c.scale(-1,1)}
   c.globalAlpha=(.35+.62*pulse)*loss
   c.fillStyle='#ff441c'
   c.fillRect(0,40,14,9)
   c.fillRect(0,49,10,2)
   c.fillStyle='#fff19b'
   c.fillRect(2,42,9,3)
   c.globalAlpha=.65
   c.fillStyle='#fa703d'
   c.fillRect(3,12+Math.floor((t*.76+side*.54)%1*25),11,1)
   if(level===3){
    // Low-rate red glow, drifting smoke and occasional arcs at the side rails.
    c.fillStyle='#ff311c'
    c.globalAlpha=.12+.13*pulse
    c.fillRect(0,0,17,114)
    c.globalAlpha=.06+.06*pulse
    c.fillRect(17,0,13,114)
    for(let i=0;i<6;i++){
     const phase=(t*.49+i/6+side*.31)%1
     const x=Math.round(6+10*phase+4*Math.sin(i+phase*5))
     const y=Math.round(91-48*phase),w=4+Math.floor(phase*10)
     c.globalAlpha=.65*(1-phase)
     c.fillStyle=i%2?'#41415c':'#21233b'
     c.fillRect(x-w/2|0,y,w,6)
     c.fillRect(x-2,y-2,5,10)
    }
   }
   const age=(t+side*1.15)%(level===3?2.3:3.7)
   if(age<.4)for(let i=0;i<6;i++){
    const x=Math.floor(3+age*(24+i*8)),y=Math.floor(90-age*(48+13*(i%4))+age*age*140)
    c.globalAlpha=1-age*1.8
    c.fillStyle=i%2?'#fffac0':'#ff8336'
    c.fillRect(x,y,2,3)
   }
   c.restore()
  }
 }
 c.restore()
}
