import { accesoLocal, climb, planoJardin } from './fortress-plan.js'
import { along, offset } from './math.js'
import { paseoBarrio } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'
import { patioBaraka } from './patio-baraka.js'
import { districtRooms } from './rooms.js'

const barrio='Casco histórico',hour=16.247

export function* paseoAlmanzor(world){
  const {city}=world,real=!!city.land.ascent
  const zona=city.vistasBarrio?.get(barrio),fin=zona?.get('Culebra')
  if(!city.baraka || !fin)return
  const {fachada,yaw}=city.baraka
  const {vista,llegar,enlazar}=paseoBarrio(city,barrio,hour)
  // En el trazado local La Hoya se cruza con Almanzor. Pasar por las
  // dos cebras al este del cruce deja libre la parada del tren turístico.
  const cruce=real?[[-529.511,9.001],[-529.217,4.95],[-528.923,.898]]:
    [[-533.871,24.774],[-534.437,21.863],[-535.003,18.951]]
  const hoya=[[-548.144,20.54],[-550.003,18.252],[-551.862,15.964]]
  const cruces=real?[cruce]:[cruce,hoya]
  const borde=real?[]:[[-539.769,26.497],[-538.827,26.347],[-536.536,25.628]]
  const portal=offset(fachada,real?-.857:-1.481,1.664,yaw)
  const via=walkingPath(portal)
  via.leg(real?'Calle Joaquín Santiesteban':'Calle Almanzor',...borde,...cruce)
  const justicia=zona.get('Justicia')
  const {p,culebra}=planoJardin(real)
  if(real){
    via.leg('Pie de la Alcazaba',zona.get('Baraka').access,[-535.506,.428],[-548.43,2.973],[-554.25,2.09])
    // Conservar los dos tornantes de la escalinata y los quiebros bajo
    // las puertas. La tercera componente de cada rellano es la cota.
    const huellas=climb.map(([x,z])=>[x,z])
    via.leg('Puerta de la Guardia',...huellas.slice(0,6))
    via.leg('Puerta de la Justicia',...huellas.slice(6,14),justicia.access)
    via.leg('Primer recinto',...huellas.slice(15),[-582.49,-52.26],[-587.32,-62.02],p(-1.85,-.37),p(-1.85,4.2))
  }else{
    const [a,b,c]=accesoLocal
    via.leg('Calle de la Hoya',[-542.397,19.442],[-545.643,20.617],...hoya)
    via.leg('Pie de la Alcazaba',[-558.121,19.571],[-563.27,23.338],[-566.9,24.616],
      [-567.7,25.123],[-568.552,25.103],along(a,b,.083))
    via.leg('Puerta de la Justicia',b,justicia.access)
    via.leg('Primer recinto',c,p(-3.07,culebra-2.4))
  }
  via.leg('Fuente de la Culebra',fin.access)
  const {points,edges}=via
  const calle=points.slice(points.indexOf(real?cruce[1]:hoya[1]))
  const puerta=points.slice(1,points.indexOf(calle[0])+1).reverse()
  const inicio=vista('PortalBaraka','Almedina Baraka · Almanzor 27',portal,offset(fachada,real?-.857:.41,0,yaw),
    -.203,puerta,{roomId:districtRooms.baraka,aliases:['Tetería','Patio de Baraka','Té moruno']})
  if(!inicio)return
  llegar(justicia,calle.slice(0,calle.indexOf(justicia.access)))
  llegar(fin,calle.slice(0,-1))
  const ruta=inicio.parkWalk=fin.parkWalk={points,edges,hour,activity:'PaseoAlmanzor',
    from:'Tetería Almedina Baraka',to:'Fuente de la Culebra',
    aliases:'Subida a la Alcazaba Almedina Almanzor Justicia primer recinto',
    hint:'Cruza frente a la tetería y sigue la escalinata hasta la primera fuente de los jardines.'}
  // El coche debe quedar en La Hoya. En Almanzor, la locomotora
  // se detendría en las marcas al encontrar el coche tras el paso.
  if(!real)inicio.carAccess=justicia.carAccess=fin.carAccess=[-553.211,20.859]
  patioBaraka(city,fachada,yaw,inicio)
  yield
  yield* enlazar(ruta,cruces)
}
