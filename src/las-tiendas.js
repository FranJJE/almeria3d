import { dulces, expositor, floristeria, muebles, vitrina } from './comercios-norte-escaparates.js'
import { entradaModa } from './escaparate-moda.js'
import { casaAmorino, casaJuguetes, esquina, galeriaMena, zocaloMena } from './fachadas-tiendas.js'
import { sobreZocalo } from './fincas.js'
import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { alta, colocar } from './locales-centro.js'
import { ribbon } from './suelo.js'
import { banderola } from './tiendas-mendez.js'
import { M } from './mesh.js'

const crema=0xffefcf,rojo=0xc13822,marron=0x5c4235,oro=0xcda566,piedra=0xecd6b6

function juguetes(m,t,w,h,detalle){
  return vitrina(m,t,w,h,detalle,{fondo:rojo,marco:0xf3b22d,rotulo:0xffe98a,entrada:.341,muestra:(m,w)=>{
    const colores=[0xf6c84c,0x3278b2,0xec6b36,0x84b946,0xe54465]
    expositor(m,w,3,.842,(x,y,k,i,j)=>{
      const c=colores[k%5],otro=colores[(k+2)%5]
      if(j===0){
        // Coches de juguete. Las ruedas se recortan contra el canto
        // de la balda para que se lean de pasada desde la otra acera.
        m.box(x,y+.204,.195,.631,.183,.193,c,M.metal)
        m.box(x+.058,y+.349,.196,.38,.147,.179,otro,M.metal)
        for(const s of [-1,1])m.tube([x+s*.201,y+.12,.215],[x+s*.201,y+.12,.32],.115,.115,0x292d30,M.rubber,8)
      }else{
        m.box(x,y+.201,.18,.734,.405,.198,c,M.plaster)
        paño(m,x-.112,y+.192,.285,.353,.236,crema)
        paño(m,x+.221,y+.213,.287,.167,.279,otro)
      }
    },.541,.367)
  }})
}

function gelateria(m,t,w,h,detalle){
  const tono=0x503b30
  paño(m,0,h*.5-.202,.012,w,h+.403,piedra,M.ashlar)
  for(const s of [-1,0,1]){
    const x=s*3.018,d=s===0?3.628:1.381
    paño(m,x,h*.45,.042,d+.203,h*.913,tono,M.iroko)
    paño(m,x,h*.363,.064,d,h*.726,0x352d2a,M.glass)
    const b=h*.811
    m.box(x,b,.089,d+.142,.693,.148,marron,M.iroko)
    if(s===0)letters(m,'Amorino',[x,b,.172],[1,0],2.866,.486,oro)
    if(!detalle)continue
    for(const k of [-1,1])m.box(x+k*(d/2-.022),b,.179,.032,.616,.039,oro,M.chrome)
    if(s!==0){
      letters(m,'GELATO',[x,b+.145,.183],[1,0],1.118,.211,crema)
      letters(m,'CAFFÈ',[x,b-.127,.183],[1,0],1.054,.211,crema)
      m.box(x+s*.424,1.099,.123,.051,.725,.103,oro,M.chrome)
      m.post(x,2.426,.091,.239,.2,0xffdb9c,M.lamp,7,.093)
    }
  }
  if(!detalle)return true
  const sabores=[0xe28976,0xdcbd91,0x99624a,0xd7e095,0xf5e2bd,0x905574]
  m.box(0,.419,.173,3.396,.832,.178,marron,M.iroko)
  for(let i=0;i<6;i++){
    const x=(i-2.5)*.54
    m.box(x,.854,.159,.521,.183,.227,0xbfb4a6,M.chrome)
    m.ellipsoid(x,.963,.165,.242,.112,.117,sabores[i],M.plaster,7,5)
  }
  m.box(0,1.22,.144,3.423,.05,.255,oro,M.chrome)
  m.box(-2.089,3.489,.484,.063,.078,.906,tono,M.metal)
  m.ellipsoid(-2.089,3.186,.773,.068,.361,.512,tono,M.iroko,12,8)
  for(const s of [-1,1])letters(m,'Amorino',[-2.089+s*.076,3.192,.773],[0,-s],.827,.188,crema)
  return true
}

function zapatero(m,t,w,h,detalle){
  return vitrina(m,t,w,h,detalle,{fondo:0x643a2b,marco:0xd9b991,rotulo:crema,muestra:(m,w)=>{
    expositor(m,w,3,.589,(x,y,k)=>{
      const c=[marron,0x8e5732,0x323234][k%3]
      m.box(x,y+.044,.204,.449,.062,.157,0x242526,M.plaster)
      m.ellipsoid(x,y+.12,.198,.221,.106,.096,c,M.iroko,7,4)
      m.box(x+.117,y+.195,.185,.201,.163,.157,c,M.iroko)
    })
  }})
}

function delegacion(m,t,w,h,detalle){
  paño(m,0,h*.406,.037,w,h*.826,0x442f29,M.iroko)
  for(const s of [-1,1]){
    const x=s*w*.247
    paño(m,x,h*.493,.073,w*.416,h*.597,0x30292b,M.glass)
    if(detalle){
      m.box(x,h*.681,.113,w*.49,.078,.099,marron,M.iroko)
      m.box(s*.11,1.173,.132,.066,.556,.12,oro,M.chrome)
    }
  }
  letters(m,'JUNTA DE ANDALUCÍA',[0,h-.422,.098],[1,0],w-.067,.179,0x403931)
  if(detalle){
    letters(m,'12',[-.981,2.079,.106],[1,0],.176,.148,marron)
    // Indicadores amarillos del cruce. Quedan sobre el borde de la
    // esquina para conservar el paso en los dos lados de la calzada.
    for(const [j,nombre] of ['PLAZA VIEJA','PLAZA DEL CARMEN'].entries()){
      const x=.913,y=2.558+j*.272,s=j?1:-1
      m.box(x,y,.23,1.211,.233,.06,0xf4c243,M.metal)
      letters(m,nombre,[x-s*.082,y,.27],[1,0],.937,.128,marron)
      for(const d of [-1,1])m.tube([x+s*.457,y+d*.061,.274],[x+s*.525,y,.274],.014,.014,marron,M.metal,4)
    }
  }
  return true
}

function tiendecilla(m,t,w,h,detalle){
  if(detalle)banderola(m,w/2-.122,2.949,.827,.617,crema,'LA','TIENDECILLA',marron)
  return vitrina(m,t,w,h,detalle,{fondo:0x68603c,marco:oro,muestra:dulces,rotulo:crema})
}

function antiguoChaflan(m,t,w,h,detalle){
  const n=2,d=w/n
  for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*d
    paño(m,x,h*.472,.032,d-.32,h*.914,oro,M.ashlar)
    paño(m,x,h*.449,.048,d-.581,h*.89,0x554536,M.metal)
    if(detalle)paño(m,x,h*.441,.076,d-.748,h*.846,0x887567,M.shutter,[0,0,d,h])
  }
  return true
}

function revestir(b,caras,dibujo){
  b.frentesCentro??=[]
  for(const i of caras)b.frentesCentro[i]=dibujo
}

export function* lasTiendas(world,finca){
  const {city}=world
  const vista=city.vistasBarrio.get('Centro')?.get('Santiago')
  if(vista)vista.nombres=['Iglesia de Santiago','Santiago Apóstol','Calle de las Tiendas','Calle las Tiendas']
  const casa=finca(-118.82,-163.24)
  const tienda=casa?.facades?.get(0)?.find(t=>t.title==='Juguettos')
  if(tienda){
    revestir(casa,[0],casaJuguetes)
    const alto=sobreZocalo(city,casa).find(b=>Math.hypot(b.cx+114.07,b.cz+168.35)<.1)
    if(alto)revestir(alto,[7],casaJuguetes)
    Object.assign(colocar(tienda,casa,0,10.523,29.046),{modelo:juguetes,number:'2'})
  }
  const pares=finca(-123.06,-146.17),locales=pares?.facades?.get(0)
  const gelato=locales?.find(t=>t.title==='Amorino'),deco=locales?.find(t=>t.title==='Chambao')
  // Ambos negocios del edificio rehabilitado comparten el número 8.
  if(gelato && deco){
    revestir(pares,[0,9],casaAmorino)
    Object.assign(gelato,{modelo:gelateria,number:'8'})
    Object.assign(colocar(deco,pares,0,10.913,17.625),{modelo:muebles,number:'8',nombres:['Chambao Decoración']})
  }
  yield
  const redonda=finca(-147.5,-131.81)
  if(redonda){
    revestir(redonda,[0,1,2,3,4],esquina)
    const junta=alta(city,redonda,2,.119,1.991,'office','Junta de Andalucía · Servicios Sociales','12',
      delegacion,'Calle de las Tiendas')
    if(junta)junta.nombres=['Delegación Territorial de Servicios Sociales, Familias e Igualdad','Antiguo Marín Rosa']
  }
  const portal=finca(-123.4,-117.57),fila=portal?.facades?.get(3)
  const cafe=fila?.find(t=>t.title==='El Chaflán'),taller=fila?.find(t=>t.title==='Zapatero Benavente')
  if(taller && cafe && !portal.facades.has(7)){
    revestir(portal,[3,4,5,6,7],esquina)
    Object.assign(colocar(taller,portal,3,.462,6.927),{modelo:zapatero,number:'3'})
    // El antiguo bar daba a Tiendas. Conservar su ficha y su búsqueda
    // en ese portal sin presentarlo como un restaurante en activo.
    Object.assign(colocar(cafe,portal,7,.133,5.491),{modelo:antiguoChaflan,number:'13',kind:'door',title:'',
      street:'Calle de las Tiendas',nombres:['El Chaflán','Antiguo El Chaflán']})
    portal.facades.set(3,[taller])
    portal.facades.set(7,[cafe])
  }
  yield
  const bajos=finca(-136.72,-103.74)
  const modas=bajos?.facades?.get(14)?.find(t=>t.title==='Mena')
  const sabores=bajos?.facades?.get(15)?.find(t=>t.title==='La Tiendecilla')
  if(modas && sabores && !bajos.facades.has(16)){
    revestir(bajos,[14,15,16],zocaloMena)
    const galeria=sobreZocalo(city,bajos).find(b=>Math.hypot(b.cx+139.44,b.cz+103.7)<.1)
    if(galeria)revestir(galeria,[10],galeriaMena)
    Object.assign(modas,{number:'15',modelo:entradaModa,colorRotulo:0x663431,nombres:['Modas Mena']})
    bajos.facades.delete(15)
    bajos.facades.set(16,[sabores])
    Object.assign(colocar(sabores,bajos,16,.446,7.043),{modelo:tiendecilla,number:'23'})
  }
  const paso=city.blocks.cell(-153.66,-121.04).find(b=>b.passages && Math.hypot(b.cx+153.66,b.cz+121.04)<.1)
  const flores=paso?.facades?.get(1)?.find(t=>t.title==='Azabache Arte Floral')
  if(flores){
    revestir(paso,[1],galeriaMena)
    Object.assign(flores,{modelo:floristeria,number:'18',nombres:['Floristería Azabache']})
    // La banda de losas claras sigue la parte peatonal hasta la boca
    // de Perea. Los bordes oscuros giran con ella al pasar el chaflán.
    forecourt(world,[-124.16,-128.03,Math.atan2(21.76,-23.19)],site=>{
      const linea=v=>[[4.056,.726+v],[8.788,.682+v],[18.021,.17+v],[28.409,v]]
      ribbon(site,linea(0),.673,0xe6dbca,M.marble,-.011)
      for(const s of [-1,1])ribbon(site,linea(s*.379),.116,0x8c786a,M.tile,-.012)
    },30,128)
  }
  yield
}
