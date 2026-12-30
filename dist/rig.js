// Local joint offsets, in cockpit pixels. Each part has a center of mass and a pivot.
function createRig(){
 const joint=()=>({x:0,y:0,vx:0,vy:0})
 return {x:240,y:660,vx:0,vy:0,bank:0,pitch:0,flash:0,turn:0,hold:0,
  waist:joint(),rib:joint(),head:joint(),arms:[joint(),joint()],panels:[joint(),joint()]}
}
function strikeRig(m,source,p){
 const dx=source.vx??(p.x-source.x),dy=source.vy??(p.y-source.y)
 const len=Math.hypot(dx,dy)||1
 const force=p.shield?.34:1
 m.flash=force
 // Pose the hit immediately, then hold just this portrait for a few frames.
 m.hold=p.shield?.026:.058
 m.rib.x=dx/len*force*7
 m.rib.y=dy/len*force*5
 m.head.x=-dx/len*force*3
 m.head.y=-dy/len*force*2
 for(const [part,k] of [[m.waist,50],[m.rib,165],[m.head,108],[m.arms[0],90],[m.arms[1],90],[m.panels[0],-95],[m.panels[1],-110]]){
  part.vx+=force*k*dx/len
  part.vy+=force*k*dy/len
 }
}
function advanceRig(m,x,y,dt){
 if(dt<=0)return
 const limit=(n,k)=>Math.min(k,Math.max(-k,n))
 function sample(delta,v){
  const raw=limit(delta/Math.max(dt,.004),850)
  return v+(raw-v)*(-Math.expm1(-dt/(raw*v<0?.013:.038)))
 }
 const vx=sample(x-m.x,m.vx),vy=sample(y-m.y,m.vy)
 const dx=vx-m.vx,dy=vy-m.vy
 m.x=x;m.y=y;m.vx=vx;m.vy=vy
 const speed=Math.hypot(vx,vy)
 const gain=Math.tanh(speed/250)/Math.max(speed,1)
 m.bank=vx*gain;m.pitch=vy*gain
 if(m.hold>0){
  const pause=Math.min(dt,m.hold)
  m.hold-=pause
  dt-=pause
  if(dt<=0)return
 }
 m.flash*=Math.exp(-dt*9)
 m.turn=Math.min(1,Math.max(m.turn*Math.exp(-dt*6),Math.hypot(dx,dy)/Math.max(120,dt*12000)))
 const steps=Math.ceil(dt*180),h=dt/steps
 function joint(q,tx,ty,rate,damp,fx,fy){
  q.vx=limit(q.vx+fx,200);q.vy=limit(q.vy+fy,200)
  for(let j=0;j<steps;j++){
   q.vx+=((tx-q.x)*rate*rate-q.vx*damp)*h
   q.vy+=((ty-q.y)*rate*rate-q.vy*damp)*h
   q.x+=q.vx*h;q.y+=q.vy*h
  }
 }
 const b=m.bank,p=m.pitch
 joint(m.waist,b*1.3,p*.7,20,31,dx*.018,dy*.018)
 joint(m.rib,b*4.9,p*3.4,18,20,dx*.112,dy*.089)
 joint(m.head,b*2.7,p*1.65,23,24,-dx*.045,-dy*.048)
 for(let i=0;i<2;i++){
  const side=i*2-1
  joint(m.arms[i],b*2.2,p*1.8+b*side*2.2,16,18,dx*.04,dy*.05)
  joint(m.panels[i],b*.55,p*.5+side*b*.9,19+side*.65,10,-dx*.11,-dy*.155+side*dx*.048-Math.abs(dx)*.08)
 }
}
function traces(c,x,y,width,height,t,ink){
 c.save();c.translate(x,y);c.beginPath();c.rect(0,0,width,height);c.clip()
 for(let side=0;side<2;side++){
  c.save()
  if(side){c.translate(width,height);c.rotate(Math.PI)}
  for(let i=0;i<6;i++){
   const k=height*.15+i*6
   const end=width*(.14+.04*((i*7)%4))
   c.strokeStyle=ink;c.globalAlpha=.32;c.lineWidth=1
   c.beginPath();c.moveTo(0,k);c.lineTo(end,k);c.lineTo(end+15,k-15);c.lineTo(end+29,k-15);c.stroke()
   c.globalAlpha=.64;c.fillStyle=ink;c.fillRect(end+28,k-16,3,3)
   if(i%2===0)c.fillRect((t*32+i*17)%end,k-1,4,2)
  }
  c.restore()
 }
 c.restore()
}
function speedLines(c,t,energy,bank,ink){
 c.save()
 c.beginPath();c.rect(0,125,480,675);c.clip()
 const intensity=Math.min(1,energy)
 for(let i=0;i<50;i++){
  const side=i%2?1:-1
  const cycle=(i*.618+t*(.5+.035*(i%8)))%1
  const y=75+cycle*850
  const x=240+side*(171+(i*71%77)+cycle*24)
  const length=14+intensity*(44+i%7*12)
  c.globalAlpha=(.06+.35*intensity)*(.55+.15*(i%4))
  c.fillStyle=i%5===0?'#ff5750':i%3===1?'#fff4d5':ink
  c.beginPath();c.moveTo(x,y);c.lineTo(x+side*(1+i%2),y);c.lineTo(x+length*(side*.16-bank*.48),y+length);c.fill()
 }
 c.restore()
}

// The nine head cels share the same collar registration.
// The suit pieces are cut at the harness seams and cached once at load time.
const celCache=[]
function loadCels(atlas){
 const sheet=document.createElement('canvas')
 sheet.width=atlas.naturalWidth;sheet.height=atlas.naturalHeight
 const c=sheet.getContext('2d',{willReadFrequently:true})
 c.drawImage(atlas,0,0)
 const pixels=c.getImageData(0,0,sheet.width,sheet.height),rgba=pixels.data
 for(let i=0;i<rgba.length;i+=4){
  const excess=rgba[i+1]-Math.max(rgba[i],rgba[i+2])
  if(excess>15){
   rgba[i+3]=Math.max(0,255-(excess-15)*2.6)
   rgba[i+1]-=excess
  }
 }
 c.putImageData(pixels,0,0)
 function cut(col,top,height,outline,flip=false){
  const canvas=document.createElement('canvas')
  canvas.width=362;canvas.height=height
  const brush=canvas.getContext('2d')
  if(outline){
   brush.beginPath()
   for(const [x,y] of outline)brush.lineTo(flip?362-x:x,y)
   brush.closePath();brush.clip()
  }
  brush.drawImage(sheet,362*col,top,362,height,0,0,362,height)
  return canvas
 }
 for(let i=0;i<3;i++){
  const piece=(path,flip)=>cut(i,1080,350,path,flip)
  const arm=[[0,0],[112,0],[92,71],[72,142],[93,208],[79,350],[0,350]]
  const panel=[[126,107],[148,126],[180,184],[180,205],[131,217],[95,201],[80,170],[91,138]]
  const torso=[[111,0],[251,0],[291,132],[281,183],[253,233],[109,233],[81,183],[71,132]]
  celCache.push({
   heads:[0,354,707].map(y=>cut(i,y,354)),
   arms:[piece(arm),piece(arm,true)],
   panels:[piece(panel),piece(panel,true)],
   torso:piece(torso),
   waist:piece([[85,201],[277,201],[257,287],[286,350],[76,350],[105,287]])
  })
 }
}
function renderPortrait(c,image,column,row,m,time){
 if(!celCache.length)loadCels(image)
 const set=celCache[column]
 const ink=['#63efff','#ffad43','#eb89ff'][column]
 const limit=(x,n)=>n*Math.tanh(x/n)
 const w=m.waist,r=m.rib,a=m.head
 const breath=Math.sin(time*2.7+column)*.55
 const rx=limit(r.x,7),ry=limit(r.y,5)+breath
 const roll=rx*.018
 c.save();c.translate(6,5)
 c.beginPath();c.rect(0,0,114,114);c.clip()
 c.fillStyle='#100d28';c.fillRect(0,0,114,114)
 traces(c,0,0,114,114,time*2,ink)
 c.save()
 c.globalAlpha=.55
 for(let i=0;i<24;i++){
  const right=i%2===0
  const x=right?114:0
  const y=(i*31+time*85)%134-10
  const length=6+m.turn*18+m.flash*20
  c.fillStyle=i%4<2?ink:'#ff625d'
  c.beginPath();c.moveTo(x,y);c.lineTo(x,y+2);c.lineTo(x+(right?-length:length),y+7-m.pitch*4);c.fill()
 }
 c.restore()
 // Draw rear arm sockets behind a continuous dark compression layer.
 c.translate(57,51)
 const draw=(part)=>c.drawImage(part,-47,0,94,91)
 for(let i=0;i<2;i++){
  const arm=m.arms[i]
  c.save();c.translate(arm.x*.78,arm.y*.72)
  c.rotate(.014*arm.x);draw(set.arms[i]);c.restore()
 }
 c.save();c.translate(w.x,w.y);c.rotate(.01*w.x)
 c.fillStyle='#16132b';c.beginPath();c.ellipse(0,38,26,33,0,0,2*Math.PI);c.fill()
 draw(set.waist);c.restore()
 c.save();c.translate(rx*.7,ry*.72);c.rotate(roll)
 draw(set.torso)
 // Individual top-anchored suit panels move with the rib cage as a parent.
 for(let i=0;i<2;i++){
  const q=m.panels[i],side=2*i-1
  const px=limit(q.x,2.1),py=limit(q.y,3.4)
  const pivot=side*11
  c.save();c.translate(pivot+px*.6,30+py*.74)
  c.rotate(.035*px+.025*side*py)
  c.translate(-pivot,-30);draw(set.panels[i]);c.restore()
 }
 c.restore()
 c.save()
 c.translate(rx*.72+limit(a.x,4)*.55,ry*.65+limit(a.y,3)*.52+8)
 c.rotate(roll*.38-.025*a.x)
 c.drawImage(set.heads[row],-31,-57,62,60)
 c.restore()
 if(m.flash>.05){
  c.globalAlpha=m.flash*.24;c.fillStyle='#ff5642';c.fillRect(-57,-51,114,114)
 }
 c.restore()
}
