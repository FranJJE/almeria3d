import { mercadilloZapillo } from './zapillo-barrio-mercadillo.js'
import { balneario } from './zapillo-barrio-balneario.js'
import { comerciosPalmeral } from './zapillo-barrio-palmeral.js'
import { avenidaMadrid } from './zapillo-barrio-madrid.js'
import { islaCristina } from './zapillo-aceras.js'
import { paseoDelZapillo } from './paseo-zapillo.js'
import { primeraLinea } from './zapillo-playmar.js'
import { tresTorres } from './zapillo-torres.js'
import { terrazaPaseo } from './zapillo-paseo.js'

// Mercados y calles comerciales de los barrios del litoral.
export function* zapilloBarrio(world){
  yield* mercadilloZapillo(world)
  balneario(world)
  yield
  comerciosPalmeral(world.city)
  yield
  primeraLinea(world.city)
  if(tresTorres(world.city))terrazaPaseo(world)
  yield
  islaCristina(world)
  yield
  avenidaMadrid(world.city)
  yield
  yield* paseoDelZapillo(world.city)
}
