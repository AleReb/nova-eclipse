// A short, uninterruptible ship breakup. Combat stops on the lethal hit.
// All debris coordinates use the actual equipped hull and its final position.
let wreck=null
function beginWreck(){
 const craft=currentCraft(),art=texture(craft.key)
 const pieces=[],sparks=[]
 if(art){
  const scale=craft.span*.85/art.width
  for(let row=0;row<3;row++)for(let side=0;side<2;side++){
   const sx=side*art.width/2,sy=Math.floor(row*art.height/3)
   const width=art.width/2,height=Math.floor((row+1)*art.height/3)-sy
   const sign=side?1:-1
   pieces.push({sx,sy,width,height,scale,x:sign*width*.5*scale,y:(sy+height*.5-art.height/2)*scale,
    vx:sign*(96+random()*125),vy:(row-1)*(100+random()*110)-42,spin:sign*(4+random()*9)})
  }
 }
 for(let i=0;i<64;i++){
  const angle=i*2.4,energy=120+random()*350
  sparks.push({vx:Math.cos(angle)*energy,vy:Math.sin(angle)*energy,
   life:.32+random()*.73,delay:.07+random()*.23,hot:i%4===0})
 }
 const tile=document.createElement('canvas')
 tile.width=tile.height=144
 wreck={age:0,x:player.x,y:player.y,pieces,sparks,art,pen:tile.getContext('2d')}
 mode='wreck'
 pauseButton.hidden=audioButton.hidden=true
 drag=null;keys={}
 effect('boom',.48,0)
}
function advanceWreck(dt){
 const w=wreck,age=w.age
 w.age+=dt
 advanceRig(motion,player.x,player.y,dt,player)
 if(age<.21&&w.age>=.21)effect('boom',.68,0)
 if(w.age>=1.64){
  wreck=null
  pilotSelect(hull,picked[hull],{lap,stage,score,kills,best,rescued:Math.min(3,lap-1),unlocked})
 }
}
// Layer expanding fireballs, cooled shells and a hollow pressure wave on a
// low-resolution surface. Integer scanlines keep the stepped pixel silhouette.
function fireCloud(g,t){
 g.clearRect(0,0,144,144)
 function blob(x,y,r,color,hole=0){
  r=Math.round(r)
  if(r<1)return
  const cx=72+Math.round(x),cy=72+Math.round(y)
  g.fillStyle=color
  for(let j=-r;j<=r;j++){
   const dx=Math.floor(Math.sqrt(r*r-j*j))
   if(Math.abs(j)<hole){
    const inner=Math.floor(Math.sqrt(hole*hole-j*j))
    g.fillRect(cx-dx,cy+j,dx-inner,1)
    g.fillRect(cx+inner+1,cy+j,dx-inner,1)
   }else g.fillRect(cx-dx,cy+j,2*dx+1,1)
  }
 }
 const wave=(t-.12)/.47
 if(wave>0&&wave<1){
  const r=Math.round(69*(1-(1-wave)**2))
  g.globalAlpha=1-wave
  blob(0,0,r,'#ffcc76',r-Math.ceil(4*(1-wave)))
  g.globalAlpha=1
 }
 const puffs=[]
 for(let i=0;i<17;i++){
  const a=i*2.4,u=(t-(i%4)*.044-.07)/(i%3*.12+.76)
  if(u<=0||u>=1)continue
  const spread=(1-(1-u)**3)*(i%2===0?15:29)*(1+.19*Math.sin(6*i))
  const x=Math.cos(a)*spread,y=Math.sin(a)*spread-17*u*u
  const r=(10+4*Math.sin(i*3.8))*Math.min(1,u*7)*Math.min(1,(1-u)*1.8)
  puffs.push({x,y,u,r})
 }
 for(let layer=0;layer<4;layer++)for(const {x,y,u,r} of puffs){
  const cool=u>.4
  if(layer===0)blob(x,y,r+1,cool?'#291c36':'#a82b3c')
  if(layer===1)blob(x,y-1,r*.92,cool?'#574054':'#ff5c27')
  if(layer===2)blob(x-1,y-2,r*.72,cool?'#8a5c60':'#ffb431')
  if(layer===3)blob(x,y+2,r*Math.max(0,1.05-u*1.53),u<.26?'#fffbd2':u<.47?'#ffda5e':'#fc6c2b')
 }
 const flash=Math.max(0,1-Math.abs(t-.18)/.19)
 blob(0,0,flash*18,'#fff5b7')
 if(flash>0){
  g.fillStyle='#ffffed'
  const w=Math.round(63*flash)
  g.fillRect(72-w,71,2*w,2)
  g.fillRect(71,72-(w>>1),2,w)
 }
}
function drawWreck(){
 const {age:t,x,y,art,pen,sparks,pieces}=wreck
 ctx.save()
 ctx.beginPath();ctx.rect(0,125,480,675);ctx.clip()
 ctx.globalAlpha=.52*smooth(0,.46,t)
 rect(0,125,480,675,'#09061e')
 ctx.globalAlpha=1
 ctx.translate(Math.round(x),Math.round(y))
 const u=Math.max(0,t-.1),travel=(1-Math.exp(-1.7*u))/1.7
 if(t<.1)ship(0,0,.85)
 else for(const bit of pieces){
  ctx.save()
  ctx.globalAlpha=1-smooth(.42,1.12,u)
  ctx.translate(bit.x+travel*bit.vx,bit.y+travel*bit.vy+135*u*u)
  ctx.rotate(bit.spin*u)
  const w=bit.width*bit.scale,h=bit.height*bit.scale
  ctx.drawImage(art,bit.sx,bit.sy,bit.width,bit.height,-w/2,-h/2,w,h)
  ctx.restore()
 }
 fireCloud(pen,t)
 ctx.globalAlpha=1-smooth(.7,1.24,t)
 ctx.drawImage(pen.canvas,-144,-144,288,288)
 for(const s of sparks){
  const age=t-s.delay
  if(age<0||age>s.life)continue
  const d=(1-Math.exp(-2*age))/2,life=1-age/s.life
  for(let i=0;i<3;i++){
   const offset=d-Math.min(d,i*.011*life)
   ctx.globalAlpha=life*(1-i*.25)
   rect(Math.round(s.vx*offset),Math.round(s.vy*offset+82*age*age),3,3,
    i?'#ff6b29':s.hot?'#b7ffff':'#ffe595')
  }
 }
 ctx.restore()
}
