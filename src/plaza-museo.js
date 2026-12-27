import { M, tint } from './mesh.js'
import { mix, pose, smooth, TAU } from './math.js'
import { letters } from './lettering.js'
import { districtView } from './parcelas.js'
import { vistaBarrio } from './vistas-barrio.js'
import { districtRooms } from './rooms.js'
import { connectStreet, walkingPath } from './paseos.js'
import { plaza } from './plazas.js'
import { paving, ribbon, surface } from './suelo.js'
import { flag } from './brisa.js'

const gris=0xc9c6bb,blanco=0xfffaeb,sol=0xf5ebd9,aceroOscuro=0x41494b
const banco={family:'prefabricado',paint:0x9f988c}
const marco=(site,h)=>({...site,h,on:(u,v,t=0)=>[u,h(u,v)+t,v]})
const rectangulo=(l,r,b,t)=>[[l,b],[r,b],[r,t],[l,t]]

function paseo(site){
  const {h:base,city}=site,real=city.survey
  const patio=real?
    marco(site,(u,v)=>mix(.132,base(u,v)+.016,smooth(19.51,mix(46.13,32.36,smooth(7,13.49,u)),v))):
    marco(site,(u,v)=>base(u,v)+.055)
  const l=real?-12.69:-7.822,r=real?13.84:7.296,v=real?46.211:13.193
  const borde=real?[[l,-.05],[11.3,-.05],[11.3,4.132],[18.209,4.132],[18.209,19.5],
    [r,19.5],[r,v],[l,v]]:rectangulo(l,r,0,v)
  paving(patio,borde,sol,M.marble,0,3.83,[],1.313)
  surface(patio,borde,0)
  // Los tramos horizontales continúan la modulación de los alcorques
  // incluso en la parte inclinada hacia el carril bici de Hermanos Pinzón.
  for(let z=1.026;z<v;z+=1.027){
    ribbon(patio,[[l,z],[real && z>4.14 && z<19.5?18.16:r,z]],.022,0xbeb39f,M.granito,.012)
  }
  for(let x=real?-12.46:-6.3;x<r;x+=real?3.115:2.1)
    ribbon(patio,[[x,0],[x,v]],.031,0xc3b7a5,M.marble,.014)
  return patio
}

// La traza peatonal cartografiada en Azorín coincide con el centro de
// la escalera. Ambas tapas siguen las cotas reales de las dos aceras.
function escalera(site,patio){
  const {m,a,p,h,rect,city}=site
  const l=13.769,r=18.136,d=(27.695-19.5)/6,piso=-.6
  for(let i=0;i<6;i++){
    const z=19.5+d*(i+.5),y=.132-(i+1)*.122,u=(l+r)/2
    m.box(u,y-.423,z,r-l,.846,d,0xaaa79d,M.granito)
    m.floor(u,y+.004,z,r-l,d-.038,0xdedbcf,M.granito)
    m.floor(u,y+.008,z+d/2-.073,r-l,.052,0x777268,M.metal)
    for(const x of [l+.157,r-.157])m.box(x,y+.122,z,.058,.094,.172,0xffe6bc,M.lamp)
    city.addStep(...p(u,z),r-l,d+.001,a,site.y+y)
  }
  const bajo=marco(site,(u,v)=>mix(piso,h(u,v)+.017,smooth(27.695,32.6,v)))
  const pie=rectangulo(l,r,27.694,32.62)
  paving(bajo,pie,gris,M.granito,0,3,[],.973)
  surface(bajo,pie,0)
  // Muros de contención. A la derecha asoma un pretil por encima de
  // la plaza y al otro lado queda la acera que desciende hacia Ronda.
  for(const x of [l,r]){
    const v0=x===l?19.5:4.15,n=Math.ceil((32.56-v0)/1.07)
    const alto=v=>x===l?patio.h(x,v)+.073:mix(.679,bajo.h(x,v)+.08,smooth(17,32.61,v))
    for(let i=0;i<n;i++){
      const v=v0+(32.56-v0)*i/n,z=v0+(32.56-v0)*(i+1)/n,y=alto(v),t=alto(z)
      for(const s of [-1,1]){
        const u=x+s*.136
        m.quad([u,-2.36,v],[u,-2.36,z],[u,t,z],[u,y,v],gris,M.granito,undefined,[s,0,0])
      }
      m.quad([x-.135,y,v],[x+.135,y,v],[x+.135,t,z],[x-.135,t,z],sol,M.marble,undefined,[0,1,0])
      if(i===n-1)m.box(x,t-1.024,z,.272,2.046,.028,gris,M.plaster)
      if(!i)m.box(x,y-.371,v,.272,.741,.023,gris,M.plaster)
    }
    rect(x,(v0+32.56)/2,.271,32.56-v0,2.784)
  }
}

function palmeral(site){
  const {city,m,on,rect}=site,real=city.survey
  const matriz=real?[-9.346,-3.115,3.115,9.346]:[-6.337,-3.141,3.346,6.422]
  for(const x of matriz){
    const l=real?1.047:.647
    for(const v of (real?[19.263,25.462,31.651,37.83]:[7.93,11.917])){
      const grava=rectangulo(x-l,x+l,v-l,v+l)
      paving(site,grava,0xfffdf3,M.granito,.026,1.43)
      ribbon(site,grava,.067,gris,M.ashlar,.037,true)
      const palma=site.tree(x,v,'palm',(real?8.21:6.62)+site.rng()*2.148,site.rng()*TAU)
      if(!palma)continue
      // Aro bajo de riego, sin resalto en la ruta entre las hileras.
      const aro=Array.from({length:12},(_,k)=>[x+l*.486*Math.sin(k*TAU/12),v+l*.486*Math.cos(k*TAU/12)])
      ribbon(site,aro,.038,0x62574a,M.metal,.04,true)
    }
  }
  const bancos=real?[[-7.312,22.905,.073],[7.165,22.913,-.071],[-6.14,34.747,-.109],[6.79,34.747,.194]]:
    [[-4.431,9.91,.123],[4.808,9.879,-.229]]
  for(const [u,v,giro] of bancos){
    const b=site.tree(u,v,'bench',.518,giro)
    if(b)b.finish=banco
  }
  if(real){
    // Se conservan el banco de barrio, su orientación y la llegada por nombre.
    const b=city.prop('bench',706.9,133.35,1.617,.469,.528)
    b.finish=banco
  }
  const colores=[0xc83f72,0xd44227,0x1385b0,0x97b51f,0xe9b215]
  for(let i=0;i<5;i++){
    const u=real?-10.918+i*4.651:-5.941+i*2.636,v=real?10.727:4.693
    const lado=real?1.274:.91,giro=.052*Math.sin(3.64*i+.27)
    m.at(pose(...on(u,v),giro),()=>{
      const c=colores[i]
      m.box(0,lado/2,0,lado,lado,lado,c,M.plaster)
      for(const d of [0,Math.PI/2,Math.PI,Math.PI*1.5]){
        m.at(pose(0,lado/2,0,d),()=>letters(m,'MUSEO'[i],[0,0,lado/2+.011],[1.458,0],lado*.956,lado*.922,blanco))
      }
    })
    rect(u,v,lado,lado,lado,giro)
  }
  for(const [i,tela] of [[0x16814d,blanco,0x16814d],[0xc21d2f,0xf7c21a,0xc21d2f],[0x1e4294]].entries()){
    const x=real?-11.744:-7.171,z=(real?14.104:5.767)+(real?1.82:1.415)*i,alto=real?7.34:5.71
    m.at(pose(...on(x,z),-1.19),()=>{
      m.post(0,-.116,0,alto,.061,0x939a96,M.metal,9,.04)
      m.post(0,-.062,0,.285,.146,gris,M.metal,10)
      flag(m,0,alto-.187,0,real?1.667:1.272,real?1.024:.779,tela,{stripe:i===1?.25:1/3,stars:i===2})
    })
    site.prop(x,z,.113,alto)
  }
}

function verja(site,x,a,b){
  const {m,rect,h}=site
  const n=Math.ceil((b-a)/2.64)
  for(let j=0;j<=n;j++){
    const v=a+(b-a)*j/n,t=h(x,v)
    m.box(x,t+1.316,v,.142,3.046,.124,gris,M.metal)
    if(!j)continue
    const z=v-(b-a)/n,y=h(x,z)
    for(const alto of [.132,2.73])
      m.tube([x,y+alto,z],[x,t+alto,v],.082,.082,gris,M.metal,4,false)
    m.quad([x,y+.16,z],[x,t+.16,v],[x,t+2.712,v],[x,y+2.712,z],0xc2c3b9,M.rejilla,[0,0,26,29],[1,0,0])
  }
  rect(x,(a+b)/2,.152,b-a,2.84)
}

function jardin(site){
  const {city,h,p}=site
  const contorno=[[-28.691,-47.506],[-11.342,-47.506],[-11.342,0],[-13.244,0],[-13.244,22.99],
    [-26.883,22.554],[-28.691,21.127]]
  const suelo=marco(site,(u,v)=>h(u,v)+.049)
  paving(suelo,contorno,0xe9e3d4,M.granito,0,3.07,[],1.32)
  surface(suelo,contorno,0)
  // Se completan las dos hileras ya dibujadas a tresbolillo en el mapa.
  // El tronco de cada árbol existente se conserva en sus coordenadas.
  for(const x of [-14.954,-19.142])for(let i=0;i<6;i++){
    const z=-44.421+i*9.441,[u,v]=p(x,z)
    let palma=city.obstacles.cell(u,v).find(o=>o.type==='tree' && Math.hypot(u-o.x,v-o.z)<.27)
    if(palma)palma.type='palm'
    else palma=site.tree(x,z,'palm',7.211+site.rng()*2.97)
    if(palma)palma.y=site.y+suelo.h(x,z)
  }
  for(const x of [-24.267,-26.91])ribbon(suelo,[[x,-47.352],[x,19.476]],.095,gris,M.marble,.018)
  for(const v of [-40,-26,-12,6])ribbon(suelo,[[-28.531,v],[-11.62,v]],.079,gris,M.marble,.024)
  for(const [u,v] of [[-21.87,-21.324],[-21.853,-2.382],[-21.927,12.95]]){
    const asiento=site.tree(u,v,'bench',.501,-1.565)
    if(asiento)asiento.finish=banco
  }
  for(const [a,b] of [[-45.324,-32.157],[-28.713,-13.451],[-7.319,7.236]]){
    const x=-22.071
    ribbon(suelo,[[x,a],[x,b]],.467,gris,M.ashlar,.024,false,.376)
    site.rect(x,(a+b)/2,.467,b-a,.421)
  }
  verja(site,-13.21,4.355,10.369)
  verja(site,-13.21,13.832,22.993)
  for(const z of [-38.315,-8.591,16.297])site.tree(-29.963,z,'lamp',6.475)
}

function ronda(site){
  const {m,h,rect,soffit}=site
  const piso=marco(site,(u,v)=>h(u,v)+.047)
  const borde=rectangulo(-29.013,25.718,-57.281,-47.506)
  paving(piso,borde,0xe1d6c6,M.paving,0,3,[],1.244)
  surface(piso,borde,0)
  // El muro alto lleva la inscripción de Ronda. El corte en la parte
  // baja permite ver el patio retranqueado y el testero de la biblioteca.
  const v=-53.336
  m.box(-15.251,.113,v,20.678,4.913,.376,gris,M.plaster)
  m.box(-15.25,1.036,v-.203,20.624,2.251,.054,0xf1ebda,M.marble)
  letters(m,'M U S E O   A R Q U E O L Ó G I C O',[-15.026,1.125,v-.254],[-1,0],18.851,1.164,aceroOscuro)
  rect(-15.251,v,20.68,.383,4.939)
  m.box(7.378,-1.016,v,24.603,2.812,.392,gris,M.plaster)
  rect(7.378,v,24.603,.407,2.767)
  m.box(16.989,.835,-50.359,5.796,6.854,5.817,gris,M.plaster)
  rect(16.99,-50.359,5.799,5.817,7.473)
  m.box(2.121,3.642,-48.636,24.777,1.251,2.373,gris,M.plaster)
  m.box(11.929,3.642,-49.924,5.434,1.252,6.622,gris,M.plaster)
  soffit(2.121,-48.635,24.77,2.37,3.014)
  soffit(11.929,-49.924,5.43,6.62,3.014)
  // Protecciones bajas de la acera, interrumpidas en los pasos y en
  // la bahía de aparcamiento situada frente al rótulo de la biblioteca.
  for(const [x,n] of [[-25.023,2],[-14.146,6],[5.982,5]]){
    const z=-57.186,paso=2.257
    for(let i=0;i<n;i++){
      const u=x+paso*i,t=h(u,z),q=u+paso-.114,y=h(q,z)
      for(const v of [.176,.943])m.tube([u,t+v,z],[q,y+v,z],.029,.029,0x354948,M.metal,6,false)
      for(let j=0;j<=9;j++){
        const a=j/9
        m.post(mix(u,q,a),mix(t,y,a)+(j%9?.166:-.087),z,j%9?.771:1.04,j%9?.012:.031,0x354948,M.metal,5)
      }
    }
    rect(x+n*paso*.5,z,n*paso,.088,.954)
  }
  for(const x of [-26.642,22.896])site.tree(x,-56.33,'lamp',7.454)
  for(let i=0;i<7;i++){
    const x=-5.794+i*1.514
    m.ellipsoid(x,.624,-52.684,.96,.433,.53,tint(0x46673a,.87+site.rng()*.24),M.grass,7,4)
  }
}

// Las llegadas desde el coche acaban en Hermanos Pinzón. A pie se puede
// continuar por la escalera o por el jardín sin volver al coche.
function atajos(p,principal,plaza,sala,ruta,ronda){
  const enlazar=(desde,hasta,...tramo)=>{
    if(!hasta.streetWalk)return
    const camino=walkingPath(desde.access)
    camino.leg('Plaza del Museo',...tramo,hasta.access)
    camino.leadIn=hasta.streetWalk.leadIn
    hasta.streetWalk.leadIn=camino
  }
  const ambos=(a,b,...puntos)=>{
    enlazar(a,b,...puntos)
    enlazar(b,a,...puntos.reverse())
  }
  enlazar(sala,principal,...ruta.slice(1).reverse())
  if(!ronda){
    ambos(plaza,sala,p(5.748,2.937))
    enlazar(plaza,principal,p(5.748,6.443),p(.417,6.443))
    return
  }
  const escalera=[p(15.91,17.844),p(10.569,14.889),p(5.436,14.029)]
  ambos(plaza,sala,...escalera)
  ambos(plaza,principal,...escalera,p(.85,14.532),p(-5.71,17.775))
  // La acera de enfrente enlaza con la de la biblioteca por el paso
  // junto a Doctor Ferrán. La entrada del jardín respeta los dos muretes.
  const jardin=[p(-8.725,-73.497),p(-16.53,-73.402),p(-25.174,-73.368),
    p(-29.991,-73.294),p(-29.991,-55.296),p(-27.827,-55.296),p(-27.88,-50.234),
    p(-25.01,-50.12),p(-25.018,9.992),p(-21.413,9.992),p(-15.839,12.569),p(-9.314,12.528)]
  ambos(ronda,sala,...jardin,p(.85,13.674),p(.85,8.314))
  ambos(ronda,principal,...jardin,p(-5.71,17.775))
  ambos(ronda,plaza,...jardin,p(.85,13.674),...escalera.reverse())
}

function llegadas({city,p}){
  const real=city.survey,room=city.rooms.get(districtRooms.museum)
  const acceso=real?p(-5.784,23.517):p(.179,9.925),frente=real?p(4.062,.763):p(1.37,.477)
  const carAccess=real?p(.931,55.611):p(-.774,17.584)
  const barrio='Altamira'
  districtView(city,barrio,room.name,acceso,frente,real?-.218:-.34,{
    roomId:room.id,carAccess,continueOnFoot:true,aliases:'arqueología arqueológico nube de Siret Los Millares El Argar'})
  const principal=city.districtViews?.get(barrio)
  if(!principal)return
  const camino=real?[p(.935,48.421),p(.935,28.764),p(-5.784,28.764)]:[p(-.725,14.517)]
  connectStreet(city,principal,...camino)
  const accesoSala={description:room.name,access:room.doors[0].slice(0,2)}
  const ruta=real?[acceso,p(-5.71,17.775),p(.85,14.532),p(.85,8.314)]:[acceso,p(.341,6.332),p(.379,3.593)]
  connectStreet(city,accesoSala,...camino,...ruta)
  Object.assign(room,{carAccess,streetWalk:accesoSala.streetWalk,continueOnFoot:true,
    aliases:'Nube de Siret columna estratigráfica Los Millares El Argar'})
  const vista={key:'PlazaMuseo',description:'Museo de Almería · Plaza de acceso',
    nombres:['Museo de Almería','Museo Arqueológico de Almería','Museo arqueológico','Plaza del Museo'],
    aliases:['Altamira','Palmeras','Arqueología','Carretera de Ronda 91'],
    access:real?p(15.657,23.541):p(5.748,4.172),face:real?p(8.371,.714):p(-2.047,-.136),
    pitch:real?-.238:-.25,hour:16.173,continueOnFoot:true,carAccess:real?p(15.929,56.093):carAccess}
  connectStreet(city,vista,...(real?[p(15.952,47.631),p(15.957,27.695)]:[...camino,acceso,p(.417,6.443),p(5.748,6.443)]))
  const carretera=real && {key:'RondaMuseo',description:'Museo Arqueológico · Carretera de Ronda',
    nombres:['Museo de Almería en Ronda','Fachada del Museo Arqueológico'],
    aliases:['Biblioteca','Museo de Almería','Ronda 91','Azorín','Doctor Ferrán'],
    access:p(-6.473,-72.557),face:p(-4.774,-48.023),pitch:-.229,hour:10.177,carAccess:p(-6.641,-64.526),continueOnFoot:true}
  if(carretera){
    city.net.assignCrossings([p(-29.991,-64.452)])
    connectStreet(city,carretera,p(-6.641,-71.226))
  }
  atajos(p,principal,vista,accesoSala,ruta,carretera)
  vistaBarrio(city,barrio,vista)
  if(carretera)vistaBarrio(city,barrio,carretera)
}

export function* plazaMuseo(world,origen){
  const plan=world.city.survey?{real:origen}:{local:origen}
  const sitio=plaza(world,plan,site=>{
    const patio=paseo(site)
    if(site.city.survey)escalera(site,patio)
    palmeral(patio)
  },54,419)
  yield
  if(sitio.city.survey){
    plaza(world,plan,jardin,64,352)
    yield
    plaza(world,plan,ronda,71,431)
    yield
  }
  llegadas(sitio)
  yield
}
