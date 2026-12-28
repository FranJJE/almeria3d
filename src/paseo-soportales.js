import { miradorCIP } from './mirador-cip.js'
import { paseoBarrio } from './paseo-barrio.js'
import { pasoReal } from './paseo-jovellanos.js'
import { pasoMariana } from './paseo-tiendas.js'
import { walkingPath } from './paseos.js'
import { districtRooms } from './rooms.js'

const hora=16.09,soportal='Soportales de la Plaza Vieja'

export function* paseoSoportales(world){
  const {city}=world,real=city.survey
  const plaza=city.entrances.get(7)
  if(!city.plazaVieja || !plaza?.streetWalk)return
  const {lados,portal}=city.plazaVieja
  const [norte,este,sur,oeste]=lados
  const {vista,enlazar}=paseoBarrio(city,'Centro',hora)
  // Los ejes de las cuatro crujías siguen la traza de los arcos. En
  // el plano local la entrada de Jovellanos atraviesa el ala de las Claras.
  const boca=real?este.p(39.6,-35.2938):[-246,-31]
  const pasaje=real?[este.p(32.17,-34.86),este.p(18.234,-33.788),este.p(7.23,-32.85),
    este.p(5.41,-31.962),este.p(5.734,-22.38),este.p(5.828,-10.39),este.p(5.945,-4.47),este.p(6.068,0)]:[este.p(27.994,0)]
  const bajo=este.p(real?27.724:35.116,0)
  const hotel=sur.p(12.014,0),bajada=sur.p(real?19.26:45.032,0)
  const juzgado=oeste.p(oeste.centro+(real?8.557:9.044),0)
  const reloj=oeste.p(oeste.centro,0),puerta=norte.p(portal.x,0)
  const mariana=city.net.names.get('Calle Mariana')?.edges
  if(real && !mariana?.[0]?.road.casco)return
  const {escalera,tiendas,esquina,acera}=real?pasoMariana(mariana):{}
  const entrada=real?[[-248.03,-17.67],...escalera,sur.A]:[[-311,11.77],bajada]
  const clarisas=real?[...entrada,bajo]:[...entrada,hotel,sur.A,bajo]
  const galeria=real?[...entrada,hotel,bajada,oeste.A,reloj]:[...entrada,oeste.A,reloj]
  const inicio=vista('ClarasVieja',real?'Portada de las Claras en Jovellanos':'Jovellanos y la galería de las Claras',
    boca,real?este.p(42.286,-31.62):pasaje[0],real?-.309:-.106,[...clarisas,...pasaje.toReversed()])
  vista('SoportalClaras','Los arcos del convento de las Claras',bajo,oeste.p(oeste.centro,0),-.253,clarisas.slice(0,-1))
  vista('ArcoJuez','El pasaje de la calle Juez',juzgado,oeste.p(oeste.centro+8.557,-7.568),-.089,galeria)
  const fin=vista('PuertaCIP','Ascensor del Centro de Interpretación Patrimonial',puerta,norte.p(portal.x,-2),-.116,
    [...galeria,juzgado,norte.A],{roomId:districtRooms.cip,aliases:['CIP','Mirador Plaza Vieja','Pósito']})
  if(!inicio || !fin)return
  yield
  miradorCIP(world,fin)
  yield
  const paseo=walkingPath(inicio.access)
  paseo.leg('Calle Jovellanos',...pasaje.slice(0,4))
  if(real)paseo.leg('Calle Marín',...pasaje.slice(4))
  paseo.leg('Convento de las Claras',bajo,sur.A)
  paseo.leg('Soportal de Mariana',hotel,bajada,oeste.A)
  paseo.leg('Casas Consistoriales',reloj,juzgado,norte.A)
  paseo.leg(soportal,puerta)
  const ruta=inicio.parkWalk=fin.parkWalk={points:paseo.points,edges:paseo.edges,hour:hora,
    activity:'PaseoSoportales',from:'Jovellanos',to:'Mirador de la Plaza Vieja',
    aliases:'Jovellanos Claras Mariana Pósito Ayuntamiento Casas Consistoriales CIP',
    hint:'Rodea la plaza bajo los arcos, pasa junto al reloj y entra en el CIP para subir al mirador.'}
  const calles=real?[
    ['Calle Marín',pasaje.at(-1),este.p(5.738,1.416),este.p(4.386,3.126),este.p(.274,3.172),
      este.p(-.043,2.361),este.A,puerta],
    ['Calle Real',...pasoReal],
    ['Calle de las Tiendas',...tiendas,esquina],
    ['Calle Jovellanos',esquina,este.p(46.049,-36.834),este.p(42.32,-35.336),boca],
    ['Calle Mariana',esquina,...acera,escalera[0]]]:
    [['Calle Jovellanos',boca,[-196,-31]],['Plaza de la Constitución',pasaje[0],este.A,puerta]]
  yield* enlazar(ruta,[],calles)
}
