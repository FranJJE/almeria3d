import { plazaJardin as p } from './ciudad-jardin-plan.js'
import { footAccess, linkFootpaths } from './enlaces-pie.js'
import { nearest } from './math.js'
import { connectStreet, walkingPath } from './paseos.js'
import { vistaBarrio } from './vistas-barrio.js'

const barrio='Ciudad Jardín'
const casas='Casas de Ciudad Jardín'

function vistaCasas(real){
  return {key:'CasasJardin',description:casas,
    access:real?p(-43.88,36.69):p(-83.4,20.245),face:real?p(-64.7,49.29):p(-68.1,30.355),
    pitch:-.106,hour:15.763,aliases:['Langle','chalés','jardines','plaza de España']}
}

// Llegada por la acera norte de Lérida. Reservar un giro antes de
// atravesar Colombia en perpendicular, por la parte ancha de la esquina.
// El último tramo se apoya en el itinerario ya cartografiado de Zamora.
function hastaMadrid(r,centro,fin){
  r.leg('Centro de Salud',centro.access,p(26.401,25.861),p(26.17,38.67))
  r.leg('Calle Lérida',p(51.445,39.324),p(54.76,39.38),p(55.37,37.954))
  r.leg('Paso de Aragón',p(63.5,38.129))
  r.leg('Calle Lérida',p(65.393,38.66),p(66.22,39.438),p(72.31,39.624),
    p(103.31,40.12),p(104.99,40.113),p(113.213,35.87))
  r.leg('Paso de Colombia',p(116.963,42.355))
  r.leg('Calle Lérida',p(119.92,42.646),p(148.94,47.02),p(161,48.72),
    p(191,53.42),p(199.4,54.742),p(200.23,51.72))
  r.leg('Paso de Huelva',p(208.36,52.4))
  r.leg('Calle Lérida',p(209.36,55.782),p(237.92,59.991),p(267.45,64.16))
  r.leg('Plaza de Murcia',p(271.7,62.59),p(274.58,58.4),p(277.1,55.36),p(276.517,52.331))
  r.leg('Paso de Jaén',p(283.78,48.16))
  r.leg('Plaza de Murcia',p(285,50.371),p(289.832,49.922),p(296,50.34),
    p(296.449,48.312),p(296.68,45.742))
  r.leg('Paso de Briviesca',p(307.16,50.53))
  r.leg('Calle Zamora',p(306.881,52.95),p(309.18,56.69),p(312.35,59.67),
    p(321.83,61.88),p(387.89,57.4),p(393.68,56.99),p(392.38,37.39))
  r.leg('Paso de la plazoleta',p(393.91,35.42),p(394.96,34.07))
  r.leg('Avenida de Madrid',p(406.16,32.59),p(409.98,31.47),p(411.22,28.29),
    p(410.45,22.62),p(401.53,-3.49),p(398,-7.3))
  r.leg('Paso de Cuenca',p(394,-17.35))
  r.leg('Romeo y Julieta',fin.access)
}

function vueltaPlaza(casas,angulo,inicio){
  const pergola=angulo('Pergola').access
  return [
    ['Terraza del quiosco',inicio.access,p(-109.51,28.11),p(-119.5,28.55),p(-123.04,30.23),
      p(-125.66,33.34),p(-126.63,36.28),p(-126.56,42.907),p(-109.8,43.53),
      p(-80,43.82),p(-54,44.22),p(-17,44.59),p(-4.38,44.884)],
    ['El Lengüetas',p(-109.51,28.11),p(-109,25.39),p(-107.2,25.39)],
    ['Terraza',p(-105.65,25.418),angulo('Cafe').access],
    ['Parque biosaludable',p(-70.21,23.018),angulo('Ejercicio').access],
    ['Paseo de las fuentes',p(-48.69,22.966),angulo('Plaza').access],
    ['Pérgola de las buganvillas',p(-94.5,25.46),p(-91.66,27.986),p(-63.5,28.06),p(-41.7,28.22),
      p(-25.91,28.16),p(-22.72,31.477),p(-13.88,31.477),pergola,p(-7.5,27.96),p(-4.4,25.51)],
    [casas.description,p(-63.5,28.06),p(-63.5,31.56),p(-67.3,36.63),casas.access,
      p(-41.58,36.48),p(-25.64,36.39),p(-23.21,36.47),p(-23.41,31.43),p(-22.72,31.477)],
    ['Pórtico de San Antonio',p(-4.4,25.51),p(-4.4,12.15),p(-4.4,4.62),angulo('Portico').access],
    ['Banco de la plaza',p(-7.5,27.96),p(-4.28,31.75),p(-2.81,31.585),p(-2.797,34.683),
      p(-4.45,35.87),p(4.45,36.73)],
    ['Esquina de Castilla',p(4.4,28.28),p(5,30.34),p(4.45,36.73),p(12.52,36.98),p(12.53,45.48)]
  ]
}

// Las únicas excepciones a la acera son pasos de la red de tráfico.
// Se usa la anchura del carril de cada tramo, incluso en los giros.
function pasos(city){
  const lineas=[]
  for(const [u,v] of [[-126.6,40.45],[-4.4,12.15],[12.53,41.54],[21.85,25.82],[59.43,37.34],
    [114.48,39.52],[204.34,52.07],[280.46,49.94],[303.09,48.27],[393.91,35.42],[394.53,-12.24]]){
    // Un paso en un nodo sólo consta en uno de los dos segmentos.
    const punto=city.net.nearest(...p(u,v),{drive:true,radius:1.6,filter:e=>!!e.crossings?.length})
    if(!punto)continue
    const {e,x,z,t}=punto
    if(!e.crossings.some(d=>Math.abs(t*e.len-d)<.266))continue
    const [dx,dz]=[(e.b[1]-e.a[1])/e.len,(e.a[0]-e.b[0])/e.len]
    const q=s=>[x+dx*s,z+dz*s]
    lineas.push([q(e.road.width/2),q(-e.road.width/2)])
  }
  return (x,z)=>lineas.some(([a,b])=>nearest(x,z,a,b).d<1.516)
}

export function* paseoJardin(city){
  const vista=vistaCasas(city.survey)
  if(!city.survey){
    connectStreet(city,vista)
    vista.carAccess=vista.streetWalk?.points[0]
    vista.continueOnFoot=!!vista.carAccess
    vistaBarrio(city,barrio,vista)
    return
  }
  const zona=city.districtViews?.get(barrio),angulo=key=>zona?.angles?.find(v=>v.key===key)
  const inicio=angulo('Quiosco'),fin=city.vistasBarrio?.get(barrio)?.get('Madrid')
  if(!inicio || !fin || !city.plazaEspana)return
  const centro={key:'CentroSalud',description:'Centro de Salud Ciudad Jardín',
    access:p(17.11,25.79),face:p(28.73,27.2),pitch:-.193,
    aliases:['Casa de Socorro','Ambulatorio','plaza de Colón']}
  const r=walkingPath(inicio.access)
  r.leg('El Lengüetas',p(-107.2,25.39),p(-105.65,25.418),p(-94.5,25.46))
  r.leg('Paseo de las fuentes',p(-91.7,23.04),p(-70.21,23.018),p(-48.69,22.966),p(-26,22.93))
  r.leg('Pérgola de las buganvillas',p(-22.55,19.36),p(-13.91,19.36),p(-10.99,23.33))
  r.leg('Plaza de España',p(-6.73,23.81),p(-4.4,25.51),p(-2,27.93),p(4.4,28.28),p(14.511,27.87))
  hastaMadrid(r,centro,fin)
  const onCrossing=pasos(city)
  const paseo=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,onCrossing,
    activity:'PaseoCiudadJardin',from:'El Lengüetas',to:'Avenida de Madrid',hour:15.76,
    hint:'Pasa entre las fuentes y las pérgolas y sigue por Lérida y Zamora hasta Romeo y Julieta',
    aliases:'Ciudad Jardín plaza de España café paseo Lérida plaza de Murcia calle Zamora Avenida de Madrid'}
  const ramas=vueltaPlaza(vista,angulo,inicio)
  const entrada=(u,v,x,z,description='Plaza de España')=>{
    const puerta={description,access:p(x,z)}
    connectStreet(city,puerta,p(u,v))
    return puerta.streetWalk
  }
  const accesos=[entrada(-126.6,40.45,-126.63,36.28),entrada(-4.4,12.15,-4.4,4.62),
    entrada(12.53,41.54,12.52,36.98),entrada(21.85,25.82,17.11,25.79),
    entrada(59.43,37.34,55.37,37.954,'Calle Aragón'),
    entrada(114.48,39.52,113.213,35.87,'Calle Colombia'),
    entrada(204.34,52.07,200.23,51.72,'Calle Huelva'),
    entrada(280.46,49.94,283.78,48.16,'Calle Jaén'),
    entrada(394.53,-12.24,394,-17.35,'Calle Cuenca')]
  yield* linkFootpaths(city,[paseo],ramas,accesos,onCrossing)
  for(const v of [inicio,fin,centro,vista,zona,...zona.angles.filter(a=>a!==inicio)]){
    const calle=footAccess(city,{access:v.access,district:true})
    if(calle){
      v.streetWalk=calle
      v.carAccess=calle.points[0]
      v.continueOnFoot=true
    }
    yield
  }
  vistaBarrio(city,barrio,vista)
  vistaBarrio(city,barrio,centro)
}
