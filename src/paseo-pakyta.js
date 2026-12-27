import { linkFootpaths } from './enlaces-pie.js'
import { nearest, offset } from './math.js'
import { connectStreet, walkingPath } from './paseos.js'
import { vistaBarrio } from './vistas-barrio.js'

function acera(city,vista,parada,...puntos){
  connectStreet(city,vista,...puntos)
  vista.carAccess=parada
  vista.continueOnFoot=true
}

// Las dos cebras de la esquina dan a las calles perpendiculares.
// El giro del paseo principal se queda en la acera del Gobierno Civil.
function arapiles(city,p,calles,ramales,cruces,gerona,giro){
  const paso=p(44.793,20.131),aceraNorte=p(44.659,23.609)
  const cruce=p(50.825,13.053),aceraOeste=p(54.956,13.09)
  city.net.assignCrossings([paso,cruce])
  cruces.push([gerona,aceraNorte],[giro,aceraOeste])
  const pares=walkingPath(paso)
  pares.leg('Paso de Gerona',aceraNorte)
  pares.leg('Calle Gerona',p(38.356,23.079),p(27.27,22.646),p(21.948,22.415))
  calles.push(pares)
  ramales.push(['Paso de Gerona',gerona,paso])
  const vista={key:'Arapiles15',description:'Arapiles · Mirador de la esquina de Gerona',
    aliases:['Arapiles 15','Calle Arapiles y calle Gerona'],access:p(54.743,12.148),
    face:p(47.618,25.733),pitch:-.244,hour:11.274}
  acera(city,vista,p(50.932,7.406),cruce,aceraOeste)
  if(vistaBarrio(city,'Oliveros',vista)){
    calles.push(vista.streetWalk)
    const centro=vista.streetWalk.points[0]
    ramales.push(['Paso de Arapiles',giro,centro])
    const bajada=walkingPath(vista.carAccess)
    bajada.leg('Calle Arapiles',p(46.858,7.382),giro)
    bajada.leg('Paso de Arapiles',centro,aceraOeste,vista.access)
    vista.streetWalk.leadIn=bajada
  }
}

export function* paseoPakyta(city){
  const real=city.survey,zona=city.vistasBarrio?.get('Oliveros')
  const entrada=zona?.get('Pakyta'),fin=zona?.get('Subdelegacion')
  if(!entrada || !fin)return
  const f=city.blocks.cell(...(real?[48.11,526.08]:[22.91,555.98])).find(b=>b.montoya && !b.minHeight)?.montoya
  if(!f)return
  const p=(u,v)=>offset([f.x,f.z],u,v,f.yaw)
  const vista={key:'PorchePakyta',description:'Doña Pakyta · Porche y jardín',
    aliases:['Jardín del Museo Doña Pakyta'],access:p(-4.021,-2.323),
    face:p(-14.21,6.555),pitch:.045,hour:11.87}
  if(!vistaBarrio(city,'Oliveros',vista))return
  const inicio=zona.get(vista.key),ruta=walkingPath(inicio.access),calles=[],cruces=[]
  const rellano=p(-4.021,-.782),puerta=p(-14.673,11.512)
  ruta.leg('Porche de Doña Pakyta',rellano,p(-12.698,-.782))
  ruta.leg('Rampa del museo',p(-14.673,1.12),puerta,entrada.access)
  const vuelta=ruta.points.slice().reverse()
  const ramales=[['Escalera del jardín',rellano,p(-4.021,4.994),p(-12.968,4.971),
    p(-12.978,11.542),puerta]]
  if(real){
    const gerona=p(44.718,16.371),giro=p(46.858,12.529)
    ruta.leg('Calle Gerona',p(-10.17,11.926),p(1,11.936),p(14.98,12.113),p(16.098,13.775),
      p(17.093,15.292),p(20.628,15.347),p(39.15,16.198),gerona,p(46.798,16.057))
    ruta.leg('Calle Arapiles',p(46.245,14.689),p(46.246,13.859),giro,p(46.88,5.336),
      p(45.986,1.446),p(45.853,-3.237),fin.access)
    arapiles(city,p,calles,ramales,cruces,gerona,giro)
    const paso=p(-18.586,17.43),borde=p(-18.42,12.436),calle=p(51.048,-6.135)
    acera(city,entrada,p(-11.678,17.71),paso,borde)
    acera(city,fin,calle,calle)
    cruces.push([paso,borde],[calle,fin.access])
    // Se para antes de la cebra, en el hueco que dejan las motos.
    const bajada=walkingPath(entrada.carAccess)
    bajada.leg('Calle Gerona',p(-11.744,21.074),p(-18.706,20.889))
    bajada.leg('Museo de Arte Doña Pakyta',paso,borde,entrada.access)
    entrada.streetWalk.leadIn=bajada
  }else{
    // Gerona discurre por otra manzana en el plano aproximado.
    ruta.leg('Jardín de Doña Pakyta',p(-12,13.421),p(9.275,15.42),p(19.653,17.521))
    ruta.leg('Paseo de Almería',p(24.832,37.94),p(33.283,38.463),p(51.363,37.447),
      p(64.23,36.056),fin.access)
    const calle=p(-20.55,43.61),infanta=p(89.62,46.18)
    acera(city,entrada,calle,calle)
    acera(city,fin,infanta,infanta,p(83.62,42.84))
    cruces.push([calle,p(-19.817,39.405)],[infanta,p(83.62,42.84)])
  }
  acera(city,inicio,entrada.carAccess,...entrada.streetWalk.points,...vuelta.slice(1,-1))
  if(entrada.streetWalk.leadIn){
    const acceso=walkingPath(entrada.carAccess)
    acceso.leg('Rampa del museo',...entrada.streetWalk.leadIn.points.slice(1),...vuelta.slice(1))
    inicio.streetWalk.leadIn=acceso
  }
  calles.push(entrada.streetWalk,fin.streetWalk)
  const paso=(x,z)=>cruces.some(([a,b])=>nearest(x,z,a,b).d<1.46)
  const paseo=inicio.parkWalk=fin.parkWalk={points:ruta.points,edges:ruta.edges,onCrossing:paso,
    activity:'PaseoPakyta',from:'Doña Pakyta',to:'Subdelegación del Gobierno',hour:11.87,
    aliases:'Casa Montoya Museo de Arte de Almería porche jardín calle Gerona Arapiles',
    hint:real?'Baja por la rampa y sigue la acera de Gerona hasta la esquina de Arapiles':
      'Baja por la rampa y sigue el Paseo hasta la Subdelegación'}
  yield* linkFootpaths(city,[paseo],ramales,calles,paso)
}
