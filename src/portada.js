import { gate } from './goleta-plan.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { paño } from './levante-arquitectura.js'
import { along, distance, mix, offset, pose } from './math.js'
import { M, UP } from './mesh.js'
import { balconadas, molduras, rejeria } from './portada-balcones.js'
import { blanco, cal, crema, cristal, fila, madera, marco } from './portada-luces.js'
import { detalleTorreon, torreon } from './portada-torreon.js'
import { precinct } from './precinct.js'
import { surface } from './suelo.js'

export { bulbs } from './portada-luces.js'

// Portada de 2026 frente a Acebo. La misma sección define las cuatro
// bases, el paso entre ellas, los techos y el encaje en un plano nuevo.
const dintel=4.05,fondo=3.6
const pilares=[[-11.33,3.8],[-4.735,4.19],[4.735,4.19],[11.33,3.8]]

// En la cartografía incluida, la explanada se abre hasta el bisel del
// carril bici. El pavimento sigue su curva y queda bajo la cota de la
// pintura. El plano local ya tiene el paseo enlosado bajo los dinteles.
function umbral(m,{city,y,point:p,a}){
  const carril=[[-14,13.946],[-3.4,26.511],[-1.595,24.293],[.524,22.11],[2.89,20.17],
    [7.32,17.15],[9.8,15.913],[12.03,14.737],[14,13.684]]
  const h=(u,v)=>city.land.base(...p(u,v))-y
  const nivel=-.055,filas=18,fondo=-7
  // El mismo número de vértices en cada columna evita rendijas entre
  // losas de distinta longitud en la rampa junto al carril.
  for(let i=1;i<carril.length;i++){
    const iz=carril[i-1],de=carril[i],n=Math.ceil(distance(iz,de)/2.05)
    for(let k=i===1?0:1;k<=n;k++){
      const [u,hasta]=along(iz,de,k/n)
      for(let j=0;j<=filas;j++){
        const v=mix(fondo,hasta,j/filas)
        const t=m.vertex([u,h(u,v)+nivel,v],UP,0xe3caa5,M.paving,u/4.255,v/4.255)
        if(j && k){
          const anterior=t-filas-1
          m.index(anterior-1,anterior,t)
          m.index(anterior-1,t,t-1)
        }
      }
    }
  }
  surface({city,y,p,a,h},[[-14,fondo],...carril,[14,fondo]],nivel)
}

function cuerpo({m,city,y,point,block,soffit,tree}){
  for(const [x,w] of pilares){
    block(x,0,w,fondo,16.9)
    m.box(x,.291,0,w,1.09,3.182,0xc5a579,M.plaster)
    m.box(x,2.436,0,w-.017,3.233,3.122,crema,M.plaster)
  }
  m.box(0,10.578,0,26.446,12.164,2.664,cal,M.plaster)
  m.box(0,4.277,0,26.46,.454,3.122,crema,M.plaster)
  for(let i=1;i<pilares.length;i++){
    const [u,a]=pilares[i-1],[v,b]=pilares[i]
    const iz=u+a/2,de=v-b/2
    soffit((iz+de)/2,0,de-iz,3.122,dintel)
    city.fixture(point((iz+de)/2,0),y+dintel+.145,i===2?.496:.327)
    for(const s of [-1,1])marco(m,(iz+de)/2,dintel*.5,s*1.601,de-iz+.132,dintel+.125,false)
  }
  for(const s of [-1,1])for(const t of [-1,1]){
    tree(s*14.82,t*4.84,'palm',10.7)
    // El paso lateral atraviesa la fachada en línea recta.
    tree(s*16.84,t*5.43,'lamp',5.38)
  }
  for(const a of [0,Math.PI])m.at(pose(0,0,0,a),()=>{
    for(const [x] of pilares){
      const u=Math.abs(x)<8?x:Math.sign(x)*11.61
      // En el montaje se ve un paño azul bajo una franja lisa granate.
      m.box(u,2.034,1.583,1.962,3.944,.153,madera,M.plaster)
      paño(m,u,1.708,1.674,1.77,3.069,blanco,M.lamp)
      paño(m,u,1.708,1.687,1.646,2.95,cristal,M.window)
      paño(m,u,3.678,1.671,1.866,.6,0xb33027)
      marco(m,u,3.678,1.693,1.886,.625)
    }
    for(const s of [-1,1])for(const u of [3.28,6.42,9.82,13.037]){
      const x=u*s
      m.box(x,10.599,1.378,.383,12.237,.124,crema,M.plaster)
      paño(m,x,2.7,1.57,.383,3.642,0xf2c986)
      for(const d of [-.141,.141]){
        fila(m,x+d,2.673,1.589,.095,3.574)
        fila(m,x+d,10.593,1.457,.095,12.1)
      }
    }
    for(const y of [8.377,12.115,16.394]){
      paño(m,0,y,1.345,25.81,.477,crema)
      for(const s of [-1,1])fila(m,0,y+s*.184,1.358,25.81)
    }
    balconadas(m)
  })
  torreon(m)
}

// En un plano importado, orientar la salida al paseo y comprobar cada
// apoyo sin reservar la calzada que discurre por el hueco del centro.
function where(city){
  const [x,z,a]=gate
  if(city.map.source==='local')return [x,z,1,a]
  const snap=city.net.nearest(x,z,{radius:47,filter:e=>e.road.foot && Math.abs(e.dx)>.73})
  const guesses=[]
  if(snap){
    const dir=Math.atan2(snap.e.dz,snap.e.dx)
    const angle=Math.cos(dir)>0?dir+Math.PI*.5:dir-Math.PI*.5
    for(const t of [0,7,-7,14,-14])guesses.push([...offset([snap.x,snap.z],0,t,angle),angle])
  }
  guesses.push(gate,[x+12,z,a],[x-8,z,a])
  for(const [u,v,yaw] of guesses){
    if(pilares.every(([p,w])=>city.site(...offset([u,v],p,0,yaw),w,fondo,yaw,0)))return [u,v,1,yaw]
  }
}

export function* portada(world){
  const anchor=where(world.city)
  if(!anchor)return
  const [x,z,,a]=anchor
  let base,parcela
  precinct(world,gate,[32,9],[0,0,27,fondo],/feria/i,63,site=>{
    base=pose(x,site.y,z,a)
    if(site.city.survey && x===gate[0] && z===gate[1] && a===gate[2])parcela=site
    cuerpo(site)
  },{anchor,distance:915,light:.19})
  // Los perfiles principales y la silueta se siguen viendo desde Acebo.
  // Los relieves y, por último, los rizos de la forja se cargan al acercarse.
  for(const [dibujar,alcance] of [[molduras,252],[rejeria,105]]){
    yield
    const capa=()=>{
      const m=new LandmarkMesh()
      m.at(base,()=>{
        for(const yaw of [0,Math.PI])m.at(pose(0,0,0,yaw),()=>dibujar(m))
        if(dibujar===molduras){
          detalleTorreon(m)
          if(parcela)umbral(m,parcela)
        }
      })
      world.attachLandmark(x,z,m,28,alcance,.23)
    }
    // Esperar al ajuste de la pendiente de la calle para dibujar el
    // pavimento a la misma cota que pisa el personaje.
    if(dibujar===molduras && parcela && world.aplazados)world.aplazados.push(capa)
    else capa()
  }
}
