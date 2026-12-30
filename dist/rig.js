function createRig(){
 return {x:240,y:660,vx:0,vy:0,bank:0,pitch:0,shock:0,age:0,ix:0,iy:0,body:[0,0,0,0],left:[0,0,0,0],right:[0,0,0,0]}
}
function strikeRig(m,source,p){
 const dx=source.vx??(p.x-source.x),dy=source.vy??(p.y-source.y)
 const length=Math.hypot(dx,dy)
 m.ix=length?dx/length:0
 m.iy=length?dy/length:1
 m.age=0
 m.shock=p.shield?.32:1
 for(let side of [-1,1]){
 const part=side<0?m.left:m.right
 part[2]-=m.ix*155*m.shock
 part[3]-=(m.iy*145+side*m.ix*80)*m.shock
 }
}
function recoil(m){
 const t=m.age,energy=m.shock*Math.exp(-8*t)
 const kick=energy*8.2*Math.cos(34*t)
 const shake=energy*3.6*Math.sin(64*t)
 return [kick*m.ix+shake*m.iy,kick*m.iy-shake*m.ix]
}
function advanceRig(m,x,y,dt){
 m.age+=dt
 const clamp=(n,k)=>Math.max(-k,Math.min(k,n))
 // Filter touch samples before deriving acceleration. Reverse faster than we settle.
 function velocity(delta,previous){
 const raw=clamp(delta/Math.max(dt,.004),900)
 const tau=raw*previous<0?.009:raw===0?.044:.022
 return previous+(raw-previous)*(-Math.expm1(-dt/tau))
 }
 const vx=velocity(x-m.x,m.vx),vy=velocity(y-m.y,m.vy)
 const speed=Math.hypot(vx,vy)
 const strength=Math.tanh(speed/235)/Math.max(1,speed)
 m.bank=vx*strength
 m.pitch=vy*strength
 const dx=vx-m.vx,dy=vy-m.vy
 m.x=x;m.y=y;m.vx=vx;m.vy=vy
 function spring(q,k,damping,fx,fy){
 q[2]=clamp(q[2]+fx,165);q[3]=clamp(q[3]+fy,185)
 const count=Math.ceil(dt*120)
 for(let i=0;i<count;i++)for(let a=0;a<2;a++){
 q[a+2]-=(k*q[a]+damping*q[a+2])*dt/count
 q[a]+=q[a+2]*dt/count
 }
 }
 spring(m.body,245,19,dx*.105,dy*.085)
 for(let side of [-1,1]){
 const q=side<0?m.left:m.right
 spring(q,410+side*18,10,-dx*.135,-dy*.18+side*dx*.06-Math.abs(dx)*.16)
 }
}
const portraitCache=new Map()
let surface,buffer,weights
function renderPortrait(ctx,image,column,row,m,time){
 const size=116,key=row*3+column
 if(!surface){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=size
 surface=canvas.getContext('2d',{willReadFrequently:true})
 buffer=surface.createImageData(size,size)
 weights=[]
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
 const u=x-58,v=y-71
 const bell=r=>r>=1?0:(1-r*r)**2
 const mask=bell(Math.abs(u)/54)*bell(Math.abs(y-61)/62)
 const left=bell(Math.hypot((u+12)/23,v/24))
 const right=bell(Math.hypot((u-12)/23,v/24))
 const depth=13*(left+right)+6*mask
 weights.push([mask,left,right,depth,u,v])
 }
 }
 if(!portraitCache.has(key)){
 const w=image.naturalWidth/3,h=image.naturalHeight/3
 surface.drawImage(image,column*w+2,row*h+2,w-4,h-4,0,0,size,size)
 portraitCache.set(key,surface.getImageData(0,0,size,size).data)
 }
 const src=portraitCache.get(key),out=buffer.data
 const a=m.left,b=m.right,t=m.body
 const [kickX,kickY]=recoil(m)
 const lean=kickX+6.4*m.bank+2.4*Math.tanh(t[0]/4)
 const lift=kickY+4.8*m.pitch+2*Math.tanh(t[1]/4)
 const lx=4*Math.tanh(a[0]/5),rx=4*Math.tanh(b[0]/5)
 const ly=6*Math.tanh(a[1]/6),ry=6*Math.tanh(b[1]/6)
 const breath=Math.sin(time*2.7)*.65
 for(let i=0;i<weights.length;i++){
 const [body,l,r,z,u,v]=weights[i]
 const perspective=150/(150-z)
 const dx=body*lean*(.9-v*.013)+(l*lx+r*rx)*.8
 const dy=body*(lift+breath+lean*u*.016)+(l*ly+r*ry)*.92
 const light=1+(l*ly+r*ry)*v*.0014
 const x=Math.max(0,Math.min(114.99,u+58-dx*perspective))
 const y=Math.max(0,Math.min(114.99,v+71-dy*perspective))
 const fx=x-(x|0),fy=y-(y|0),p=4*((y|0)*size+(x|0))
 for(let c=0;c<3;c++){
 const j=p+c,k=j+4*size
 out[4*i+c]=light*((1-fy)*(src[j]*(1-fx)+src[j+4]*fx)+fy*(src[k]*(1-fx)+src[k+4]*fx))
 }
 out[4*i+3]=255
 }
 surface.putImageData(buffer,0,0)
 ctx.drawImage(surface.canvas,6,5,114,114)
}
