import { casasSocorro } from './casas-socorro.js'
import { offset } from './math.js'
import { paseoBarrio } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'
import { patioSocorro } from './patio-socorro.js'
import { plazaPavia } from './pavia-plan.js'

const barrio='La Chanca',hour=11.248
const enPavia=(x,z)=>offset(plazaPavia,x,z,plazaPavia[2])
const mercado=[[-934.46,116.559],[-938.175,117.47],[-941.89,118.38]]
const ancla=[[-952.134,115.169],[-952.946,112.455],[-953.758,109.741]]
const socorro=[[-992.672,87.291],[-995.067,87.637],[-997.462,87.983]]

function completo({vista}){
  const oeste=[[-965.701,113.524],[-972.915,115.683],[-975.001,116.307],
    [-978.01,117.207],[-982.463,119.367],[-986.393,120.376],[-988.47,120.478]]
  const subida=[[-988.866,113.133],[-990.417,102.281]]
  const n=offset([-990.575,96.22],-3.417,.07,1.397)
  const cerca=[-992.357,91.605],giro=[-943.033,113.091]
  const paso=enPavia(0,-20.916)
  const salida=[-924.338,124.972],quiosco=[-929.377,124.213]
  const inicio=vista('SalidaPavia','Salida de las barracas hacia el Ancla',salida,paso,-.133,[mercado[1],mercado[0],quiosco])
  const balcon=vista('BalconesAncla','Los balcones de la calle Ancla',ancla[0],[-966.34,110.83],-.239,
    [ancla[1]])
  const tintero=vista('ElTintero','El Tintero · Socorro 24',cerca,n,-.223,[socorro[1],socorro[0]],{
    aliases:['Espacio Cultural El Tintero','Asociación de Veteranos de Pescadería y La Chanca']})
  const fin=vista('PuertaSocorro','Antiguo Colegio del Socorro · Número 23',[-997.598,85.728],[-998.54,86.88],-.125,
    [socorro[1],socorro[2]])
  if(!inicio || !fin || !balcon || !tintero)return
  const p=walkingPath(salida)
  p.leg('Plaza de Pavía',quiosco,...mercado,giro,[-944.419,112.876])
  p.leg('Calle Ancla',...ancla,...oeste)
  p.leg('Calle Socorro',...subida,cerca,...socorro,fin.access)
  const ramales=[['Mercado de Pavía',salida,paso]]
  return {p,inicio,fin,ramales,cruces:[mercado,ancla,socorro]}
}

function local({vista}){
  const alfareria=[[-917.917,107.758],[-922,107.758],[-926.083,107.758]]
  const alboran=[[-976.567,98.69],[-978.265,95.803],[-979.963,92.916]]
  const colegio=[[-988.686,91.761],[-991.577,92.417],[-994.467,93.073]]
  const salida=[-912.306,104.995],portal=[-936.627,107.704],cerca=[-961.83,91.109]
  const poste=[-965.77,93.726],chaflan=[-971.51,96.186]
  const acera=[[-943.942,107.642],[-949.769,107.819],[-950.761,98.12],[-950.78,94.41],[-953.191,92.88],[-957.141,91.575]]
  const inicio=vista('SalidaPavia','Salida de las barracas hacia Alfarería',salida,[-896,106.711],-.146,
    [alfareria[1],alfareria[0]])
  const balcon=vista('BalconesAncla','Balcones de La Chanca',portal,[-945.65,112.8],-.346,
    [alfareria[1],alfareria[2]])
  const tintero=vista('ElTintero','El Tintero · Espacio cultural',cerca,[-964.11,94.73],-.145,
    [alboran[1],alboran[0],chaflan,poste,[-965.318,92.606]])
  const fin=vista('PuertaSocorro','Antiguo Colegio del Socorro',[-997.487,93.149],[-999.089,94.117],-.169,
    [colegio[1],colegio[2]])
  if(!inicio || !fin || !balcon || !tintero)return
  const p=walkingPath(salida)
  p.leg('Calle de la Alfarería',...alfareria,portal)
  p.leg('Balcones de La Chanca',...acera,cerca)
  p.leg('Calle de Alborán',[-965.318,92.606],poste,chaflan,...alboran)
  p.leg('Centro La Chanca · Pescadería',...colegio,fin.access)
  const ramales=[['Mercado de Pavía',salida,[-911.406,104.526],[-911.406,93.084],[-896,93.084]]]
  return {p,inicio,fin,ramales,cruces:[alfareria,alboran,colegio]}
}

export function* paseoSocorro(world){
  const {city}=world
  yield* casasSocorro(city)
  yield
  const mercado=city.vistasBarrio.get(barrio)?.get('Barracas')?.parkWalk
  if(!mercado)return
  const zona=paseoBarrio(city,barrio,hour)
  const datos=city.survey?completo(zona):local(zona)
  if(!datos)return
  const {p,inicio,ramales,cruces}=datos
  let {fin}=datos
  if(city.socorro){
    const banco=patioSocorro(world)
    yield
    const {ruta,p:q}=city.socorro
    p.leg('Vestíbulo del antiguo colegio',...ruta)
    p.leg('Patio del Socorro',q(-.26,-11.888),q(-8.434,-11.888))
    const acceso=[socorro[1],socorro[2],...p.points.slice(p.points.indexOf(fin.access))]
    const patio=zona.vista('PatioSocorro','Banco del patio del Socorro',banco.access,banco.face,-.176,acceso,
      {seat:banco.seat,aliases:['Centro La Chanca · Pescadería','Colegio Virgen del Socorro']})
    if(!patio)return
    p.leg('Patio del Socorro',patio.access)
    fin=patio
  }
  ramales.push(['Vuelta al quiosco de Pavía',...mercado.points])
  const ruta=inicio.parkWalk=fin.parkWalk={points:p.points,edges:p.edges,hour,activity:'PaseoSocorro',
    from:'Plaza de Pavía',to:city.socorro?'Patio del Socorro':'Colegio del Socorro',
    aliases:'La Chanca Pescadería Calle Ancla El Tintero centro biblioteca',
    hint:city.socorro?'Sigue los balcones del Ancla, cruza frente a las macetas de El Tintero y entra por el 23 hasta el patio.':
      'Deja atrás las barracas y busca el antiguo colegio frente a las casas de colores.'}
  yield* zona.enlazar(ruta,cruces,ramales)
}
