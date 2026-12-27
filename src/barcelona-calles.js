import { offset } from './math.js'
import { bikeStations } from './bicicleta.js'
import { acerasBarcelona } from './barcelona-suelo.js'
import { reserveCrossings } from './cruces.js'
import { walkingPath } from './paseos.js'
import { footAccess, linkedWalk, linkFootpaths } from './enlaces-pie.js'
import { fincasCentro } from './locales-centro.js'
import { estacionLangle } from './barcelona-plan.js'
import { juntaBarcelona } from './barcelona-junta.js'
import { galeriasBarcelona } from './barcelona-galerias.js'

function* paseos(city,site){
  const real=city.survey,[x,z,a]=estacionLangle(real)
  const p=(u,v)=>offset([x,z],u,v,a)
  const {Mercadona,Langle,Galerias}=site.views
  const paso=[],calles=[]
  // Un único vértice en el cruce sirve de salida a la red general desde
  // ambas aceras. Las otras calles del paseo no generan calzada ni bordillo.
  const cruzar=(p,destino)=>{
    const {x,z,e}=city.net.nearest(...p,{drive:true,radius:2})
    const walk=walkingPath([x,z])
    walk.leg(e.road.name,destino)
    calles.push(walk)
    paso.push(walk.points[0])
    return walk.points[0]
  }
  const ronda=real?[692.064,351.245]:[697.841,345.341]
  const calle=cruzar(real?[699.38,354.69]:[704.643,350.563],ronda)
  const chaflan=[p(9.546,.978),Mercadona.access,p(5.42,.258),p(0,.258),p(-5.41,.258),p(-7.68,.914),p(-9.784,1.116)]
  const tramos=[
    ['Antigua estación de autobuses',...chaflan],
    ['Marquesina de la estación',p(0,.258),p(0,-3.228)]
  ]
  if(real){
    const cruce=[660.79,369.738],junta=[722.51,378.53],viajes=[723.818,383.86]
    const rondaSur=[693.24,412.42],sur=[684.828,414.174],oeste=[677.2,413.85]
    const picos=[659.56,386.15]
    tramos.push(
      ['Carretera de Ronda',ronda,[688.312,359.134],[687.306,360.299],[686.009,362.684],chaflan[0]],
      ['Plaza Juan del Águila Molina',calle,[706.721,358.151],Galerias.access,site.access],
      ['Junta de Andalucía',site.access,[712.54,368.42],[711.73,364.54]],
      ['Avenida de la Estación',chaflan.at(-1),[665.392,369.612],[663.4,369.64],cruce],
      ['Avenida de la Estación',cruzar([658.55,374],cruce),[657.29,378.2],Langle.access,picos],
      ['Avenida de Nuestra Señora de Montserrat',site.access,[721.361,373.706],cruzar(junta,viajes)],
      ['Galerías de la plaza',viajes,[712.39,385.11],[709.127,388.812],[707.144,393.84],
        [705.949,398.273],[704.06,401.361],[700.891,405.22],rondaSur],
      ['Carretera de Ronda',rondaSur,[693.733,415.123],[694.51,424.09]],
      ['Carretera de Ronda',sur,cruzar([688.61,413.89],rondaSur)],
      ['Carretera de Ronda',sur,cruzar([681.22,414.45],oeste)],
      ['Galerías de la plaza',oeste,[674.97,412.18],[670.78,409.65],[667.93,405.68],[664.91,402.38],
        [663.7,400.2],[662.44,396.46],cruzar([661.14,391.15],picos)],
      ['Carrera de los Picos',[662.44,396.46],[661.58,398.31]]
    )
  }else{
    const esquina=[715.911,360.334]
    tramos.push(
      ['Carretera de Ronda',ronda,[694.394,345.454],[691.411,343.207],chaflan[0]],
      ['Carretera de Ronda',calle,[711.246,355.642],[714.927,356.889],esquina],
      ['Avenida de la Estación',site.access,[712.35,385.827],[713.927,380.25],[715.173,378.032],[718.632,377.11],cruzar([717.266,368.427],esquina)],
      ['Plaza de Barcelona',chaflan.at(-1),[670.734,353.714],Langle.access]
    )
  }
  const plan={}
  reserveCrossings(plan,city.net,paso)
  yield* linkFootpaths(city,[],tramos,calles,plan.onCrossing)
}

export function* accesosBarcelona(world){
  const {city}=world,site=city.entrances.get(27)
  if(!site?.views?.Langle)return
  if(city.survey){
    const finca=fincasCentro(city)
    juntaBarcelona(city,finca)
    galeriasBarcelona(city,finca)
    yield
  }
  acerasBarcelona(world)
  yield
  yield* paseos(city,site)
  for(const vista of [site,...Object.values(site.views)]){
    desdeElCoche(city,site,vista)
    yield
  }
}

// El punto más próximo para ir andando está a veces al otro lado de
// la fuente. Desde el coche seguir los pasos del lado de la estación.
function desdeElCoche(city,entrada,vista){
  const calle=footAccess(city,{access:vista.access,district:true})
  const leadIn=linkedWalk(city,entrada.carAccess,vista.access,true)
  if(!calle || !leadIn)return
  vista.streetWalk={...calle,leadIn}
  vista.continueOnFoot=true
}

// La vía más cercana al soporte es el anillo de la fuente. Compartir la
// parada de la estación permite bajar del coche y seguir por la acera.
export function aparcabicisBarcelona(city){
  const entrada=city.entrances.get(27)
  if(entrada?.views?.Langle)for(const visita of bikeStations(city)){
    if(visita.street!=='Antigua estación')continue
    visita.carAccess=entrada.carAccess
    desdeElCoche(city,entrada,visita)
    entrada.views.Bicicleta={...visita,id:27,variant:'Bicicleta'}
  }
}
