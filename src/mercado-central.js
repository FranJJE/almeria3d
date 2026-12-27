import { prism, frontage } from './facade.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { letters } from './lettering.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'
import { connectStreet } from './paseos.js'
import { armadura, lateralMercado } from './estructura-mercado.js'
import { copa, vanoPortada } from './portada-mercado.js'
import { islasMercado } from './puestos-mercado.js'
import { bancadas, mesasMercado } from './bancadas-mercado.js'
import { accesosMercado, planta } from './accesos-mercado.js'

// Frente oeste a Aguilar de Campoo. El eje corto prolonga el paso de
// Martínez de Castro hasta Juan Leal. En García Alix la puerta queda
// retranqueada entre los dos cuerpos con chaflán del extremo de levante.
export const mercado=[121.93,-38.143,-.124]
const hierro=0x304846,zinc=0x72827e,sillar=0xeed4a9
const centros=[-26.381,-19.814,-13.247,-6.68,6.68,13.247,19.814,26.381]

// Un chaflán algo mayor del lado de Orberá deja pasar bajo el voladizo
// de la floristería fuera de la rampa. La última crujía acaba en él.
const chaflan=s=>s<0?1.406:0
const finLevante=s=>32.358-chaflan(s)

function levante(m,volumen){
  for(const s of [-1,1]){
    const p=[[31.628,2.218],[36.134,2.218],[36.134,15.752-chaflan(s)],[finLevante(s),19.416],[30.872,19.416],[31.628,17.738]]
      .map(([u,v])=>[u,s*v])
    volumen(p,6.221)
    prism(m,p,-.96,6.216,0xd19378,M.brick,0x71817e)
    for(const i of [1,2]){
      const [a,b]=s>0?[p[i+1],p[i]]:[p[i],p[i+1]]
      frontage(m,a,b,w=>{
        const n=i===1?3:1,d=w/n
        m.box(0,.451,.023,w,1.868,.387,0xcca689,M.ashlar)
        for(let j=0;j<n;j++)m.at(pose(w*((j+.5)/n-.5),0,0),()=>{
          for(const s of [-1,1]){
            m.box(s*(d*.5-.146),3.668,.079,.293,4.822,.274,sillar,M.marble)
            for(const h of [1.357,5.483])m.box(s*(d*.5-.146),h,.116,.417,.337,.332,sillar,M.ashlar)
          }
          if(j===(s>0?2:0) && i===1){
            m.tube([0,3.642,.017],[0,3.642,.181],.754,.751,sillar,M.marble,16)
            m.tube([0,3.642,.181],[0,3.642,.21],.475,.475,0x555153,M.metal,16)
            for(let k=-3;k<=3;k++)m.box(0,3.642+k*.107,.226,.921-.034*k*k,.033,.049,zinc,M.metal)
          }else{
            m.box(0,3.371,.048,1.207,1.965,.083,0x494848,M.shutter)
            m.box(0,2.389,.127,1.609,.167,.388,sillar,M.marble)
            for(const s of [-1,1]){
              m.box(s*.645,3.491,.111,.169,2.156,.264,sillar,M.marble)
              m.tube([0,4.83,.204],[s*.843,4.376,.204],.091,.091,sillar,M.marble,5)
            }
          }
        })
        for(const h of [1.332,5.622,6.171])m.box(0,h,.067,w+.164,.226,.574,sillar,M.marble)
      })
    }
    m.box(33.815,3.012,2.217*s,4.532,6.182,.169,sillar,M.ashlar)
    for(let i=0;i<5;i++)m.box(32.124+.868*i,1.906,2.096*s,.136,4.032,.174,0xbda381,M.ashlar)
    m.box(35.973,3.039,2.375*s,.596,6.366,.624,sillar,M.ashlar)
    for(const h of [.81,4.983,6.14])m.box(35.978,h,2.375*s,.724,.218,.776,zinc,M.metal)
    for(const z of [2.523,9.174,15.389-chaflan(s)])copa(m,35.88,6.278,z*s)
  }
  m.box(34.15,4.096,0,4.2,.149,4.838,hierro,M.metal)
  m.box(34.15,3.996,0,3.132,.073,.193,0xffedc2,M.lamp)
  m.box(36.236,4.237,0,.131,.638,4.576,hierro,M.metal)
  letters(m,'MERCADO CENTRAL',[36.317,4.263,0],[0,-1],4.039,.543,0xfff0cf)
  for(const s of [-1,1]){
    m.tube([35.733,4.494,s*2.087],[35.733,5.847,s*.959],.077,.077,hierro,M.metal,5)
    m.box(35.733,5.093,s*2.064,.285,1.812,.162,hierro,M.metal)
  }
  m.box(35.733,5.918,0,.293,.177,4.646,hierro,M.metal)
  for(let i=-6;i<=6;i++)m.box(35.733,5.243,i*.304,.119,1.299,.053,hierro,M.metal)
  // El testero y el dintel son de vidrio. Se conserva el vano central
  // y el paso de un lado al otro por debajo de la marquesina.
  m.box(31.771,5.188,0,.15,2.427,4.655,0x56716d,M.glass)
  m.box(31.76,8.094,0,.27,3.592,16.243,0x657e80,M.glass)
  for(let j=0;j<14;j++)m.box(31.912,8.056+j*.124,0,.183,.092,15.897,0xbabeba,M.metal)
  for(let i=-5;i<=5;i++)m.box(31.896,8.094,i*1.592,.17,3.634,.132,hierro,M.metal)
  for(const h of [6.358,8.813,9.803])m.box(31.886,h,0,.262,.166,16.509,hierro,M.metal)
  for(const s of [-1,1])m.tri([31.721,7.877,8*s],[31.721,6.164,8*s],[31.721,6.164,19.388*s],zinc,M.metal)
}

function envolvente(m,frente,rect,volumen){
  // El borde sigue los cuatro chaflanes. La losa no vuela sobre la
  // floristería de la Rambla ni sobre el pie de la rampa de García Alix.
  const borde=[[-36.151,-17.024],[-34.029,-19.49],[finLevante(-1),-19.49],[35.798,-14.346],
    [35.798,-2.16],[31.512,-2.16],[31.512,2.16],[35.798,2.16],[35.798,15.752],[finLevante(1),19.491],[-34.029,19.491],[-36.151,17.114]]
  m.polygon(borde,planta,0x939597,M.marble,1.53)
  for(const s of [-1,1]){
    m.floor(0,planta+.011,s*2.965,68.42,.206,0x858785,M.marble)
    m.floor(s*2.975,planta+.013,0,.216,37.83,0x858785,M.marble)
  }
  m.at(pose(-35.24,0,0,Math.PI/2),()=>frente(m,true))
  for(const s of [-1,1]){
    rect(-35.18,s*9.564,2.123,13.114,9.37)
    rect(-35.104,s*2.781,.977,.452,4.153)
    const p=[[-33.459,15.91],[-36.39,15.91],[-36.39,17.114],[-34.029,19.418],[-33.459,19.418]]
      .map(([u,v])=>[u,s*v])
    volumen(p,8.305)
    prism(m,p,-.812,8.305,sillar,M.ashlar,0x71817e)
    for(const h of [1.394,7.141,7.377,8.161,8.333])
      m.box(-36.317,h,s*16.491,.579,h===7.141 || h===8.161?.239:.132,1.385,sillar,M.ashlar)
    const [a,b]=s>0?[p[2],p[3]]:[p[3],p[2]]
    frontage(m,a,b,w=>vanoPortada(m,w))
    m.at(pose(0,0,s*19.338,s===1?0:Math.PI),()=>lateralMercado(m,s,rect,finLevante(s)))
  }
  levante(m,volumen)
}

function puestos(site){
  const {m,city,p,y,a,rect}=site
  // Dos hileras de cuatro puestos por cada mitad del mercado.
  // El hueco en el centro deja expedito el pasillo transversal.
  const fila=5.017
  m.at(pose(0,planta,0,Math.PI/2),()=>islasMercado(m,fila,centros))
  for(const s of [-1,1])for(const [i,v] of centros.entries()){
    rect(-v,s*fila,5.617,3.254,4.16)
    const [x,z]=p(-v+Math.sin(i*2.7)*1.58,s*(fila+.572))
    city.vendors.push({x,y:y+planta,z,yaw:a+(s>0?0:Math.PI),style:1+(i+(s===1?3:0))%7,phase:i+s,gait:0,speed:0})
  }
}

export function* mercadoCentral(world,frente){
  const {city}=world,[x,z,a]=mercado
  const p=(u,v)=>offset(mercado,u,v,a)
  const rect=(u,v,w,d,h,giro=0)=>city.solid(...p(u,v),w,d,a+giro,h)
  const volumen=(puntos,h)=>city.solidShape(puntos.map(q=>p(...q)),h)
  const y=city.land.platform(x,z,36.1,19.554,a,4.732,city.land.base(...p(-35,0)))
  city.halls.push({name:'Mercado Central',x,y,z,cos:Math.cos(a),sin:Math.sin(a),w:35.905,d:19.424,h:9.785,floor:planta})
  const puerta=city.entrances.get(14)
  Object.assign(puerta,{p:[x,z],face:p(-35.24,-2.295),access:p(-48.378,-2.537),pitch:-.293,
    description:'Calle Aguilar de Campoo'})
  // El último tramo se separa del eje de la calle para llegar a la
  // puerta desde el lado de la joyería, también al bajar del coche.
  connectStreet(city,puerta)
  const tramo=(distancia,fn)=>{
    const m=new LandmarkMesh()
    m.at(pose(x,y,z,a),()=>fn(m))
    world.attachLandmark(x,z,m,46,distancia,.68,distancia>150)
  }
  tramo(1157,m=>envolvente(m,frente,rect,volumen))
  yield
  tramo(215,m=>accesosMercado({city,m,p,y,a,rect}))
  yield
  tramo(1157,m=>armadura(m,rect))
  yield
  const sitio=m=>({m,city,p,y,a,rect})
  tramo(113,m=>puestos(sitio(m)))
  yield
  for(const s of [-1,1]){
    tramo(113,m=>bancadas(sitio(m),s,centros))
    yield
  }
  tramo(113,m=>mesasMercado(sitio(m)))
  yield
}
