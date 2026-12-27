import { places } from './almeria.js'
import { cotaCalle } from './casetas-calle.js'
import { forecourt } from './forecourt.js'
import { gate } from './goleta-plan.js'
import { distance } from './math.js'
import { M } from './mesh.js'
import { connectStreet } from './paseos.js'
import { surface } from './suelo.js'
import { rotuloPasaje } from './vistas-barrio.js'

const mismoSitio=entrada=>distance(entrada.p,gate)<.1

// La calle de servicio de las casetas es interior. Llegando en coche,
// bajar en Árbol del Paraíso, antes de la rotonda de Acebo. La acera
// desemboca en el mismo sitio que la visita a pie a la portada.
export function porLaPortada(city,vista,...puntos){
  const entrada=city.entrances.get(63)||places[63]
  if(!mismoSitio(entrada))return
  connectStreet(city,vista,entrada.access,entrada.p,...puntos)
  const calle=city.survey?[2838.31,217.67]:[2844,207.754]
  const borde=city.net.nearest(...calle,{drive:true,radius:2})
  if(vista.streetWalk && borde){
    vista.carAccess=[borde.x,borde.z]
    vista.continueOnFoot=true
  }
}

// Las parcelas terminan junto al primer cruce con el Paseo de la
// Feria. Entre la portada y el puesto de turrón queda libre el giro.
function losas(site,iz,de,desde,hasta){
  const u=(iz+de)/2,v=(desde+hasta)/2,w=de-iz,d=hasta-desde
  site.patch(u,v,w,d,0xc3b5a1,M.paving,cotaCalle,4.254)
  surface(site,[[iz,desde],[de,desde],[de,hasta],[iz,hasta]],cotaCalle)
}

export function explanada(world){
  const {city}=world,entrada=city.entrances.get(63)||places[63]
  if(!mismoSitio(entrada))return
  const local=city.map.source==='local'
  // La acera del carril bici ya la resuelve portada.js en el mapa real.
  // El paseo central del plano local va adoquinado y queda a la vista.
  const solado=()=>forecourt(world,[gate[0],gate[1],0],site=>{
    if(local){
      losas(site,-22.3,28.708,-14,-2.98)
      losas(site,-22.3,28.708,2.98,14)
    }else losas(site,7,28.708,-14,14)
    for(const s of [-1,1]){
      site.patch(17.854,5.673*s,21.708,.473,0x897c70,M.tile,-.047)
      site.patch(17.854,5.673*s,21.708,.134,0xeee0ca,M.tile,-.041)
    }
    const norte=site.p(8.151,-11)
    rotuloPasaje(city,'La Goleta','Casetas de la Feria',norte,site.p(8.151,-29),3.229)
    rotuloPasaje(city,'La Goleta','Paseo de la Feria',[2875.411,236],[2922.212,236],6.411)
  },35,348)
  if(world.aplazados)world.aplazados.push(solado)
  else solado()
}
