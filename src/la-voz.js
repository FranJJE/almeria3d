import { prepararLaura } from './edificio-laura.js'
import { contorno, frente } from './levante-arquitectura.js'
import { alta, colocar, fincasCentro } from './locales-centro.js'
import { offset } from './math.js'
import { connectStreet } from './paseos.js'
import { redaccion } from './redaccion.js'
import { vistaBarrio } from './vistas-barrio.js'

const avenida='Avenida del Mediterráneo',nombre='La Voz de Almería'

// La dirección del extracto se proyectaba sobre el escaparate de Valsan.
// Conservar la ficha y moverla a la puerta bajo el torreón sur. En el
// plano aproximado usar la finca que da a la vía de servicio de la avenida.
export function laVoz(city){
  const real=city.survey,finca=fincasCentro(city)
  const bajo=real?finca(1465.96,513.42):finca(1486.33,493.76)
  if(!bajo || contorno(bajo).length!==(real?6:4))return
  const planta=real?finca(1464.04,515.4):bajo
  if(!planta || real && (!planta.minHeight || contorno(planta).length!==10))return
  const lado=real?2:3,{w,yaw}=frente(contorno(bajo),lado)
  let ficha
  if(real){
    const locales=bajo.facades?.get(4)
    if(locales?.length!==1 || locales[0].title!==nombre || bajo.facades.has(lado))return
    bajo.facades.delete(4)
    bajo.facades.set(lado,locales)
    ficha=colocar(locales[0],bajo,lado,.073,w-.073)
  }
  const anchoTorre=prepararLaura(city,bajo,planta)
  const ancho=real?w:anchoTorre
  if(!real){
    ficha=alta(city,bajo,lado,.073,ancho-.073,'office',nombre,'159',null,avenida)
    if(!ficha)return
  }
  const p=(u,v)=>offset(ficha.wall,u,v,yaw)
  const marquesina=city.land.base(...ficha.wall)+3.18
  city.addCeiling(...p(0,.61),ancho,1.34,yaw,marquesina)
  city.fixture(p(0,.84),marquesina-.04,.936)
  const carAccess=real?p(-3.852,11.316):p(.825,5.222)
  // Reservar el espacio de aparcamiento. El último tramo a pie cruza
  // el bordillo a unos metros del coche, también al salir de la redacción.
  const acera=real?p(-.216,7.211):p(-3.236,1.817)
  const puerta={key:'PortalLaura',description:'Edificio Laura · Mediterráneo 159',
    access:p(0,1.812),face:ficha.wall,pitch:-.192,carAccess,continueOnFoot:true,
    nombres:['Redacción de La Voz','Cadena SER Almería','Avenida del Mediterráneo 159']}
  connectStreet(city,puerta,acera)
  const sala=redaccion(city,ficha.wall,yaw,puerta)
  vistaBarrio(city,'Cortijo Grande',{...puerta,roomId:sala.id})
  const vista={key:'LaVoz',description:'La Voz de Almería · Cadena SER',hour:10.46,
    access:real?p(-16.65,7.55):p(-12.56,4.472),
    face:real?p(3.14,-9.46):p(4.18,-.9),pitch:real?-.259:-.446,
    carAccess,continueOnFoot:true,nombres:['Edificio Laura','Edificio de La Voz de Almería'],aliases:['Radio Almería','periódico']}
  connectStreet(city,vista,real?p(-8.162,7.215):acera)
  vistaBarrio(city,'Cortijo Grande',vista)
  Object.assign(ficha,{street:avenida,number:'159',nombres:['La Voz','Cadena SER','SER Almería'],
    aliases:'Edificio Laura radio prensa redacción periódico',arrival:puerta})
}
