import { LandmarkMesh } from './landmark-mesh.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { puestosAngeles } from './puestos-angeles.js'

const blanco=0xf5f2e8,aluminio=0xc4d0d3,marino=0x304656,granito=0xa79d94
const nombre='Mercado de Los Ángeles'

// Pabellones de cuatro aguas sobre los huecos de la cubierta. Las caras
// interiores se ven desde los pasillos y las exteriores desde los pisos.
function lucernario(m,x,z,r,h){
  const alto=r*.813
  m.at(pose(x,h,z),()=>{
    for(let i=0;i<4;i++)m.at(pose(0,0,0,i*Math.PI/2),()=>{
      const a=[-r,0,r],b=[r,0,r],c=[0,alto,0]
      m.tri(a,b,c,i%2?0xaac6ce:0xe9ebe2,i%2?M.glass:M.metal)
      m.tri(c,b,a,i%2?0xe0f3ff:0x8597a3,i%2?M.lamp:M.metal)
      m.tube(a,c,.086,.081,blanco,M.metal,5)
      m.tube([0,0,r],c,.049,.044,aluminio,M.metal,5)
      m.box(0,.01,r,r*2+.085,.183,.182,blanco,M.metal)
    })
  })
}

// Forro de chapa visto desde abajo. La retícula se corta en los mismos
// bordes de los lucernarios que la cara superior del edificio.
function techo(m,{luces,w,fondo,alto,r}){
  const cortes=(limites,i)=>[...new Set([...limites,...luces.flatMap(q=>[q[i]-r,q[i]+r])])]
    .filter(x=>x>=limites[0] && x<=limites[1]).sort((a,b)=>a-b)
  const xs=cortes([-w,w],0),zs=cortes([-fondo,0],1)
  for(let i=1;i<xs.length;i++)for(let j=1;j<zs.length;j++){
    const l=xs[i-1],s=xs[i],v=zs[j-1],t=zs[j]
    if(luces.some(([x,z])=>Math.abs((l+s)/2-x)<r && Math.abs((v+t)/2-z)<r))continue
    m.quad([l,alto,v],[s,alto,v],[s,alto,t],[l,alto,t],0xe8edeb,M.shutter,
      [l/4,v/5,s/4,t/5],[0,-1,0])
  }
}

function cercha(m,w,h,v){
  for(const y of [h-.786,h-.129])m.box(0,y,v,2*w,.103,.086,blanco,M.metal)
  const n=Math.ceil(w/1.031)*2
  for(let i=0;i<n;i++){
    const x=(i/n-.5)*2*w
    m.tube([x,h-(i%2?.164:.771),v],[x+2*w/n,h-(i%2?.771:.164),v],.043,.043,blanco,M.metal,4,false)
  }
}

function luminaria(m,x,z,h){
  m.post(x,h-.989,z,.864,.017,marino,M.metal,5)
  m.post(x,h-1.175,z,.194,.118,aluminio,M.metal,8)
  m.post(x,h-1.506,z,.334,.328,blanco,M.metal,10,.126)
  m.post(x,h-1.568,z,.062,.311,0xfffcf0,M.lamp,10)
}

function armadura(m,city,{p,y,w,alto:h,real,luces,r,fondo}){
  techo(m,{w,alto:h,luces,r,fondo})
  for(const [x,z] of luces)lucernario(m,x,z,r,h)
  for(const v of real?[-2.08,-11.63,-16.49,-25.72,-30.37,-37.02]:[-1.71,-8.310,-10.07,-17.302])
    cercha(m,w,h,v)
  for(const x of real?[-12.475,-7.53,0,7.53,12.475]:[-4.343,4.343])
    m.box(x,h-.233,-fondo/2,.126,.159,fondo,aluminio,M.metal)
  const n=real?7:4
  for(const x of real?[-11.408,-5.375,0,5.375,11.408]:[-2.619,2.619]){
    for(let j=0;j<n;j++){
      const v=-fondo*(j+.5)/n
      luminaria(m,x,v,h)
      if(!real || j%2===0)city.fixture(p(x,v),y+h-1.608,.467)
    }
  }
  for(const s of [-1,1]){
    const x=(w-1.481)*s
    m.tube([x,h-.941,-fondo],[x,h-.941,-.197],.051,.051,0xad3932,M.metal,6)
    if(!real)continue
    for(const z of [-8.115,-20.718,-31.864]){
      const u=9.835*s
      m.box(u,2.09,z,.366,4.186,.366,blanco,M.metal)
      for(const d of [-1,1]){
        m.tube([u,2.81,z],[u+d*2.675,h-.205,z],.081,.081,blanco,M.metal,4)
        m.tube([u,2.81,z],[u,h-.205,z+d*2.71],.081,.081,blanco,M.metal,4)
      }
    }
  }
}

function paredes(m,{w,alto:h,fondo,puertas,real}){
  m.floor(0,0,-fondo/2,2*w+.13,fondo+.17,0xcac5ba,M.granito,[-w/3,0,w/3,fondo/3])
  for(const u of puertas){
    for(const s of [-1,1])m.floor(u+s*1.584,.007,-fondo/2,.084,fondo,granito,M.tile)
    m.floor(u,.011,-1.144,2.613,1.975,marino,M.rubber)
  }
  function fondoPuestos(d){
    paño(m,0,h/2-.117,0,d,h+.258,blanco,M.tile,[0,0,d/2.5,h/2.5])
    paño(m,0,.313,.019,d,.66,marino,M.granito)
    const n=Math.round(d/3.684)
    for(let j=0;j<n;j++){
      const x=d*((j+.5)/n-.5)
      paño(m,x,h-1.325,.028,d/n-.117,1.014,0xacc7cd,M.window)
      for(const s of [-1,1])m.box(x+s*d/n*.173,h-1.325,.051,.041,1.011,.086,blanco,M.metal)
      paño(m,x,1.724,.031,d/n-.157,2.685,j%6===5?0x9a9994:0xf5e6cb,
        j%6===5?M.shutter:M.grocers,[.051,(j%4)*.25+.006,.95,(j%4+1)*.25-.006])
    }
    m.box(0,3.126,.276,d,.194,.626,aluminio,M.metal)
  }
  for(const s of [-1,1])m.at(pose(w*s,0,-fondo/2,s*Math.PI/2),()=>fondoPuestos(fondo))
  m.at(pose(0,0,-fondo),()=>fondoPuestos(2*w))
  m.at(pose(0,0,-.284,Math.PI),()=>{
    let l=-w
    for(const x of puertas){
      const r=x-1.242
      paño(m,(r+l)/2,h/2-.109,0,r-l,h+.222,blanco,M.tile,[0,0,(r-l)/3,h/3])
      paño(m,x,(h+2.617)/2,0,2.495,h-2.606,blanco,M.plaster)
      m.box(x,2.956,.081,2.376,.451,.202,0x247863,M.metal)
      letters(m,'Salida',[x,2.964,.199],[1,0],1.613,.294,blanco,null,M.backlit)
      l=x+1.242
    }
    paño(m,(w+l)/2,h/2-.109,0,w-l,h+.222,blanco,M.tile)
    if(real)letters(m,'Llano Amarillo',[0,2.012,.052],[1,0],5.657,.462,marino)
  })
}

export function* salaAngeles(world,b,sala){
  const {city}=world,{real,p,a,y,puertas}=sala
  const w=real?14.492:5.383,fondo=real?38.729:18.548
  const [x,z]=p(0,-fondo/2)
  const alto=city.land.base(b.cx,b.cz)-y+5.982
  const r=real?2.387:1.829
  const luces=real?[-6.112,8.193].flatMap(u=>[-6.773,-20.738,-34.149].map(v=>[u,v])):[[0,-4.858],[0,-14.169]]
  if(real)luces.push([23.104,-35.176])
  const huecos=luces.map(([u,v])=>[p(u-r,v-r),p(u+r,v-r),p(u+r,v+r),p(u-r,v+r)])
  Object.assign(sala,{w,fondo,alto,r,luces,huecos})
  // La cámara comprueba la misma caja al entrar por la rampa, al subir
  // las escaleras o al recuperar la partida junto a una bancada.
  b.holes=[[p(-w,-fondo),p(w,-fondo),p(w,-.276),p(-w,-.276)]]
  b.passages=puertas.map(u=>({a:p(u,1.257),b:p(u,-1.051),width:1.242}))
  b.clearance=2.613
  city.halls.push({name:nombre,x,y,z,cos:Math.cos(a),sin:Math.sin(a),w,d:fondo/2,h:alto,floor:0})
  city.land.solado(x,z,w*2,fondo,a)
  city.addStep(x,z,w*2,fondo+.103,a,y)
  city.addCeiling(x,z,w*2,fondo,a,y+alto-.972)
  for(const u of puertas)city.addCeiling(...p(u,0),2.484,.714,a,y+2.613)
  const parte=(distancia,fn)=>{
    const m=new LandmarkMesh()
    m.at(pose(sala.x,y,sala.z,a),()=>fn(m))
    world.attachLandmark(x,z,m,real?32:17,distancia,.51)
  }
  parte(191,m=>paredes(m,sala))
  yield
  parte(476,m=>armadura(m,city,sala))
  yield
  yield* puestosAngeles(city,sala,parte)
}
