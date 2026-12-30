// Run with node tools/bake-suit.cjs from the project root. Requires ImageMagick.
// Bake small, palette-aligned animation cels for the two independently supported
// sections of each flight suit. The game only needs two unscaled sprite blits.
const {execFileSync}=require('node:child_process')
const assert=require('node:assert/strict')
const magick=(args,input)=>execFileSync('magick',args,{input,maxBuffer:16e6})
// Local landmarks per drawing: the closure, the slope of the sternum,
// outer seams at closure height and the vertical bounds of each panel.
// The intervals run from just below the collar to the underband.
const fit=[
 [
  [57,80,.42,35,76,64,89,57,84],
  [54,80,.14,33,75,61,87,59,86],
  [55,80,0,34,77,60,87,60,87],
  [53,81,-.15,34,74,58,84,62,88],
  [55,81,-.43,36,77,57,82,65,90],
  [55,73,0,34,77,55,80,55,80],
  [56,70,0,34,78,55,78,55,78],
  [56,82,0,35,77,62,88,62,88],
  [55,85,0,35,76,69,91,69,91]
 ],[
  [65,75,.38,53,77,60,84,55,79],
  [57,76,.13,43,70,56,82,55,80],
  [54,77,0,40,68,56,82,56,82],
  [51,76,-.12,38,65,56,80,58,83],
  [49,76,-.40,37,62,56,78,60,84],
  [55,69,0,39,73,54,76,54,76],
  [56,69,0,41,71,53,76,53,76],
  [55,79,0,41,69,59,84,59,84],
  [56,86,0,42,69,74,91,74,91]
 ],[
  [59,75,.39,47,69,58,83,56,79],
  [58,75,.17,46,69,57,82,55,80],
  [55,74,0,43,68,56,81,56,81],
  [59,74,-.16,46,70,56,80,58,82],
  [48,73,-.41,38,60,56,79,58,82],
  [55,68,0,42,69,53,76,53,76],
  [56,68,0,43,69,52,76,52,76],
  [55,79,0,44,66,61,85,61,85],
  [55,85,0,44,67,70,91,70,91]
 ]
]
const width=36,height=44,atlasWidth=width*18,atlasHeight=height*45
const clamp=n=>Math.max(0,Math.min(1,n))
const ease=n=>{const t=clamp(n);return t*t*(3-2*t)}
// Orthographic relief in sprite pixels. A continuous lip is pinned along
// the zipper and harness. Pressure falls off under the collar and at the band.
function depthAt(f,side,x,y){
 const [zx,zy,slope]=f,top=f[5+side*2],bottom=f[6+side*2]
 const shear=slope*Math.min(0,y-zy),seam=zx+shear
 const outer=f[3+side]+.65*shear
 const across=(x-seam)/(outer-seam),v=(y-top)/(bottom-top)
 if(across<=0||across>=1||v<=0||v>=1)return 0
 const pin=ease((Math.abs(x-seam)-1.1)/3.3)*ease((Math.abs(x-outer)-1)/3.6)
 const crown=Math.max(0,1-(2*across-1)**2-(2*v-1)**2)
 return 9*pin*crown**.82
}
function panel(f,side,dx,dy,paint){
 const top=f[5+side*2],bottom=f[6+side*2]
 const ox=side?45:30,oy=48
 const points=[]
 // A foreshortened or banked panel has less clearance near its seams.
 const reach=Math.abs(f[3+side]-f[0]),slope=Math.abs(f[2])
 const clearance=Math.min(1,(bottom-top)/24,reach/14)
 const ax=Math.asin(dx/9*Math.min(1,reach/16)/(1+1.1*slope))
 const ay=Math.asin(dy/9*clearance/(1+1.19*slope))
 const sx=Math.sin(ax),cx=Math.cos(ax),sy=Math.sin(ay),cy=Math.cos(ay)
 // Rotate around the local rib surface, keeping attachment vertices stationary.
 for(let y=oy;y<=oy+height;y++)for(let x=ox;x<=ox+width;x++){
  const z=depthAt(f,side,x,y),u=x-(f[0]+f[3+side])/2,v=y-(top+bottom)/2
  const flex=z/9
  const lift=z*cy-v*sy*flex
  points.push({x:x+sx*lift+(cx-1)*u*flex,y:y+sy*z+(cy-1)*v*flex,
    z:cx*lift-sx*u*flex,u:x,v:y,h:z})
 }
 // Sample flat palette colors at pixel centers. Each triangle uses its
 // surface normal for the change in illumination relative to the rest pose.
 function triangle(a,b,c){
  if(a.h+b.h+c.h===0)return
  const bx=b.x-a.x,by=b.y-a.y,cx=c.x-a.x,cy=c.y-a.y
  const det=bx*cy-by*cx
  assert(det>.035,'Folded triangle: '+[f,side,dx,dy,det])
  const nx=(by*(c.z-a.z)-(b.z-a.z)*cy)/det
  const ny=((b.z-a.z)*cx-bx*(c.z-a.z))/det
  const light=(x,y)=>(.8-.25*x-.55*y)/Math.hypot(x,y,1)
  const change=light(nx,ny)-light((a.h-b.h)*(b.u-a.u),(a.h-c.h)*(c.v-a.v))
  const tone=Math.round(Math.max(-2,Math.min(2,change*3.6)))
  const endX=Math.ceil(Math.max(a.x,b.x,c.x)),endY=Math.ceil(Math.max(a.y,b.y,c.y))
  for(let y=Math.floor(Math.min(a.y,b.y,c.y));y<endY;y++)
   for(let x=Math.floor(Math.min(a.x,b.x,c.x));x<endX;x++){
    const px=x+.5-a.x,py=y+.5-a.y
    const u=(px*cy-py*cx)/det,v=(py*bx-px*by)/det
    if(u< -1e-7||v< -1e-7||u+v>1.0000001)continue
    if(depthAt(f,side,x+.5,y+.5)<.06)continue
    const tx=a.u+u*(b.u-a.u)-.5,ty=a.v+v*(c.v-a.v)-.5
    paint(x-ox,y-oy,tx,ty,tone,a.z+(b.z-a.z)*u+(c.z-a.z)*v)
   }
 }
 const stride=width+1
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const k=x+y*stride
  triangle(points[k],points[k+1],points[k+stride])
  triangle(points[k+stride+1],points[k+stride],points[k+1])
 }
}
for(const [index,name] of ['mika','vera','nyx'].entries()){
 const base='dist/pixels/'+name
 const source=magick([base+'-poses.png','-depth','8','rgba:-'])
 const atlas=Buffer.alloc(atlasWidth*atlasHeight*4)
 for(const [cell,f] of fit[index].entries())for(let side=0;side<2;side++){
  for(let dy=-4;dy<=4;dy++)for(let dx=-2;dx<=2;dx++){
   const row=(dy+4)*5+dx+2,buffer=new Float32Array(width*height).fill(-100)
   panel(f,side,dx,dy,(x,y,tx,ty,tone,z)=>{
    assert(x>=0&&x<width&&y>=0&&y<height)
    const j=y*width+x
    if(buffer[j]>z)return
    buffer[j]=z
    // Resolve subpixel coverage before packing. Hard centers preserve
    // the original pixels while sloped high-contrast piping stays continuous.
    const ix=Math.floor(tx),iy=Math.floor(ty)
    const a=clamp((tx-ix-.08)/.84),b=clamp((ty-iy-.08)/.84)
    const p=((cell%3)*108+ix+(Math.floor(cell/3)*108+iy)*324)*4
    const out=(x+(cell*2+side)*width+(y+row*height)*atlasWidth)*4
    for(let i=0;i<3;i++){
     const start=source[p+i]*(1-a)+source[p+i+4]*a
     const end=source[p+i+1296]*(1-a)+source[p+i+1300]*a
     atlas[out+i]=Math.min(255,Math.round((start*(1-b)+end*b)*(1+tone*.055)))
    }
    atlas[out+3]=255
   })
  }
 }
 magick(['-size',atlasWidth+'x'+atlasHeight,'-depth','8','rgba:-','+dither','-colors','255','-strip','-define','webp:lossless=true',base+'-motion.webp'],atlas)
 console.log(name,atlasWidth,atlasHeight)
}
