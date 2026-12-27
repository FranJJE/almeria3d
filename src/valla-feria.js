import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { along, distance } from './math.js'
import { M } from './mesh.js'

const granate=0x7f3535,pilar=0x622827,zocalo=0xcaad85,blanco=0xffefcf,azul=0x28586d
// Trazado de agosto de 2026. La verja va por dentro del carril bici.
// Las interrupciones coinciden con las calles de paso, los aparcabicis,
// el paso de Goleta y las entradas de la portada y de Zapillo.
const feria=[
  [[2855.04,137],[2858.436,179],[2860.648,202.44]],
  [[2874.75,291.7],[2867.23,298.51],[2864.67,305.99]],
  [[2866.05,319.14],[2869.66,356.72],[2871.99,380.19]],
  [[2874.03,395.73],[2874.559,400.98]],
  [[2875.579,423.65],[2876.147,454.71],[2875.733,468.853],[2872.21,509.51]],
  [[2868.024,525.934],[2861.907,555.215],[2848.216,611.937]]
]
const local=[
  [[2859.67,148.708],[2860,201.75]],
  [[2869.21,255.788],[2859.646,280.78],[2859.018,357.21]],
  [[2858.821,373.883],[2857.816,447.71],[2857.07,494.01]],
  [[2856.732,508.821],[2855.715,563.717],[2853.629,638.74]]
]

// La junta entre tramos se resuelve en el poste. El perfil del murete,
// las pletinas y los barrotes siguen juntos los cambios de rasante.
function verja(site,largo,primero){
  const {m,h,on,rect,rng}=site
  rect(0,0,largo,.38,2.218)
  const n=Math.ceil(largo/3.116)
  for(let i=0;i<=n;i++){
    const u=largo*(i/n-.5),y=h(u,0)
    if(i || primero)m.box(u,y+1.141,0,.117,2.216,.127,pilar,M.metal)
    if(i===n)continue
    const v=largo*((i+1)/n-.5)
    const tira=(a,b,d,c,mat,rep=1)=>{
      m.quad(on(u,d,a),on(v,d,a),on(v,d,b),on(u,d,b),c,mat,[0,0,rep,1])
    }
    for(const s of [-1,1])tira(-.417,.233,.189*s,zocalo,M.stone)
    m.quad(on(u,.189,.233),on(v,.189,.233),on(v,-.189,.233),on(u,-.189,.233),blanco,M.stone)
    tira(.221,2.201,0,granate,M.rail,(v-u)/1.039)
    for(const a of [.306,1.956])tira(a,a+.061,.012,pilar,M.metal)
    if(i%4!==1){
      const x=(u+v)/2
      m.ellipsoid(x,h(x,-.78)+.327,-.78,.974,.657+rng()*.52,.643,i%3?0x396739:0x568139,M.grass,7,4)
    }
  }
}

function entrada(site,norte,sur){
  const {m,at,prop,city,p,y}=site
  for(const [s,nombre] of [[1,norte],[-1,sur]]){
    at(0,0,s===1?0:Math.PI,()=>{
      m.box(0,2.72,.078,3.682,.886,.161,azul,M.metal)
      letters(m,nombre,[0,2.72,.174],[1,0],3.382,.458,blanco,null,M.backlit)
      m.box(0,3.139,.203,3.656,.055,.121,blanco,M.lamp)
    })
    prop(s*1.697,0,.084,3.172)
    at(s*1.697,0,0,()=>m.box(0,1.461,0,.128,3.227,.133,pilar,M.metal))
  }
  city.fixture(p(0,.348),y+3.226,.39)
}

export function* vallaFeria(world){
  const {city}=world
  for(const fila of city.survey?feria:local){
    // Comprobar la poligonal antes de crear sus sólidos. Dos tramos
    // contiguos comparten un poste y se tocan al cambiar de dirección.
    const tramos=[]
    for(let i=1;i<fila.length;i++){
      const a=fila[i-1],b=fila[i],giro=Math.atan2(b[1]-a[1],b[0]-a[0])
      const [x,z]=along(a,b,.5),largo=distance(a,b)
      if(!city.site(x,z,largo,.394,giro,0))continue
      tramos.push({i,origen:[x,z,giro],largo})
    }
    let anterior
    for(const {i,origen,largo} of tramos){
      forecourt(world,origen,site=>verja(site,largo,anterior!==i-1),largo/2+2.6,279)
      anterior=i
    }
    yield
  }
  const accesos=city.survey?[[2876,421.45,1.56,'FERIA INFANTIL'],
    [2872.421,511.9,1.693,'FERIA INFANTIL'],[2847.421,614.42,1.804,'FERIA · ZAPILLO']]:
    [[2859,359.59,1.579,'FERIA INFANTIL']]
  for(const [x,z,a,nombre] of accesos){
    if(city.site(x,z,3.747,.224,a,0))
      forecourt(world,[x,z,a],site=>entrada(site,nombre,'ÁRBOL DEL PARAÍSO'),4,207)
  }
}
