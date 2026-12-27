import { autos } from './autos-choque.js'
import { barca } from './barca-feria.js'
import { carcel } from './carcel-feria.js'
import { gigant } from './gigant-feria.js'
import { jet, raton } from './montana-feria.js'
import { latigo } from './latigo.js'
import { atraccion } from './pista-feria.js'
import { parcelaNoria, wheel } from './goleta-plan.js'

// Los dos brazos altos flanquean la rueda de A-14. La plataforma
// del Látigo queda frente a ellos y se abre al pasillo transversal.
// En el plano aproximado se mantiene el grupo junto a la noria original.
export function* atracciones(world,solid){
  const {city}=world
  if(!city.survey && city.map.source!=='local')return
  const [x,z,a]=city.survey?parcelaNoria:wheel
  yield* atraccion(world,solid,carcel,city.survey?3024:x+13.92,z,a)
  yield* atraccion(world,solid,gigant,city.survey?3037.48:x+28.74,z,a)
  const pista=city.survey?[3023,583.5,0]:[3070,325.7,Math.PI]
  city.latigoFerial=yield* atraccion(world,solid,latigo,...pista)
  const coches=city.survey?[3021.45,559,0]:[3093,444,Math.PI/2]
  const barco=city.survey?[3011.66,520.8,Math.PI]:[2876.96,693,-Math.PI/2]
  yield* atraccion(world,solid,autos,...coches)
  yield* atraccion(world,solid,barca,...barco)
  const costa=city.survey?[3021.35,479.65,Math.PI]:[2876,441,-Math.PI/2]
  const cabo=city.survey?[2967.9,602.51,0]:[2876.96,578,-Math.PI/2]
  yield* atraccion(world,solid,raton(),...costa)
  yield* atraccion(world,solid,jet(),...cabo)
}
