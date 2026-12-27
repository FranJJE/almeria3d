import { almacenAzara, casaMikami, cerveceria, esquinaReal, herbolario, juanjo, mikami } from './azara.js'
import { arte21, barcelona, chato, coShopping, orion, suitie, valenciano } from './escaparates-tiendas.js'
import { contorno, frente } from './levante-arquitectura.js'
import { alta, colocar } from './locales-centro.js'
import { antiguaSala, casaBarcelona, casaChato, casaValenciano, casaVeintiocho, esquinaPerea,
  galeriaArte, lectoralSirvent, salaVeintiseis } from './pares-tiendas.js'
import { casasReal, edificioReal, mesaTiendas, plazuela, toneles, veladoresReal } from './plazuela-real.js'
import { paseoJovellanos } from './paseo-jovellanos.js'
import { encuadrar, portadaLectoral, puertaTiendas, vistaSirena } from './portales-tiendas.js'
import { casaChumbera, chumbera, lopeDeVega, manzanaReal, palaceteJovellanos, quincho, real31 } from './real-jovellanos.js'

const tiendas='Calle de las Tiendas',jovellanos='Calle Jovellanos'

// Los puntos de negocio del extracto no siempre caen en el mismo
// paño que la puerta. Reutilizar su ficha, incluso al cambiar de finca.
// Se ordenan los huecos antes de que el plano construya su índice.
function situar(b,i,nombre,a,j,l,r,numero,modelo,nombres=[],calle=tiendas){
  const fila=b?.facades?.get(i),t=fila?.find(q=>q.title===nombre)
  if(!t || !a || r>frente(contorno(a),j).w)return
  const otras=(a.facades?.get(j)||[]).filter(q=>q!==t)
  if(otras.some(q=>q.l<r && q.r>l))return
  fila.splice(fila.indexOf(t),1)
  if(!fila.length)b.facades.delete(i)
  Object.assign(colocar(t,a,j,l,r),{modelo,nombres,number:numero,street:calle})
  ;(a.facades??=new Map()).set(j,[...otras,t].sort((a,b)=>a.l-b.l))
  return t
}

export function* realTiendas(world,finca){
  const {city}=world
  const alzado=(b,caras,pintar,altura)=>{
    if(!b)return
    for(const i of caras){
      ;(b.frentesCentro??=[])[i]=pintar
      if(altura)(b.dintelesCentro??=[])[i]=city.land.base(b.cx,b.cz)+altura
    }
  }
  // En el límite del barrio el generador comercial ya preparó otras
  // caras de estas tres fincas. Conservarlas y sustituir sólo la puerta
  // genérica del frente que ahora recibe un local identificado.
  const comercial=(x,z)=>{
    const b=city.blocks.cell(x,z).find(t=>Math.hypot(t.cx-x,t.cz-z)<.052 &&
      t.type==='commercial' && !t.modelo && !t.modelled && !t.passages)
    if(b?.comercio?.entrada?.i===0)delete b.comercio.entrada
    return b
  }
  // Tiendas 20 y 22. Primero se despeja el escaparate de la galería.
  const almacen=finca(-177.84,-96.97),arte=finca(-170.02,-103.65),perea=finca(-163.3,-111.07)
  alzado(perea,[5,6],esquinaPerea,3.985)
  alzado(arte,[2],galeriaArte)
  alzado(finca(-168.16,-103.63),[4],galeriaArte)
  alzado(almacen,[6,7],casaBarcelona)
  alzado(finca(-176.72,-99.35),[7,8],casaBarcelona)
  const textiles=situar(arte,2,'Almacenes Barcelona',almacen,7,.053,7.626,'22',barcelona)
  encuadrar(city,textiles,6.343,2.177,3.319,-.222)
  if(almacen){
    const portal=alta(city,almacen,6,.086,2.182,'door','','24',puertaTiendas,tiendas)
    encuadrar(city,portal,4.373,1.562,1.174,-.218)
  }
  const galeria=situar(perea,5,'Arte 21',arte,2,.149,3.569,'20',arte21,['Arte21','Galería de Arte 21','Arte21 Espacios de Arte'])
  encuadrar(city,galeria,4.339,1.985,1.816,-.207)
  const sala=comercial(-182.43,-89.23)
  if(sala){
    alzado(sala,[5],salaVeintiseis)
    const entrada=alta(city,sala,5,.051,5.817,'door','','26',antiguaSala,tiendas)
    if(entrada)entrada.nombres=['LaOficina','Antigua sala de LaOficina','LaOficina Producciones Culturales']
    encuadrar(city,entrada,.468,1.798,3.187,-.175)
  }
  yield
  const tienda=finca(-188.67,-84.87),tasca=comercial(-186.05,-73.63)
  alzado(tienda,[11],casaVeintiocho)
  alzado(tasca,[0],casaChato)
  const bar=situar(tienda,11,'Taskilla el chato',tasca,0,.047,6.061,'30',chato,
    ['La Taskilla El Chato','El Chato','La Tasquilla El Chato'])
  if(bar){
    bar.title='Taskilla El Chato'
    encuadrar(city,bar,.603,2.501,3.011,-.202)
    const local=alta(city,tienda,11,2.104,5.956,'fashion','Co-Shopping','28',coShopping,tiendas)
    if(local)local.nombres=['CoShopping','Co Shopping Almería']
    encuadrar(city,local,1.154,2.154,4.617,-.24)
  }
  const juan=finca(-198.37,-81.87),bazar=finca(-210.34,-72.73)
  alzado(juan,[0,12],lectoralSirvent,3.725)
  alzado(bazar,[4,5],casaValenciano,3.771)
  const comics=situar(juan,0,'Comic Orión',juan,0,3.362,8.802,'32',orion,['Cómic Orión','Orión Game Store','Orión Cómics'])
  encuadrar(city,comics,2.188,2.481,6.244,-.281)
  if(juan){
    const portal=alta(city,juan,12,7.642,10.102,'door','','2',portadaLectoral,'Calle Lectoral Sirvent')
    if(portal)portal.nombres=['Antigua Droguería Juanjo','Lectoral Sirven 2']
    encuadrar(city,portal,4.936,.526,8.832,-.267)
  }
  const regalos=situar(bazar,5,'El Valenciano',bazar,4,.059,10.503,'34',valenciano,['Bazar El Valenciano','El Valenciano Lectoral Sirvent'])
  encuadrar(city,regalos,9.514,2.884,5.356,-.234)
  yield
  // Los comercios de La Sirena dan a las dos calles. No se repite
  // la ficha de Natura en su escaparate de vuelta hacia Las Tiendas.
  const sirena=comercial(-159,-77.48),moda=finca(-167.98,-69.52),esquina=finca(-180.6,-66.88)
  alzado(sirena,[0,6,7,8],almacenAzara,3.943)
  alzado(moda,[15],casaMikami,4.027)
  alzado(esquina,[4,5,6],esquinaReal,3.769)
  const drogueria=situar(sirena,6,'Juanjo',sirena,6,2.976,9.029,'13',juanjo,
    ['Droguería Juanjo','Droguería y Perfumería Juanjo'],'Calle Azara')
  const natura=situar(sirena,7,'Santiveri',sirena,7,2.591,8.463,'25',herbolario,
    ['Herbolario Natura','Santiveri Azara'])
  encuadrar(city,drogueria,8.348,1.768,6.003,-.146)
  encuadrar(city,natura,7.871,2.735,5.527,-.131)
  const mural=sirena && alta(city,sirena,8,2.66,5.546,'door','','25',puertaTiendas,tiendas)
  vistaSirena(city,mural)
  if(esquina){
    const portal=alta(city,esquina,4,.104,3.222,'door','','29',puertaTiendas,tiendas)
    encuadrar(city,portal,4.008,3.688,1.664,-.145)
  }
  const cerveza=situar(moda,15,'Cervecería Las Tiendas',sirena,8,5.563,11.925,'25',cerveceria,
    ['Bar de las Tiendas','Cervecería Bar de las Tiendas'])
  const ropa=situar(moda,15,'Mikami',moda,15,6.178,10.322,'27',mikami,['MiKami','Mi Kami'])
  if(cerveza)mesaTiendas(world,sirena,8,10.583)
  encuadrar(city,cerveza,4.213,2.275,8.77,-.254)
  encuadrar(city,ropa,6.489,1.741,8.558,-.252)
  if(esquina)toneles(world,esquina)
  yield
  // Boca de Jovellanos y acceso a Lope de Vega junto a Casa Puga.
  const cafe=finca(-218.32,-64.875),asador=finca(-225.645,-36.895)
  alzado(cafe,[0,7],casaChumbera,4.378)
  alzado(asador,[1,2,3],lopeDeVega,3.448)
  alzado(finca(-198.925,-24.185),[18,19],palaceteJovellanos,3.713)
  const quinchoBar=situar(asador,2,'El Quincho',asador,2,.077,4.466,'9',quincho,['Bar El Quincho','Tapería El Quincho'],jovellanos)
  encuadrar(city,quinchoBar,2.637,2.841,.327,-.352)
  const chumberaBar=situar(cafe,7,'La Chumbera',cafe,7,2.513,12.213,'10',chumbera,['Café La Chumbera'],jovellanos)
  if(chumberaBar){
    const boutique=alta(city,cafe,0,5.132,10.179,'fashion','Suitié','36',suitie,tiendas)
    encuadrar(city,boutique,4.717,2.847,7.901,-.231)
    encuadrar(city,chumberaBar,9.623,6.084,7.501,-.327)
    mesaTiendas(world,cafe,0,3.732,true)
  }
  yield
  const chaflan=finca(-197.805,-48.305),real=finca(-159.38,-37.38)
  alzado(chaflan,[0,1,2,3,4],manzanaReal,4.263)
  alzado(finca(-171.45,-59.405),[0],casasReal)
  alzado(finca(-164.46,-50.43),[18],casasReal,3.594)
  alzado(real,[14],edificioReal,4.497)
  if(chaflan){
    const local=alta(city,chaflan,4,9.235,25.846,'food','Real 31','31',real31,tiendas)
    if(local){
      local.nombres=['Restaurante Real 31','Real31']
      mesaTiendas(world,chaflan,4,21.557)
      encuadrar(city,local,21.641,2.664,16.914,-.25)
    }
  }
  const taberna=situar(chaflan,2,'La Plazuela',real,14,.137,15.46,'9',plazuela,
    ['Jovellanos 1','Calle Jovellanos 1','Restaurante Casco Antiguo','Casco Antiguo','Fuente de la calle Jovellanos','Fuente de la bola'],'Calle Real')
  if(taberna){
    veladoresReal(world,real)
    encuadrar(city,taberna,7.791,6.303,9.79,-.205)
  }
  yield
  yield* paseoJovellanos(city,mural?.arrival,taberna?.arrival)
}
