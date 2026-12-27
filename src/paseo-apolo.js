import { orbera as p } from './ejes-centro.js'
import { linkFootpaths } from './enlaces-pie.js'
import { nearest } from './math.js'
import { connectStreet, walkingPath } from './paseos.js'
import { vistaBarrio } from './vistas-barrio.js'

// El paso ante el teatro da acceso a las vistas de la acera del Mercado.
function pasoTeatro(zona,taquilla,calles,ramales,cruces){
  const pasoApolo=walkingPath(p(191.93,-.14)),sur=p(191.93,6.392)
  pasoApolo.leg('Paso del Apolo',taquilla)
  calles.push(pasoApolo)
  cruces.push([taquilla,sur])
  ramales.push(['Paso del Apolo',pasoApolo.points[0],sur])
  for(const k of ['Apolo','MercadoOrbera','EMMA']){
    const v=zona.get(k)
    if(!v)continue
    if(k==='EMMA'){
      const alix=p(171.51,6.392)
      ramales.push(['Calle García Alix',sur,alix,v.access])
      cruces.push([alix,p(178.15,6.392)])
    }else ramales.push([v.description,sur,v.access])
  }
}

// Conservar las llegadas desde San Leonardo al Apolo y desde la plaza
// al atrio. En Orberá esta acera también inicia el paseo de los colegios.
export function* paseoApolo(city){
  const real=city.survey
  if(!real && city.map.source!=='local')return
  const zona=city.vistasBarrio?.get('Centro')
  const inicio=zona?.get('Sebastian'),fin=zona?.get('MarquesinaApolo')
  const terrazas=zona?.get('Orbera'),teatro=zona?.get('Apolo')
  if(!inicio || !fin || !terrazas || !teatro || real && !inicio.streetWalk)return
  const esquina=real?p(-34.703,-12.1):p(-27.36,-16.591)
  if(!vistaBarrio(city,'Centro',{key:'EntradaOrbera',description:'Puerta de Purchena · Hacia Orberá',
    access:esquina,face:real?p(-19.7,-13.21):p(7.5,-18.4),pitch:-.123,hour:15.736,
    aliases:['Entrada a la Rambla del Obispo Orberá']}))return
  const entrada=zona.get('EntradaOrbera')
  const {leg,points,edges}=walkingPath(inicio.access),cruces=[],calles=[],ramales=[]
  if(real){
    // Rodear el parterre de La Espera y bajar por el paso de cebras.
    const [paso,acera,parterre]=inicio.streetWalk.points
    const salida=p(36.816,-92.088),lirola=p(172.608,-8.178),norte=p(179.182,-8.178)
    const taquilla=p(191.93,-8.178)
    leg('Plaza de San Sebastián',parterre,acera)
    leg('Paso de San Sebastián',paso,salida)
    leg('Plaza de San Sebastián',p(31.823,-88.198),p(28.606,-85.689),p(19.9,-77.43),
      p(10.23,-70.64),p(3.14,-65.54),p(-5.12,-58.63),p(-7.06,-56.41),p(-18.286,-46.998))
    leg('Puerta de Purchena',p(-22.762,-40.07),p(-24.749,-37.792),p(-30.27,-29.536),
      p(-34.972,-21.889),p(-37.332,-16.119),esquina)
    // Por detrás de los aparcabicis, sin entrar en el carril del aparcamiento.
    leg('Casa de las Mariposas',p(-28.849,-10.796),p(-17.231,-10.591),p(.92,-10.48))
    leg('Rambla Obispo Orberá',p(7.344,-8.371),p(17.31,-8.127),terrazas.access,
      p(60.67,-8.152),p(104.727,-8.167),p(145.084,-8.177),lirola)
    leg('Calle Juan Lirola',norte)
    leg('Taquillas del Apolo',taquilla)
    // El eje de la plaza coincide con un punto del paseo.
    calles.push(walkingPath(paso))
    cruces.push([acera,salida],[lirola,norte])
    pasoTeatro(zona,taquilla,calles,ramales,cruces)
    connectStreet(city,entrada,p(-23.2,-.14))
    entrada.carAccess=terrazas.carAccess
    const bajada=walkingPath(entrada.carAccess)
    bajada.leg('Puerta de Purchena',esquina)
    entrada.streetWalk.leadIn=bajada
  }else{
    // En el plano local el eje de Granada enlaza ambas plazas y el
    // acceso al teatro se hace desde el andén peatonal del Mercado.
    const salida=p(31.92,-94.688),mercado=p(96.42,-41.8),anden=p(110.21,-17.29)
    leg('Calle de San Sebastián',p(31.27,-96.48),salida)
    leg('Calle de San Leonardo',p(22.24,-91.01),p(15.35,-88.32))
    leg('Calle de Granada',p(7.283,-75.91),p(-5.512,-54.432),p(-17.962,-33.913))
    leg('Puerta de Purchena',p(-22.207,-29.085),p(-27.259,-20.827),esquina)
    leg('Rambla del Obispo Orberá',p(-23.084,-16.934),terrazas.access,p(46.424,-24.142),
      p(51.221,-25.165),p(94.574,-40.45),mercado)
    const cruce=p(100.54,-34.26)
    leg('Mercado Central',cruce,anden,p(122,2.1))
    leg('Teatro Apolo',p(134.23,-3.39),teatro.access)
    connectStreet(city,inicio)
    inicio.carAccess=inicio.streetWalk.points[0]
    inicio.continueOnFoot=true
    calles.push(inicio.streetWalk,walkingPath(cruce))
    cruces.push([inicio.access,salida],[mercado,anden])
    connectStreet(city,entrada,p(-25,-9))
    entrada.carAccess=entrada.streetWalk.points[0]
    cruces.push([entrada.carAccess,esquina])
  }
  leg('Marquesina del Apolo',fin.access)
  const onCrossing=(x,z)=>cruces.some(([a,b])=>nearest(x,z,a,b).d<1.46)
  const paseo=inicio.parkWalk=fin.parkWalk={points,edges,activity:'PaseoApolo',onCrossing,
    from:'San Sebastián',to:'Teatro Apolo',hour:15.736,
    aliases:'Plaza de San Sebastián Puerta de Purchena Rambla Obispo Orberá marquesina del Teatro Apolo',
    hint:'Baja a la Puerta de Purchena y sigue por Orberá hasta la marquesina del teatro'}
  entrada.continueOnFoot=true
  calles.push(entrada.streetWalk)
  yield* linkFootpaths(city,[paseo],ramales,calles,onCrossing)
}
