const recipes=[
 {id:'arc',name:'Arco',pair:[0,2],ink:'#cd9eff',detail:'El disparo lateral salta a otro enemigo cercano.'},
 {id:'lance',name:'Lanza',pair:[1,5],ink:'#ffc167',detail:'Cada sexta salva atraviesa hasta cuatro blancos y suma un 20 % de daño.'},
 {id:'guard',name:'Centella',pair:[4,6],ink:'#8affc2',detail:'Un dron intercepta un proyectil cercano cada 5 s.'},
 {id:'pulse',name:'Pulso',pair:[2,3],ink:'#68edff',detail:'Recoger una cápsula libera una onda de ocho disparos.'}
]
function combinations(levels){
 return Object.fromEntries(recipes.map(r=>[r.id,r.pair.every(i=>levels[i]>0)]))
}
function recipeNote(id){
 const links=recipes.filter(r=>r.pair.includes(id)&&!player.evolutions[r.id])
 const unlocks=links.filter(r=>r.pair.some(i=>i!==id&&player.modules[i]))
 if(unlocks.length)return 'Activa '+unlocks.map(r=>r.name).join(' y ')
 if(!links.length)return ''
 const r=links[0]
 return r.name+' con '+modules[r.pair.find(i=>i!==id)].name
}
function showRecipes(){
 const rows=recipes.map(r=>{
  const active=player.evolutions[r.id]
  const pair=r.pair.map(i=>'<span class="'+(player.modules[i]?'owned':'missing')+'">'+iconHTML(modules[i].icon,modules[i].color)+'</span>').join('')
  return '<article style="--ink:'+r.ink+'"><div>'+pair+'</div><div><b>'+r.name+(active?' · ACTIVA':'')+'</b><em>'+r.pair.map(i=>modules[i].name).join(' + ')+'</em><p>'+r.detail+'</p></div></article>'
 }).join('')
 menu('recipes','<small>'+flightName().toUpperCase()+'</small><h2>Evoluciones</h2><p>Reúne los dos módulos de cada par. La evolución se activa automáticamente y conserva tus niveles.</p><div class="recipeList">'+rows+'</div>'+rollCall(),[['VOLVER A PAUSA',backToPause]])
}
function backToPause(){
 mode='play'
 pause()
}
function makeArc(from,to,color){
 const points=[{x:from.x,y:from.y}]
 for(let i=1;i<5;i++){
  const jitter=(i%2===0?-1:1)*7
  points.push({x:from.x+(to.x-from.x)*i/5+jitter,y:from.y+(to.y-from.y)*i/5-jitter})
 }
 points.push({x:to.x,y:to.y})
 arcs.push({points,color,life:.13})
}
function chainArc(origin,p){
 let closest=null,range=138
 for(const e of enemies){
  if(e===origin||e.hp<=0||e.y<140)continue
  const d=distance(origin,e)
  if(d<range){range=d;closest=e}
 }
 if(!closest)return
 p.arcDelay=.42
 makeArc(origin,closest,'#b067ff')
 damageContact(closest,.45*p.power)
}
function advanceEvolutions(dt,p){
 p.arcDelay=Math.max(0,p.arcDelay-dt);p.guardDelay=Math.max(0,p.guardDelay-dt)
 if(!p.evolutions.guard||p.guardDelay>0||!escorts.length)return
 let closest=null,range=85
 for(const b of threats){
  const d=distance(p,b)
  if(d<range){range=d;closest=b}
 }
 if(!closest)return
 p.guardDelay=5
 makeArc(escorts[0],closest,'#50ff98')
 threats.splice(threats.indexOf(closest),1)
}
function novaRing(p){
 for(let i=0;i<8;i++){
  const a=i*pi/4+time
  shots.push({x:p.x,y:p.y,vx:420*Math.cos(a),vy:420*Math.sin(a),radial:true,hit:new Set()})
 }
}
