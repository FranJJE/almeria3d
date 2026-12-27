import { footAccess, linkFootpaths } from './enlaces-pie.js'
import { connectStreet, walkingPath } from './paseos.js'
import { vistaBarrio } from './vistas-barrio.js'

const avenida='Avenida de Santa Isabel',barrio='Barrio Alto'

// Dos entradas al mismo paseo. Desde la Rambla se llega por Saponaria
// y Orquídea. Desde la avenida se continúa por el lado de la puerta azul.
export function* paseoSantaIsabel(site,pt,sala){
  const {p,city}=site,calles=[],paseos=[],vistas=[]
  const acceso=(description,access)=>{
    const puerta={description,access}
    connectStreet(city,puerta)
    if(puerta.streetWalk)calles.push(puerta.streetWalk)
  }
  const calle=(u,v)=>p(...pt(u,v)),vista=city.districtViews.get(barrio)
  const puerta=sala.doors[0].slice(0,2)
  const inicio=calle(0,city.survey?2.77:1.724)
  const ramal=city.survey?calle(3.017,2.97):calle(-1.11,1.688)
  const caminos=[]
  // Los recorridos guiados terminan en la boca de la visita. El rincón
  // general del barrio conserva unos pasos de perspectiva sobre la tapia.
  paseos.push([avenida,inicio,ramal,vista.access])
  if(city.survey){
    const angulo=p(-35.21,8.059),mayores=p(-45.189,-3.104)
    const oeste=p(-46.245,-37.645),orquidea=p(-58.726,-38.034)
    const frente=calle(7.708,4.36),paso=calle(11.947,3.271)
    const camino=walkingPath(orquidea)
    camino.leg('Parque de Santa Isabel',oeste,p(-44.387,-28.636),p(-44.439,-16.53),mayores)
    camino.leg('Los Pinares',p(-44.11,4.016),p(-42.29,7.798),angulo)
    // Rodear el cuerpo de los contadores, que sobresale de la tapia.
    camino.leg(avenida,p(-33.56,11.382),p(-28.398,11.661),calle(-18.91,2.745),inicio,puerta)
    const parkWalk={points:camino.points,edges:camino.edges,activity:'PaseoSantaIsabel',
      from:'Los Pinares',to:'Depósitos de Santa Isabel',
      hint:'Cruza el parque de Orquídea, rodea el centro de mayores y busca la puerta azul de los depósitos',
      aliases:'Barrio Alto Saponaria Orquídea Santa Isabel agua aljibes'}
    caminos.push(parkWalk)
    paseos.push([avenida,ramal,frente,paso,calle(17.022,4.518),calle(24.77,3.212)])
    acceso(avenida,paso)
    acceso('Calle Orquídea',orquidea)
    vistas.push(
      {key:'Orquidea',description:'Parque de Santa Isabel · Orquídea',
        aliases:'Saponaria paseo Barrio Alto Los Pinares',access:orquidea,
        face:p(-49.757,-30.694),carAccess:p(-58.707,-44.259),pitch:-.061,parkWalk},
      {key:'LosPinares',description:'Santa Isabel · Centro de mayores Los Pinares',
        aliases:'asociación de mayores parque Santa Isabel Orquídea',access:mayores,
        face:p(-38.971,-4.55),carAccess:p(-44.127,16.59),pitch:-.091},
      {key:'PuertaAzul',description:'Entrada a los depósitos de agua',aliases:'Santa Isabel número 3 generales',
        access:puerta,face:calle(0,0),pitch:-.203,carAccess:sala.carAccess,parkWalk},
      {key:'Tapia',description:'Tapia de los depósitos de agua',aliases:'avenida de Santa Isabel',
        access:frente,face:calle(-2.486,.031),pitch:-.033,carAccess:sala.carAccess}
    )
  }else{
    const sur=calle(-2.866,1.692)
    paseos.push([avenida,puerta,inicio],[avenida,ramal,sur])
    acceso(avenida,sur)
  }
  yield* linkFootpaths(city,caminos,paseos,calles,()=>false)
  const enlazar=(lugar,access)=>{
    const streetWalk=footAccess(city,{access,district:true})
    if(streetWalk)Object.assign(lugar,{streetWalk,continueOnFoot:true})
  }
  enlazar(sala,puerta)
  enlazar(vista,vista.access)
  for(const item of vistas){
    enlazar(item,item.access)
    vistaBarrio(city,barrio,item)
  }
}
