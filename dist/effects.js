// Pixel effects stay behind hostile projectiles. Forecasts use the same
// coordinates and radii as the attack they announce.
function sparkLine(ax,ay,bx,by,color,width=2,dash=0,phase=0){
 const steps=Math.max(1,Math.ceil(Math.max(Math.abs(bx-ax),Math.abs(by-ay))/width))
 for(let i=0;i<=steps;i++){
  if(dash&&(i+phase)%(dash*2)>=dash)continue
  rect(Math.round(ax+(bx-ax)*i/steps)-1,Math.round(ay+(by-ay)*i/steps)-1,width,width,color)
 }
}
function paintForecasts(){
 const strip=hazard?.strip
 if(strip){
  const x=strip.x
  rect(x-59,125,118,675,strip.fired?'#63cdff59':'#319fff24')
  for(const side of [-1,1]){
   const edge=x+side*59
   sparkLine(edge,125,edge,800,'#90ebff',3,5,Math.floor(time*22))
   const inset=Math.round(59*Math.max(0,1-strip.age/1.4))
   rect(x+side*inset,125,2,675,'#9feeff8a')
  }
  if(strip.fired){
   let last=x
   for(let i=0;i<26;i++){
    const end=x+Math.round(39*Math.sin(i*37+Math.floor(time*15)))
    sparkLine(last,125+i*27,end,152+i*27,'#cdffff',4)
    last=end
   }
  }else{
   stamp(ctx,{icon:'bolt',color:'#79eaff'},x,182,38)
   meter(x-43,211,88,7,8,strip.age/1.4,'#8effff')
  }
 }
 for(const e of enemies){
  const c=e.charge
  if(!c||c.t>1.2)continue
  for(const side of [-1,1]){
   sparkLine(e.x+e.r*side,e.y,c.x+e.r*side,c.y,'#ff7e64',3,6,Math.floor(time*33))
  }
  sparkLine(e.x,e.y,c.x,c.y,'#ff9579',2,3)
  brackets(c.x,c.y,Math.round(54-27*c.t),'#ff674f')
  stamp(ctx,{icon:'target',color:'#ffcc69'},c.x,c.y,26,false)
 }
}
function paintGuardian(e){
 const {x,y,r}=e
 if(e.shield>0){
  const n=72
  for(let i=0;i<n;i++){
   const a=i*pi*2/n+time*.55
   const px=Math.round(x+Math.cos(a)*(r+10)),py=Math.round(y+Math.sin(a)*(r+7))
   rect(px-3,py-3,6,6,'#106397')
   rect(px-2,py-2,4,4,i%6===1?'#f2ffff':'#5bfaff')
  }
  const top=Math.round(y+r+16)
  rect(Math.round(x-41),top-1,82,8,'#04162c')
  meter(Math.round(x-40),top,82,6,8,e.shield/Math.ceil(e.maxHp*.065),'#6dfaff')
 }
 if(e.forge>0){
  for(const side of [-1,1]){
   const px=x+side*(e.slot?43:62)
   brackets(px,y+15,12,'#ffb561')
   const art=texture('C8')
   if(art)drawSprite(ctx,art,px,y+15,18,18)
  }
 }
 if(e.charge&&e.charge.t>=1.18&&e.charge.t<1.93){
  for(let i=0;i<3;i++)rect(Math.round(x-16+i*16),Math.round(y-r-19),4,26,'#ff9477')
 }
}
const rockTiles=[]
function pixelRock(frame){
 if(rockTiles[frame])return rockTiles[frame]
 const tile=document.createElement('canvas')
 tile.width=tile.height=24
 const g=tile.getContext('2d')
 for(let j=0;j<24;j++)for(let i=0;i<24;i++){
  const x=i-11.5,y=j-11.5,angle=Math.atan2(y,x)+frame*.32
  const rim=10+.9*Math.cos(3*angle)+.6*Math.sin(7*angle)-Math.hypot(x,y)
  if(rim<0)continue
  const shade=Math.sin(x*3+y+frame)
  const light=(x*.67+y*.82)+shade*1.3
  let color=light<-7?'#edb381':light<-2?'#b4755c':light<5?'#784756':'#452f4c'
  if(rim<1.3)color=light<-1?'#ffdc94':'#d47a59'
  else for(const [cx,cy,r] of [[-3,-3,3],[3,3,2],[-4,5,1.5]]){
   const dx=x-cx-Math.cos(frame*.8)*1.5,dy=y-cy+Math.sin(frame*.8)
   if(Math.hypot(dx,dy)<r)color=dy>r-.9?'#efb780':dy<0?'#432942':'#69414e'
  }
  g.fillStyle=color;g.fillRect(i,j,1,1)
 }
 return rockTiles[frame]=tile
}
function paintCapital(e){
 const x=Math.round(e.x),y=Math.round(e.y)
 for(const side of [-1,1]){
  const px=x+side*54
  rect(px-9,y-49,18,45,'#2142b1')
  rect(px-5,y-44,10,40,'#5efbff')
  rect(x,y-11,side*65,24,'#455788')
  const wing=texture('B5')
  if(wing)drawSprite(ctx,wing,px,y-6,48,65)
  rect(px-7,y+2,14,15,'#141838')
  rect(px-4,y+7,8,9,e.cool<.55?'#fff1ad':'#fb6355')
 }
 const core=texture('B6')
 if(core)drawSprite(ctx,core,x,y,98,96)
 else ship(x,y,1.7,2)
 brackets(x,y,37,'#ffbf6b')
 meter(x-37,y+51,76,4,8,e.hp/e.maxHp,'#ff9464')
}
function paintContact(e){
 if(e.rock){
  const size=Math.round(e.r*2.25)
  drawSprite(ctx,pixelRock(Math.floor(e.age*5)%8),e.x,e.y,size,size)
 }else if(e.capital)paintCapital(e)
 else{
  if(!paintEnemy(e))ship(e.x,e.y,e.r/26,e.type)
  if(e.type===3)paintGuardian(e)
  drawContact(e)
 }
}
function paintArcs(){
 for(const a of arcs){
  for(let i=1;i<a.points.length;i++){
   const u=a.points[i-1],v=a.points[i]
   sparkLine(u.x,u.y,v.x,v.y,a.color,4)
   sparkLine(u.x,u.y,v.x,v.y,'#fffedb',2)
  }
 }
}
function paintAnnouncement(){
 if(mode==='wreck')return
 const zone=zones[campaign.zone]
 const boss=stage===5?bossGuide[hostileLine()]:null
 if(time<1.8&&(!survival||survival.index===1)){
  const title=survival?'SUPERVIVENCIA · OLEADA '+survival.index:boss?'GUARDIÁN · '+boss.name.toUpperCase():zone.name.toUpperCase()+' · '+(risk?'BRECHA ROJA':'RUTA SEGURA')
  const action=survival?'Resiste la oleada y vence a dos Guardianes.':boss?boss.tip:training?zone.tip:assignment.action
  const footer=training?'SIMULADOR · SIN RÉCORD':survival?'CONVOY A SALVO':boss?'RESCATE '+lap+'/3 · BLINDAJE ×'+factor(lap):'OPCIONAL · +'+(assignment.reward===2000?'2.000':'1.000')+' PTS'
  const ink=boss?.ink||assignment?.color||zone.ink
  rect(22,300,436,100,'#070d23e8');rect(22,300,436,2,ink)
  ctx.textAlign='center';label(title,240,330,20)
  label(action,240,358,16,ink);label(footer,240,384,15,'#ffdb85')
  ctx.textAlign='left'
 }else if(alertLine?.remaining>0){
  const {text,ink}=alertLine
  const width=Math.min(464,Math.max(208,text.length*9.7+26))
  const top=player.y<720?768:127
  ctx.textAlign='center'
  rect(240-width/2,top,width,29,'#070d24ed')
  rect(240-width/2,top,3,29,ink)
  label(text,240,top+20,16,ink)
  ctx.textAlign='left'
 }
}
