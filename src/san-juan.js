import { churreriaRamirez } from './san-juan-ramirez.js'
import { generalLuque } from './san-juan-luque.js'
import { iglesiaSanJuan } from './san-juan-templo.js'
import { connectStreet, walkingPath } from './paseos.js'
import { vistaBarrio } from './vistas-barrio.js'

const zona='Casco histórico'

export function* sanJuan(world){
  const {city}=world,templo=iglesiaSanJuan(city)
  if(!templo)return
  const {p}=templo,real=!!city.survey
  const iglesia={key:'Almedina',description:'San Juan de la Almedina',
    nombres:['Iglesia San Juan Evangelista','Iglesia de San Juan Evangelista','Mezquita Mayor','San Juan Evangelista','Iglesia de San Juan'],
    aliases:['Mezquita Mayor','San Juan Evangelista','Antigua mezquita de Almería','General Luque'],
    access:real?p(-4.918,8.678):p(.1,11.54),face:p(0,.27),pitch:real?-.266:-.239,hour:11.2}
  yield
  yield* generalLuque(world,templo)
  if(real){
    // Se conserva la llegada desde la calle de la Almedina. La visita
    // de la iglesia se centra ahora en la puerta de General Luque.
    const esquina={key:'CalleSanJuan',description:'San Juan · Calle de la Almedina',
      nombres:['Esquina de San Juan y Almedina','San Juan y Almedina'],
      access:[-649.536,146.138],face:[-660.44,142.54],pitch:-.158,hour:10.91,
      carAccess:[-649.561,148.442],continueOnFoot:true}
    const negocio=churreriaRamirez(city)
    if(negocio)connectStreet(city,negocio.arrival)
    const puerta=[-657.338,143.888]
    iglesia.carAccess=[-656.197,144.527]
    iglesia.continueOnFoot=true
    const {points,edges,leg}=walkingPath(iglesia.access)
    leg('Calle General Luque',p(-4.645,6.176),p(-13.494,6.17),[-662.34,142.812],[-659.436,142.916])
    leg('Calle San Juan',[-658.986,144.343],[-653.073,146.303])
    leg('Calle de la Almedina',esquina.access)
    iglesia.parkWalk=esquina.parkWalk={points,edges,activity:'PaseoSanJuan',hour:11.166,
      from:'San Juan de la Almedina',to:'Calle de la Almedina',
      hint:'Sigue la fachada hasta la esquina redonda y cruza San Juan hacia la calle de la Almedina',
      aliases:'San Juan Evangelista mezquita mayor General Luque Churrería Ramírez'}
    connectStreet(city,iglesia,puerta,[-659.436,142.916],[-662.34,142.812],p(-13.494,6.17),p(-4.645,6.176))
    connectStreet(city,esquina)
    vistaBarrio(city,zona,esquina)
  }else{
    iglesia.continueOnFoot=true
    iglesia.carAccess=[-656.38,140.65]
    connectStreet(city,iglesia)
  }
  vistaBarrio(city,zona,iglesia)
}
