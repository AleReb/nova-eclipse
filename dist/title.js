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

