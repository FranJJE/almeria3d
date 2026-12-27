import { places } from './almeria.js'
import { fitMesh } from './architecture.js'
import { footAccess, linkFootpaths } from './enlaces-pie.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { nearest, offset, pose } from './math.js'
import { connectStreet, walkingPath } from './paseos.js'
import { vistaBarrio } from './vistas-barrio.js'
import { entrance, fitPlot } from './plots.js'
import { casa, planta } from './cortijo-casa.js'
import { jardin } from './cortijo-jardin.js'
import { porton, umbral } from './cortijo-portada.js'
import { recibidor } from './cortijo-salon.js'

// La fachada del mirador es casi perpendicular a la calle Egipto. El portal
// da a Camino Romero, al otro lado de la finca, a 50 grados de la casa.
// En el plano local el camino ya dibujado entra por el sur del jardín.
function* paseos({city,p,real,puerta},sala){
  const q=(x,z)=>p(...puerta(x,z)),calle=q(0,.73)
  const carAccess=real?q(6.7,4.76):places[18].carAccess
  const vista={...places[18],description:'Jardín de la Casa del Cine',carAccess,
    access:real?p(-1.85,20.56):p(3.2,22),face:real?p(-2.2,-2.46):p(3.2,-2.46),
    pitch:real?-.157:-.181,roadside:real?[...q(-2.51,-.45),-.013]:[...q(-11.29,-4.2),-.048],
    continueOnFoot:true}
  const interior={description:'Porche del Cortijo Romero',access:sala.doors[0].slice(0,2)}
  const tramo=real?[calle,q(0,-2.96),p(13.45,.42)]:[calle,p(3.2,22)]
  const escalera=p(real?7.25:3.2,-.462),pie=p(real?7.25:3.2,5.26)
  connectStreet(city,vista,...tramo,...(real?[p(10.82,4.2)]:[]))
  connectStreet(city,interior,...tramo,...(real?[escalera,p(3.2,-.462)]:[pie,escalera]))
  Object.assign(sala,{carAccess,streetWalk:interior.streetWalk,continueOnFoot:true})
  city.entrances.set(18,vista)
  const senda='Jardín del Cortijo Romero',cruce=(x,z)=>nearest(x,z,calle,q(0,8)).d<1.77
  const primera=p(-13.8,2.4),galeria=p(-20.8,6.42),ultima=p(-20.8,13.3)
  const curva=p(-17.8,14.94),cruceFlores=p(-3.64,5.26),fuente=p(-9.6,11.4)
  const camino=walkingPath(primera)
  camino.leg('Pérgolas',galeria,ultima,p(-20.8,14.77),curva)
  camino.leg('Palmera',p(-9.6,16.8),fuente)
  camino.leg('Fuente',p(-11.23,7.5),p(-11.08,5.73),p(-10.27,5.25),p(-9.08,4.9),p(-6.72,5.64),cruceFlores)
  camino.leg('Porche',pie,escalera,p(3.2,-.462),interior.access)
  const ruta={points:camino.points,edges:camino.edges,activity:'PaseoRomero',
    from:'Pérgolas del Cortijo Romero',to:'Casa del Cine',
    hint:'Pasa bajo las pérgolas y rodea la fuente. Sube al porche y entra por la puerta del salón',
    aliases:'Villa Blanca Villablanca Camino Romero jardín cine Santa Isabel'}
  const cartel=q(-3.42,1.63)
  const conexiones=[
    [senda,calle,cartel],
    [senda,cruceFlores,p(-3.64,14.4),p(-7.88,17.4),curva],
    [senda,cruceFlores,p(-6.62,2.4),primera]
  ]
  if(real)conexiones.push([senda,vista.access,p(-5.4,25.1),p(-6.7,28.33),p(-8.2,28.46),p(-15.27,26.83),p(-24.4,23.53)],
    [senda,tramo[1],sala.doors[1].slice(0,2)])
  yield* linkFootpaths(city,[ruta],conexiones,[vista.streetWalk,interior.streetWalk],cruce)
  yield
  // Desde el coche la red arranca junto a la cancela. El GPS también
  // debe cubrir la acera desde la que se baja y la vuelta a la calle.
  const parada=real?carAccess:[2047.19,-1256.88]
  const acera=real?q(6.7,1.05):cartel
  const llegar=(via,hastaCartel=false)=>{
    // Desde Camino Romero se baja junto a la verja de poniente.
    // En el plano local se llega por el lado del cartel.
    const previo=walkingPath(parada)
    previo.leg(real?'Camino Romero':senda,acera)
    if(real || !hastaCartel)previo.leg(senda,...via.points.slice(real?1:0))
    return {...via,leadIn:previo}
  }
  vista.streetWalk=llegar(vista.streetWalk)
  sala.streetWalk=llegar(interior.streetWalk)
  const ver=(key,description,access,face,pitch,hour,parkWalk)=>{
    const via=footAccess(city,{access,district:true})
    if(!via)return
    vistaBarrio(city,'La Loma',{key,description,access,face,pitch,hour,carAccess,parkWalk,
      aliases:'Casa del Cine Cortijo Romero Villa Blanca Villablanca',streetWalk:llegar(via,access===cartel),continueOnFoot:true})
  }
  ver('PergolaCine','Pérgolas del Cortijo Romero',primera,galeria,-.081,12.41,ruta)
  ver('FuenteCine','Fuente de la Casa del Cine',fuente,p(-9.06,6.89),.149,16.34)
  ver('PorcheCine','Porche de la Casa del Cine',interior.access,p(-6.64,-.39),-.085,17.23,ruta)
  ver('PortadaCine','Entrada a la Casa del Cine',cartel,q(-2.87,-.33),-.068,13.68)
  ver('JardinCine','La Casa del Cine al anochecer',curva,p(-2.2,-2.46),-.129,20.78)
  if(real)ver('EstanqueCine','Estanque del Cortijo Romero',p(-6.7,28.33),p(-22.8,27.28),.144,18.3)
}

export function* villa(world){
  const {city}=world,real=city.survey
  if(!real && city.map.source!=='local'){
    // Un extracto ajeno puede tener calles en el espacio del jardín.
    const site=fitPlot(city,2063,-1310,34,27,0,/romero|cine/i)
    if(!site)return
    const [x,z,s,a]=site,m=new LandmarkMesh(),y=city.land.base(x,z)
    entrance(city,18,[2067,-1310,0],site)
    city.solid(x,z,34*s,27*s,a,13*s)
    m.at(pose(x,y,z,a),()=>m.at(pose(4.94,0,13),()=>casa(m)))
    fitMesh(m,x,y,z,s)
    world.attachLandmark(x,z,m,34,650,.26)
    return
  }
  const [x,z,a]=real?[2069.1,-1298.33,-.192]:[2063.8,-1300,0]
  const p=(u,v)=>offset([x,z],u,v,a)
  const puerta=(u,v)=>real?offset([17.8,-5.24],u,v,Math.PI+.868):[3.2+u,31+v]
  const y=real?city.land.base(...p(...puerta(0,0)))+.072:city.land.base(...p(3.2,16))+1.42
  const sede={city,p,a,y,puerta,real}
  const capa=(dibujar,radio,lejos,luz)=>{
    const m=new LandmarkMesh()
    m.at(pose(x,y,z,a),()=>dibujar(m))
    world.attachLandmark(x,z,m,radio,lejos,luz)
  }
  city.solidShape(planta.map(t=>p(...t)),10.4)
  for(const u of [-8.84,-4.23,.54,5.25])city.solid(...p(u,.39),.39,.39,a,4.17)
  city.addCeiling(...p(.44,-1.04),9.98,3.54,a,y+3.56,true)
  city.addCeiling(...p(-6.56,-2.53),4.94,6.55,a,y+3.56,true)
  capa(casa,36,760,.24)
  yield
  capa(m=>casa(m,true),36,186,.18)
  yield
  capa(m=>umbral(m,sede),58,386,.085)
  capa(m=>porton(m,sede),real?25:44,156,.21)
  yield
  const primero=city.streetProps.length
  capa(m=>jardin(m,sede),real?51:39,318,.114)
  const arboles=city.streetProps.slice(primero)
  yield
  capa(m=>jardin(m,sede,true),39,118,.076)
  yield
  const sala=recibidor(city,[x,z,1,a],y,real,arboles)
  yield* paseos(sede,sala)
}
