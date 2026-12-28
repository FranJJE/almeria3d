import { casasGredos } from './casas-gredos.js'
import { linkFootpaths } from './enlaces-pie.js'
import { nearest } from './math.js'
import { connectStreet, walkingPath } from './paseos.js'
import { rotuloPasaje, vistaBarrio } from './vistas-barrio.js'

const sierra='Calle Sierra de Gredos',huerto='Huerto de Villamaría'
const cruce=[[923.49,-1755.99],[925.86,-1750.65],[928.056,-1746.038]]

function enlazar(city,vista,coche,...via){
  vista.carAccess=coche
  vista.continueOnFoot=true
  connectStreet(city,vista,...via)
}

function juntoAlPuente(city,acera){
  const cauce={key:'CauceVillamaria',description:'El canal desde el puente de Gredos',
    access:[869.084,-1733.38],face:[822.337,-1783.349],pitch:.064,hour:15.237,
    aliases:'Villamaría rambla cauce Araceli'}
  const garajes={key:'CasasGredos',description:'Las dos cocheras de Sierra de Gredos',
    access:[912.69,-1735.44],face:[911.36,-1731.72],pitch:-.276,hour:11.081}
  const calle={key:'Siracusa',description:'Las rejas blancas de Virgen de Siracusa',
    access:[918.56,-1693.844],face:[915.39,-1705.11],pitch:-.122,hour:16.218}
  enlazar(city,calle,[912.513,-1699.166],[914.541,-1693.437])
  enlazar(city,cauce,[875.58,-1725.32],[870.527,-1722.76],[868.276,-1727.326])
  enlazar(city,garajes,[907.21,-1741.347],[910.605,-1743.06],[913.36,-1737.618])
  vistaBarrio(city,'Araceli',garajes)
  vistaBarrio(city,'Araceli',calle)
  if(!vistaBarrio(city,'Araceli',cauce))return []
  const orilla=[cauce.access,[881.261,-1734.66],[886.47,-1737.73],[889.44,-1738.45],acera]
  return [[sierra,...orilla]]
}

export function* paseoGredos(world,p){
  const {city}=world,real=!!city.survey
  const casas=yield* casasGredos(world)
  const vistas=city.vistasBarrio.get('Araceli'),llave=vistas?.get('RiegoVillamaria'),salida=vistas?.get('Villamaria')
  if(!llave || !salida || !p)return
  const fondo={key:'BancalesVillamaria',description:'Entre los bancales de Villamaría',
    access:p(-.346,-5.171),face:p(0,7.4),pitch:.035,hour:15.861}
  const casa={key:'Gredos4',description:'Sierra de Gredos, 4 · La puerta de forja',
    access:real?[928.952,-1745.832]:[900.117,-1747.113],
    face:casas?.face || (real?[931.72,-1742.29]:[895.66,-1747.97]),pitch:-.198,hour:17.31}
  const pasillo=[p(0,-2.433),p(.02,4.421),llave.access,salida.access]
  const acera=real?[[887.96,-1743.81],[891.16,-1740.153],[896.579,-1742.9],[903.68,-1746.391],
    [912.76,-1750.89],[918.42,-1753.671]]:[[882.461,-1748.329],[891.891,-1741.646],[895.284,-1740.854]]
  const entrada=real?[[891.88,-1733.64],acera[1],acera[0]]:[[898,-1738],...acera.slice().reverse()]
  const coche=real?[895.57,-1735.49]:[901,-1741.66]
  enlazar(city,salida,coche,...entrada)
  enlazar(city,llave,coche,...entrada,salida.access)
  enlazar(city,fondo,coche,...entrada,...pasillo.slice().reverse())
  if(real)enlazar(city,casa,[929.84,-1752.72],...cruce.slice(1))
  else enlazar(city,casa,[900.643,-1741.361],[904.1,-1745.75])
  if(!vistaBarrio(city,'Araceli',fondo) || !vistaBarrio(city,'Araceli',casa))return
  const inicio=vistas.get(fondo.key),fin=vistas.get(casa.key)
  if(casas){
    const {access,face,pitch,carAccess,streetWalk,continueOnFoot}=casa
    casas.arrival={access,face,pitch,carAccess,streetWalk,continueOnFoot}
  }
  const ruta=walkingPath(inicio.access)
  ruta.leg(huerto,...pasillo)
  ruta.leg(sierra,...acera)
  if(real)ruta.leg('Paso de peatones de Sierra de Gredos',...cruce)
  ruta.leg(sierra,fin.access)
  const paseo=inicio.parkWalk=fin.parkWalk={points:ruta.points,edges:ruta.edges,
    activity:'PaseoGredos',from:'Huerto de Villamaría',to:'Sierra de Gredos, 4',hour:fondo.hour,
    hint:real?'Pasa por la llave azul, sal del huerto y sube por la acera hasta el paso de peatones':
      'Pasa por la llave azul y rodea la casa hasta la puerta de forja',
    aliases:'Araceli tomates llave riego bancales casas ladrillo Villamaría Gredos'}
  for(let i=1;i<ruta.points.length;i++)rotuloPasaje(city,'Araceli',ruta.edges[i-1].road.name,ruta.points[i-1],ruta.points[i],1.239)
  const desvio=real?juntoAlPuente(city,acera[1]):[]
  const calles=[salida.streetWalk,casa.streetWalk,vistas.get('CauceVillamaria')?.streetWalk].filter(Boolean)
  yield* linkFootpaths(city,[paseo],desvio,calles,(x,z)=>real && nearest(x,z,cruce[0],cruce[2]).d<1.46)
}
