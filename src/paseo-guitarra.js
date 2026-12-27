import { linkFootpaths } from './enlaces-pie.js'
import { nearest, offset } from './math.js'
import { connectStreet, walkingPath } from './paseos.js'
import { districtRooms } from './rooms.js'
import { vistaBarrio } from './vistas-barrio.js'

const zona='Casco histórico'
const nombres=['Museo de la Guitarra','Museo de la Guitarra Española','Museo de la Guitarra Antonio de Torres',
  'Museo de la Guitarra Española Antonio de Torres','Ronda del Beato Diego Ventaja']

export function* paseoGuitarra(city){
  const museo=city.districtViews?.get(zona),roomId=districtRooms.guitar
  const sala=city.rooms?.get(roomId),real=city.survey
  if(museo?.roomId!==roomId || !sala || real && !city.cloister)return
  const entrada={key:'PuertaGuitarra',description:'Museo de la Guitarra · Antonio de Torres',nombres,roomId,
    access:sala.doors[0].slice(0,2),face:sala.point(0,sala.d-3),pitch:-.238}
  const letras={key:'LetrasGuitarra',description:'Las letras de la ronda',roomId,
    access:real?[-296.28,275.736]:[-312.255,246.679],face:real?[-307.228,277.016]:[-322.261,245.626],pitch:-.106}
  const inicio={key:'GaleriaCatedral',pitch:-.081}
  const tramos=[],calles=[]
  let calle,subida,bajada,cruce
  if(real){
    const p=city.cloister.point
    inicio.access=p(-13.328,11.063)
    inicio.face=p(-13.328,-14.643)
    inicio.description='Galería oeste del claustro'
    inicio.nombres=['Claustro de la Catedral','Claustro de la Catedral de Almería']
    const galeria=p(0,11.063),ronda=p(0,28.17)
    calle=[-349.75,259.28]
    const salida=[-346.82,257.34]
    bajada=[calle,salida,[-343.28,255.71],ronda]
    cruce=[calle,salida]
    subida=[...bajada,galeria]
    tramos.push(['Galerías de la Catedral',p(-13.328,-19.646),p(13.17,-19.646),p(13.17,19.561)],
      ['Patio del claustro',p(3.126,19.561),p(3.126,11.063),galeria],
      ['Escalera sur',ronda])
  }else{
    // El plano aproximado deja la calle de la Unión entre ambos edificios.
    const acera=(x,z)=>offset([-385.06,214.39],x,z,Math.atan2(27.61,80.06))
    inicio.access=[-299,149.628]
    inicio.face=[-299,172.252]
    inicio.pitch=-.276
    inicio.description='Palmeras de la Catedral'
    const plaza=[-325.283,149.628],torre=[-340.732,150.628]
    const norte=acera(56.315,-3.958),sur=acera(56.315,4.413)
    calle=acera(56.315,0)
    cruce=[norte,sur]
    subida=[[-357.95,148.432],[-350.83,149.625],torre,plaza]
    bajada=[calle,sur]
    tramos.push(['Plaza de la Catedral',plaza,torre],
      ['Torreón de la Catedral',[-340.732,195.093],[-338.393,214.59]],
      ['Calle de la Unión',acera(45.252,-3.958),norte],['Paso de la Unión',sur])
  }
  const frente=sala.point(1.73,sala.d+3.376)
  const {points,edges,leg}=walkingPath(inicio.access)
  for(const tramo of tramos)leg(...tramo)
  leg(real?'Ronda del Beato Diego Ventaja':'Museo de la Guitarra',frente,entrada.access)
  const onCrossing=(x,z)=>nearest(x,z,...cruce).d<1.46
  inicio.parkWalk=entrada.parkWalk={points,edges,activity:'PaseoGuitarra',hour:10.28,onCrossing,
    from:real?'Claustro de la Catedral':'Catedral',to:'Museo de la Guitarra',
    hint:real?'Rodea el patio y baja la escalera sur hasta la puerta del museo.':
      'Sal entre las palmeras, rodea el torreón y cruza la Unión frente al museo.',
    aliases:'catedral claustro ronda Beato Diego Ventaja Antonio de Torres lutería guitarra española'}
  for(const [v,camino] of [[inicio,subida],[entrada,[...bajada,frente]],[museo,[...bajada,frente]],
    [letras,[...bajada,frente,museo.access]]]){
    v.carAccess=camino[0]
    v.continueOnFoot=true
    connectStreet(city,v,...camino)
    if(v!==museo && !vistaBarrio(city,zona,v))continue
    if(v.streetWalk)calles.push(v.streetWalk)
  }
  sala.carAccess=calle
  sala.streetWalk=entrada.streetWalk
  sala.continueOnFoot=true
  yield* linkFootpaths(city,[inicio.parkWalk],[],calles,onCrossing)
}
