import { linkFootpaths } from './enlaces-pie.js'
import { connectStreet, walkingPath } from './paseos.js'
import { vistaBarrio } from './vistas-barrio.js'
import { fuentesPaseo } from './plazas-paseo.js'

// La plaza peatonal queda entre la vuelta de Reina Regente y el extremo
// de la red del Paseo. No enviar a pie por la Rambla para cruzar la plaza.
export function* paseoCircular(city){
  const real=city.survey
  if(!real && city.map.source!=='local')return
  const zona=city.vistasBarrio?.get('Oliveros')
  const fuente=city.vistasBarrio?.get('Centro')?.get('FuenteCircular')
  const casa=zona?.get('Telamones'),edificio=zona?.get('Prevision')
  if(!fuente || !casa || !edificio)return
  const agua=fuentesPaseo(city).at(-1)
  const sur=real?[101.82,528.384]:[76.13,526.176]
  const salida=real?[91.56,513.03]:sur
  const chaflan=real?[94.25,501.47]:[70.583,504.41]
  if(!vistaBarrio(city,'Oliveros',{key:'SurtidoresCircular',access:salida,face:agua,
    description:'Surtidores de la plaza Circular',aliases:['Fuente de Emilio Pérez'],
    hour:16.19,pitch:.012}))return
  if(!vistaBarrio(city,'Oliveros',{key:'MiradoresPena',access:chaflan,
    description:'Casa Peña · Miradores de la Circular',aliases:['Balcones de los Telamones'],
    face:real?[110.17,493.586]:[90.38,497.13],hour:16.24,pitch:-.335}))return
  const inicio=zona.get('SurtidoresCircular'),miradores=zona.get('MiradoresPena')
  const plaza='Plaza de Emilio Pérez',alto=real?[106.131,503.47]:[74.648,505.86]
  const {leg,points,edges}=walkingPath(salida)
  if(real){
    // Rodear el aro de bronce por el sur y pasar entre los bancos
    // del Paseo y la fachada. Dejar libre el acceso al local del chaflán.
    leg(plaza,[91.72,517.6],[92.489,522.611],[95.623,526.481],sur,[103.2,525.49],
      [104.91,522.33],[105.14,520.37],[104.893,517.968],[103,511.842],alto)
    leg('Paseo de Almería',[106.671,494.04],casa.access)
  }else{
    leg(plaza,[74.53,523.309],[72.141,520.6],[72.723,518.32],[73.444,515.34],[73.35,511.542],alto)
    leg('Paseo de Almería',[74.57,497.272],casa.access)
  }
  const onCrossing=()=>false
  const paseo=inicio.parkWalk=casa.parkWalk={points,edges,activity:'PaseoCircular',
    from:'Plaza Circular',to:'Casa de los Telamones',hour:16.19,onCrossing,
    hint:'Rodea la fuente y busca las dos figuras que sostienen el mirador del Paseo',
    aliases:'Plaza de Emilio Pérez surtidores Casa de la Peña portal 81 atlantes'}
  const ramales=[[plaza,fuente.access,sur],[plaza,chaflan,alto]]
  if(real)ramales.push([plaza,edificio.access,salida])
  // Al dejar el coche en Gerona, salir a la acera de Previsión. El
  // acceso a la casa no obliga a completar la vuelta por los surtidores.
  const acercar=(v,carAccess,...pasos)=>{
    connectStreet(city,v,...pasos)
    Object.assign(v,{carAccess,continueOnFoot:true})
  }
  if(real){
    const coche=[80.91,513],acera=[[81.628,515.11],[82.981,510.464],edificio.access]
    const balcones=[...acera,[87.256,502.241]]
    acercar(inicio,coche,...acera)
    acercar(miradores,coche,...balcones)
    acercar(casa,coche,...balcones,chaflan,[96.09,492.76],[95.564,487.965])
  }else{
    const coche=[72.93,467.75],acera=[[72.88,466.97],[72.044,472.651]]
    acercar(casa,coche,...acera)
    acercar(miradores,coche,...acera,casa.access)
    const rambla=[100.31,535.8]
    acercar(inicio,rambla,rambla,[98.045,532.61],[93.052,529.766],[83.515,528.364],fuente.access)
  }
  const calles=[casa,miradores,inicio].map(v=>v.streetWalk).filter(Boolean)
  yield* linkFootpaths(city,[paseo],ramales,calles,onCrossing)
}
