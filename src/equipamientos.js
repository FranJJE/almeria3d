import { museoPakyta, espacioDos } from './museos.js'
import { bibliotecas } from './bibliotecas.js'
import { kina } from './kina.js'
import { kioskoMatias } from './kiosko-matias.js'
import { quinientas } from './quinientas.js'
import { santaTeresa } from './santa-teresa.js'
import { espirituSanto } from './espiritu-santo.js'
import { centroAltamira } from './altamira.js'

export function* equipamientos(world){
  const {city}=world
  museoPakyta(world)
  yield
  espacioDos(world)
  yield
  bibliotecas(city)
  santaTeresa(city)
  kina(world)
  yield
  quinientas(world)
  yield
  yield* kioskoMatias(world)
  yield
  espirituSanto(city)
  centroAltamira(city)
  yield
}
