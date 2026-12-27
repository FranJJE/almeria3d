import { connectStreet } from './paseos.js'

// La calle más cercana a la entrada no es siempre la última por la que
// se puede llegar en coche. En las dos plazas cruzar desde el carril de
// llegada y rodear las mesas, los alcorques y la fuente por el lado libre.
export function accesosCatedral(city,centro){
  const casco=city.vistasBarrio.get('Casco histórico')
  const desde=(vista,...tramo)=>{
    if(!vista?.carAccess)return
    connectStreet(city,vista,vista.carAccess,...tramo)
    vista.continueOnFoot=!!vista.streetWalk
  }
  desde(casco?.get('Episcopal'))
  desde(casco?.get('SolPortocarrero'),[-257.8,228.939],[-258.814,222.133],[-258.394,218.234])
  desde(casco?.get('TerrazaCatedral'),[-260.571,174.621],[-262.753,175.314])
  desde(centro.get('Milagro'))
  desde(centro.get('JardinesMar'))
  desde(centro.get('VirgenMar'))
  desde(centro.get('Marimorena'),[-100.37,313.36],[-99.726,310.657],[-98.659,309.34])
}
