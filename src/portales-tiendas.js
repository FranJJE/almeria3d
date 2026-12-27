import { numero, porton } from './huecos-tiendas.js'
import { along, offset } from './math.js'

// Los números son de portal. El 25 tiene una fachada de vuelta por
// Azara y se comparte con los dos negocios de la planta baja.
export function puertaTiendas(m,t,w,h,detalle){
  const n=t.number
  if(n==='25'){
    porton(m,0,0,w-.453,h-.497,detalle,0x887567,true)
  }else if(n==='24'){
    porton(m,0,-.037,1.214,h-.804,detalle,0x342f2b,true)
  }else porton(m,0,0,1.337,h-.536,detalle,0x615347)
  if(detalle)numero(m,w/2-.214,h-1.153,n)
  return true
}

export function portadaLectoral(m,t,w,h,detalle){
  porton(m,0,-.038,1.067,2.578,detalle,0x665145,true)
  if(detalle)numero(m,.821,2.53,'2')
  return true
}

// El extremo de Perea y el de Lectoral Sirvent terminan en la franja
// de mármol. Dejar el coche unos metros más arriba incluso si la visita
// empieza en el propio cruce, donde impediría pasar a pie o en bici.
function accesoCoche(city,access){
  const via=city.net.nearest(...access,{drive:true,radius:120,filter:e=>!e.road.private})
  if(!via)return
  const {e,x,z,t}=via
  if(e.road.name==='Calle Lectoral Sirvent' || e.road.name==='Calle Perea')
    return along(e.a,e.b,Math.min(.83,t+12.6/e.len))
  return [x,z]
}

// Ver los dos extremos del local sin que la cámara entre en la casa
// de enfrente. Las distancias se miden desde el borde de la parcela.
export function encuadrar(city,t,u,v,d,pitch){
  if(!t)return
  const a=Math.atan2(t.dz,t.dx)
  const p=(u,v)=>offset(t.wall,u-t.u,v,a)
  const access=p(u,v)
  if(city.collision(...access,.418) || city.net.surface(...access,.334,true))return
  t.arrival={access,face:p(d,.156),pitch,carAccess:accesoCoche(city,access)}
}

// A pie de portal no se ve el mural, que está en una medianera alta.
// Desde el cruce se distinguen la vela, el rótulo y el borde de la azotea.
export function vistaSirena(city,t){
  if(!t)return
  const access=[-190.428,-66.062]
  t.nombres=['La Sirena','Almacenes La Sirena','Antiguos Almacenes La Sirena','Mural de La Sirena']
  t.arrival={access,face:[-169.386,-77.605],pitch:-.322,carAccess:accesoCoche(city,access),
    description:'La Sirena · medianera desde Real'}
}
