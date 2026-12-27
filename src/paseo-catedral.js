import { calleCubo, paseoBendicho, rinconEspronceda } from './bendicho-plan.js'
import { offset } from './math.js'
import { walkingPath } from './paseos.js'
import { glorieta } from './plaza-virgen.js'

// Los extremos están en barrios distintos. Se sale del Palacio Episcopal y
// se llega al centro del paseo entre los setos, con el claustro a la espalda.
export function paseoCatedral(city,centro){
  const casco=city.vistasBarrio.get('Casco histórico')
  const inicio=casco?.get('Episcopal'),catedral=city.entrances.get(3),sol=casco?.get('SolPortocarrero')
  const celia=casco?.get('Bendicho'),sede=casco?.get('Espronceda'),fin=centro.get('JardinesMar')
  if(!inicio || !catedral || !sol || !celia || !sede || !fin)return
  const {leg,points,edges}=walkingPath(inicio.access)
  // Entrar por el crucero de mármol. Dejar las últimas sillas del hotel
  // a la izquierda antes de pasar entre el ciprés y los contrafuertes.
  leg('Plaza de la Catedral',[-283.945,150.511],catedral.access,[-267.08,165.77],
    [-265.441,175.225],[-264.933,179.552],[-263.481,184.042])
  leg('Calle Cubo',[-260.59,187.61],[-259.88,189.01],[-256.55,195.47],[-254,202.53],[-254.28,205.42],sol.access)
  leg('Plaza Bendicho',[-258.11,216.23],...calleCubo,[-252.781,234.091],...paseoBendicho)
  // Doblar por la acera de Murillo. La esquina frente a Cisneros tiene
  // un bolardo en la línea recta desde el extremo del jardín.
  leg('Calle Murillo',[-226.152,246.948],[-223.445,249.379])
  leg('Calle Cisneros',[-222.642,251.706],[-219.389,255.136],[-207.729,264.775])
  leg('Rincón de Espronceda',[-205.091,266.491],sede.access,rinconEspronceda[1])
  leg('Calle Cisneros',rinconEspronceda[0],[-202.56,283.64])
  leg('Calle Solís',[-190.09,283.77],[-166.13,288.16])
  leg('Calle Real',[-167.088,292.377],[-163.562,294.418],[-164.726,296.932])
  leg('Calle Gravina',[-162.288,298.149],[-127.331,310.374],[-123.208,311.962],[-120.597,312.945])
  // Del paso de Martínez Almagro al hueco entre el quiosco y el toldo.
  // El eje de la terraza termina contra el vaso de la fuente.
  const g=(u,v)=>offset(glorieta,u,v,glorieta[2])
  leg('Plaza de la Virgen del Mar',[-115.616,313.404],[-102.25,313.99],[-100.37,313.36],
    [-99.726,310.657],[-98.659,309.34],g(3.043,9.236),g(3.982,8.981),g(4.036,7.898),g(4.01,2.426),
    g(3.388,1.076),g(2.802,-.513),g(2.948,-4.573),fin.access)
  inicio.parkWalk=fin.parkWalk={points,edges,activity:'PaseoCatedral',from:'Catedral',to:'Virgen del Mar',
    hint:'Busca el Sol de Portocarrero, cruza los jardines de Bendicho y sigue por Solís y Gravina hasta la fuente',
    aliases:'Palacio Episcopal calle Cubo Celia Viñas Murillo Cisneros Espronceda Real Santo Domingo kiosco La Marimorena'}
}
