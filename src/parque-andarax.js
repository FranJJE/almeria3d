import { accesosAndarax } from './andarax-acceso.js'
import { jardinesAndarax } from './andarax-jardines.js'
import { alamedas } from './andarax-sombra.js'
import { pergolas } from './andarax-pergolas.js'
import { paseoAndarax } from './paseo-andarax.js'
import { bandstand } from './templete.js'

export function* parqueAndarax(world){
  const {city}=world
  if(!city.survey)bandstand(world)
  yield
  yield* pergolas(world)
  yield* paseoAndarax(city)
  yield* jardinesAndarax(world)
  yield* accesosAndarax(world)
  yield* alamedas(world)
}
