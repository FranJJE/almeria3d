import { linkFootpaths } from './enlaces-pie.js'
import { nearest } from './math.js'
import { connectStreet, walkingPath } from './paseos.js'

// La calle Hospital sube por el borde norte de la manzana. El patio
// comunica con esa calle por el zaguán y no tiene salida al sur.
const hospital=[[-374.97,294.42],[-390.237,288.872],[-397.322,287.111],[-401.959,287.682],
  [-404.73,286.976],[-434.733,283.187],[-453.014,280.093],[-456.468,279.767]]
const reina=[[-459.278,295.625],[-462.999,316.33],[-465.875,336.127],[-466.92,343.66]]
const escalera=[[-465.16,353.36],[-468.2,361.29]]
const parque=[[-470.36,365.06],[-473.805,364.685],[-484.286,360.819],
  [-497.726,355.195],[-503.538,353.263],[-517.849,347.761],[-523.729,345.305]]

export function* paseoHospital(city){
  const real=city.survey
  if(!real && city.map.source!=='local')return
  const zona=city.vistasBarrio?.get('Casco histórico')
  const museo=zona?.get('Murec'),patio=zona?.get('PatioHospital')
  const jardinero=zona?.get('Jardinero'),puerta=zona?.get('PuertaAlmeria')
  if(!museo || !puerta || !jardinero || real && !patio?.streetWalk)return
  const salida=real?patio:museo
  const {points,edges,leg}=walkingPath(salida.access),ramales=[],calles=[],cruces=[]
  const acceso=(v,p)=>{
    if(!v)return
    if(!v.streetWalk)connectStreet(city,v,p)
    if(!v.streetWalk)return
    v.continueOnFoot=true
    calles.push(v.streetWalk)
  }
  if(real){
    const salidaPatio=patio.streetWalk.points.slice(1,-1).reverse()
    leg('Zaguán del Hospital',...salidaPatio)
    leg('Calle Hospital',...hospital)
    leg('Calle de la Reina',...reina)
    leg('Escalera de la Reina',...escalera)
    leg('Parque Nicolás Salmerón',...parque,puerta.access)
    // Cruces ante el zaguán, Ciprés, Soledad y Pedro Jover. Al pie
    // del parque quedan la salida de los garajes y el cruce al andén.
    cruces.push([salidaPatio.at(-1),hospital[0]],[hospital[1],hospital[2]],[hospital[2],hospital[3]],
      [hospital[4],hospital[5]],[hospital[5],hospital[6]],[hospital[6],hospital[7]],[hospital[7],reina[0]],
      [parque[2],parque[3]],[parque.at(-1),puerta.access])
    ramales.push(['MUREC',hospital[0],museo.access],
      ['Casa del Jardinero',parque[1],jardinero.access])
    const cartel=zona.get('PanelMurec')
    if(cartel)ramales.push(['Atril del patio',patio.access,cartel.access])
    acceso(patio)
    acceso(cartel)
    acceso(museo,[-379.48,297.34])
    acceso(zona.get('Hospicio'),[-438.25,353.9])
    acceso(jardinero,[-476.82,366.03])
    acceso(puerta,[-523.18,348.13])
  }else{
    // En el plano aproximado la portada ya da al paseo del parque.
    leg('Casa del Jardinero',jardinero.access)
    leg('Parque de Nicolás Salmerón',[-473.162,359.597],[-481.1,356.48],[-508.3,346.39],
      [-519.8,341.9],[-531.048,337.389],puerta.access)
    cruces.push([points[2],points[3]],[points[4],points[5]])
    acceso(museo,[-432.53,371.99])
    acceso(jardinero,[-460.56,358.88])
    acceso(puerta,[-529.9,331.25])
  }
  const paso=(x,z)=>cruces.some(([a,b])=>nearest(x,z,a,b).d<1.69)
  const paseo=salida.parkWalk=puerta.parkWalk={points,edges,activity:'PaseoHospital',hour:9.421,
    from:real?'Patio del MUREC':'Hospital Provincial',to:'Puerta de Almería',
    hint:real?'Sal por el zaguán y baja la escalinata de la Reina hacia el Parque Viejo':
      'Pasa por la Casa del Jardinero y sigue el borde del parque hasta el enclave',
    aliases:'Museo Realismo Hospital Provincial Santa María Magdalena calle Reina Parque Viejo enclave arqueológico',
    onCrossing:paso}
  const porton=zona.get('PortonEnclave'),balsas=zona.get('Salazones')
  const paseos=[paseo]
  if(porton && balsas){
    const interior=porton.parkWalk,entrada=porton.access
    cruces.push([puerta.access,entrada])
    ramales.push(['Puerta de Almería',puerta.access,entrada])
    const parada=real?[-523.18,348.13]:[-529.9,331.25]
    acceso(porton,parada)
    connectStreet(city,balsas,parada,...interior.points.slice(0,-1))
    acceso(balsas,parada)
    paseos.push(interior)
  }
  yield* linkFootpaths(city,paseos,ramales,calles,paso)
}
