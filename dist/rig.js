function createRig(){
 return {x:240,y:660,vx:0,vy:0,body:[0,0,0,0],left:[0,0,0,0],right:[0,0,0,0]}
}
function advanceRig(m,x,y,dt){
 const clamp=(n,k)=>Math.max(-k,Math.min(k,n))
 const vx=clamp((x-m.x)/Math.max(dt,.008),620),vy=clamp((y-m.y)/Math.max(dt,.008),620)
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
 spring(m.body,156,14,-dx*.13,-dy*.11)
 for(let side of [-1,1]){
 const q=side<0?m.left:m.right
 spring(q,335+side*18,8,-dx*.19,-dy*.24+side*dx*.044-Math.abs(dx)*.19)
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
 const lean=4*Math.tanh(t[0]/5),lift=3*Math.tanh(t[1]/5)
 const lx=4*Math.tanh(a[0]/5),rx=4*Math.tanh(b[0]/5)
 const ly=6*Math.tanh(a[1]/6),ry=6*Math.tanh(b[1]/6)
 const breath=Math.sin(time*2.7)*.65
 for(let i=0;i<weights.length;i++){
 const [body,l,r,z,u,v]=weights[i]
 const perspective=150/(150-z)
 const dx=body*lean*(.8-v*.009)+(l*lx+r*rx)*.8
 const dy=body*(lift+breath+lean*u*.009)+(l*ly+r*ry)*.92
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
