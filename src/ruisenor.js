import { casaRuiseñor } from './casas-ruisenor.js'
import { contorno, frente } from './levante-arquitectura.js'
import { alta, fincasCentro } from './locales-centro.js'
import { bounds, offset } from './math.js'
import { esquinaMirlo, mueblesRuiseñor } from './mirlo.js'

const origen=[1335.89,-990.65]
export const ruiseñor=(u,v)=>offset(origen,u,v,-1.259644)
export const calleLocal=(u,v)=>offset([1336,-1026],u,v,-1.453688)

// Algunas parcelas pequeñas quedan fuera del extracto. Medir los fondos
// en el eje de Ruiseñor, recortados contra las traseras ya levantadas de
// Ave del Paraíso. Las caras delanteras dejan 1,6 m hasta el bordillo.
function añadir(city,puntos,altura){
  const points=puntos.map(([u,v])=>ruiseñor(u,v)),box=bounds(points)
  if(city.collision(box.cx,box.cz,.2))return
  city.addBuilding({points,height:altura,type:'house'},box)
  return city.buildings.at(-1)
}

export function* callesPajarillos(city,locales){
  const real=city.survey,finca=fincasCentro(city)
  const casa=(b,lado,tipos,altura)=>{
    if(!b || b.facades || b.plinth || b.holes || b.minHeight)return
    Object.assign(b,{height:altura,modelo:casaRuiseñor,ruiseñor:{lado,tipos}})
  }
  if(real){
    if(!finca(1337.7,-1033.3) || !finca(1368.3,-1058.8))return
    casa(finca(1370,-1064.7),3,[20],3.62)
    casa(finca(1368.3,-1058.8),4,[18],6.692)
    casa(añadir(city,[[71.858,4.107],[60.277,4.049],[60.528,11.326],[71.684,12.456]],6.967),0,[16],6.967)
    casa(finca(1360.2,-1040.9),0,[14],6.805)
    yield
    casa(añadir(city,[[50.034,4.191],[39.478,4.018],[39.92,24.129],[50.015,23.881]],6.524),0,[12],6.524)
    casa(finca(1360,-1019.5),4,[10],6.73)
  }else{
    casa(finca(1355.75,-1049.53),3,[14,12],6.754)
    casa(finca(1356.76,-1066.65),3,[18,16],6.877)
  }
  yield
  const forma=(b,lado,mirador)=>{
    if(!b || b.facades || b.plinth || b.minHeight)return
    const {x,z,w,yaw}=frente(contorno(b),lado)
    const pilar=real?.796:.251
    Object.assign(b,{modelo:mueblesRuiseñor,height:mirador?6.762:6.983,ruiseñor:{lado,mirador,pilar}})
    if(mirador)city.solid(...offset([x,z],0,pilar,yaw),.581,.547,yaw,3.346)
    else locales.muebles=alta(city,b,lado,w*.314,w*.609,'shop','Muebles','5',null,'Calle Ruiseñor')
  }
  forma(real?finca(1337.7,-1033.3):finca(1330.02,-1087.03),real?0:3,true)
  forma(real?finca(1333.1,-1021.8):finca(1328.15,-1070.01),real?6:3,false)
  const b=real?añadir(city,[[3.71,-15.025],[6.991,-4.266],[18.91,-4.226],[18.561,-9.991],
    [15.421,-10.045],[13.521,-17.214],[12.271,-20.873]],7.193):finca(1323.36,-1053.34)
  if(!b || b.facades || b.plinth || b.minHeight)return
  const lado=real?0:2,calle=lado+1,w=frente(contorno(b),lado).w
  Object.assign(b,{modelo:esquinaMirlo,height:7.193,ruiseñor:{lado,calle}})
  locales.bodega=alta(city,b,lado,.778*w-1.583,.778*w+1.583,'shop','Bodega Sánchez','33',null,'Calle Mirlo')
  locales.copias=alta(city,b,lado,.313*w-1.264,.313*w+1.264,'shop','Copias','33',null,'Calle Mirlo')
}
