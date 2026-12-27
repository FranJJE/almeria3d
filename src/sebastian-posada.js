import { balconera, vuelo } from './escaparates-centro.js'
import { exposicion } from './escaparate-moda.js'
import { alturaZocalo, sobreZocalo } from './fincas.js'
import { letters } from './lettering.js'
import { cuarterones, paño, reja } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { offset } from './math.js'
import { placaCalle } from './mendez-nunez.js'
import { M } from './mesh.js'
import { alzado, cristalera, direccion } from './sebastian-fachadas.js'

const piedra=0xcebba5,cal=0xf9edda,hueso=0xe6d6c5,forja=0x383335
const caoba=0x5d392d,marco=0x85694d,marfil=0xfffaf0

function puerta(m,t,w,h,detalle){
  const d=w-.262
  paño(m,0,h/2,.132,w,h,cal,M.ashlar)
  cuarterones(m,0,.03,.164,d,h-.266,caoba,detalle)
  m.box(0,.086,.211,w,.116,.399,hueso,M.granito)
  m.box(0,h-.097,.138,w+.127,.166,.243,piedra,M.marble)
  m.box(.488*w,h-.449,.199,.244,.248,.082,0x354352,M.metal)
  letters(m,t.number,[.488*w,h-.443,.258],[1,0],.204,.231,marfil)
  return true
}

function balconClasico(m,x,y,w,h,detalle,canto){
  const ancho=w*1.41,d=canto?.698:.488
  balconera(m,x,y,w,h,hueso,detalle,true)
  vuelo(m,x,y,ancho,d,piedra,detalle)
  if(detalle){
    for(const s of [-1,1]){
      m.box(x+s*w*.454,y+h*.49,.122,.103,h,.117,cal,M.iroko)
      m.box(x+s*w*.575,y+h+.194,.172,.181,.342,.221,piedra,M.marble)
    }
    m.box(x,y+h+.268,.166,ancho,.14,.319,piedra,M.marble)
    m.box(x,y+h+.386,.193,ancho+.172,.116,.453,cal,M.marble)
  }
  if(!canto)return
  paño(m,x,y+.412,d+.04,ancho,.799,forja,M.rail,[0,0,ancho*2,1])
}

// La antigua Posada de los Arcos ocupa la esquina aguda de González
// Garbín. La plaza conserva el zócalo rosado y la puerta en el cuarto
// vano. Los dos huecos de acceso se dibujan desde sus fichas.
function posada({m,i,w,y,nivel,top,cota,detalle,filas}){
  paño(m,0,(y+top)/2,0,w,top-y,i===8?0xe5cac5:0xf2e5d7,M.plaster)
  if(i===8)return
  const p=filas[0].u-w/2,n=i===7?5:6,base=cota(0)
  paño(m,0,(base+1.348+y)/2,.038,w,base+1.348-y,0xb47c6d,M.granito)
  m.box(0,base+1.402,.058,w,.116,.169,0xbf897d,M.marble)
  const d=w/n,vueloAlto=top-nivel-.467
  for(let j=0;j<n;j++){
    const x=i===7?[1.426,3.573,5.872,8.034,11.06][j]-w/2:(j+.5-n/2)*d,ancho=i===7?1.309:1.518
    const hueco=Math.abs(x-p)<1.041
    if(!hueco){
      const bajo=i===7?.682:.208,h=nivel-cota(x)-bajo-.534
      paño(m,x,cota(x)+bajo+h/2,.087,ancho+.292,h+.236,hueso,M.marble)
      paño(m,x,cota(x)+bajo+h/2,.121,ancho,h,0x403635,M.window)
      if(detalle){
        reja(m,x,cota(x)+bajo+h/2,.211,ancho,h,forja)
        for(const v of [.186,.771])paño(m,x,cota(x)+bajo+h*v,.238,ancho,.041,forja,M.metal)
      }
    }
    balconClasico(m,x,nivel+.033,ancho,vueloAlto-.688,detalle,i===7?j===n-1:j===0)
  }
  for(const [z,h,f,c] of [[nivel-.18,.096,.212,piedra],[nivel-.084,.133,.411,hueso],
    [top-.343,.416,.244,hueso],[top-.062,.154,.466,cal]])
    m.box(0,z,.061,w+.069,h,f,c,M.marble)
  paño(m,0,top+.217,.076,w,.487,forja,M.rail,[0,0,2*w,1])
  m.box(0,top+.439,.076,w,.059,.054,forja,M.metal)
  for(let j=0;j<=4;j++)m.box((w-.23)*(j/4-.5),top+.233,.061,.261,.47,.228,cal,M.marble)
  if(detalle){
    if(i===6)placaCalle(m,w/2-.969,nivel-.768,'GONZÁLEZ GARBÍN')
    else placaCalle(m,-w/2+.967,nivel-.766,'SAN SEBASTIÁN','PLAZA DE')
  }
}

function koopera(m,t,w,h,detalle){
  const v=h-.619
  paño(m,0,h*.5-.231,.023,w,h+.462,0x35312e,M.plaster)
  for(const s of [-1,1]){
    const x=(w+1.864)/4*s,d=(w-2.226)*.5
    exposicion(m,x,d,v,6+s,detalle)
    if(detalle)for(const e of [-1,1])m.box(x+e*d*.501,v/2,.151,.096,v,.193,cal,M.metal)
  }
  paño(m,0,v/2,.081,1.874,v,0x6a8087,M.glass)
  m.box(0,v/2,.107,.079,v,.077,cal,M.metal)
  m.box(0,h-.296,.114,w,.613,.244,0xc79962,M.iroko)
  for(const [s,x,l,c] of [['KOO',-1.724,1.052,0xb9c54c],['PERA',-.517,1.356,0xbb3753],['STORE',1.112,1.624,0x92233c]])
    letters(m,s,[x,h-.297,.261],[1,0],l,.653,c)
  m.tube([2.433,h-.312,.211],[2.433,h-.312,.273],.221,.221,0xab2845,M.metal,14)
  letters(m,'RE',[2.433,h-.319,.292],[1,0],.341,.224,marfil)
  return true
}

function nua(m,t,w,h,detalle){
  paño(m,0,h*.5-.236,.037,w,h+.472,marco,M.iroko)
  cristalera(m,0,.115,w-.174,h-.868,detalle,0x947858)
  m.box(0,h-.412,.109,w,.738,.207,cal,M.marble)
  letters(m,'NUA',[0,h-.266,.231],[1,0],1.487,.43,0x6c5145)
  letters(m,'MEDICINA ESTÉTICA',[0,h-.581,.231],[1,0],2.373,.185,marco)
  for(const s of [-1,1])m.box(s*.131,1.216,.143,.044,.417,.093,marco,M.metal)
  return true
}

function comida(m,t,w,h,detalle){
  const d=w/2,v=h-.673
  for(const s of [-1,1]){
    const x=s*d/2
    cristalera(m,x,.085,d-.316,v-.185,detalle,forja,M.grocers,1)
    m.box(x,h-.406,.128,d-.298,.639,.289,forja,M.metal)
    letters(m,t.title,[x,h-.388,.297],[1,0],d-.426,.359,0xffdfa9)
    if(!detalle || s>0)continue
    for(let i=0;i<5;i++){
      const u=x+.375*(i-2)
      m.post(u,.993,.211,.066,.169,cal,M.marble,9)
      m.ellipsoid(u,1.062,.211,.147,.056,.132,i%2?0xb27844:0xe9a64a,M.plaster,8,4)
    }
    m.box(x,.948,.197,d-.382,.099,.367,marco,M.iroko)
  }
  return true
}

function bajos({m,w,nivel,cota,filas,detalle}){
  let a=.077
  for(const t of [...(filas||[]),{l:w-.063}]){
    const d=t.l-a
    if(d>1.426){
      const x=(a+t.l-w)*.5,h=nivel-cota(x)-.412,u=Math.min(1.681,d-.421)
      paño(m,x,cota(x)+h/2,.056,u+.294,h+.306,piedra,M.marble)
      paño(m,x,cota(x)+h/2,.083,u,h,0x615753,M.window)
      if(detalle)reja(m,x,cota(x)+h/2,.147,u,h,forja)
    }
    a=t.r
  }
}

function historica(datos,numero){
  const {m,i,w,y,nivel,top,detalle,b}=datos,arriba=b.minHeight>0
  const lateral=numero===10 && i!==3,fondo=numero===9?0xcc866d:0xe8d8c3
  const bajo=arriba?y:nivel,ancho=w/(lateral?1:numero===10?4:3),n=Math.round(w/ancho)
  paño(m,0,(top+y)/2,0,w,top-y,fondo,numero===9?M.buffBrick:M.plaster,[0,0,w/3,(top-y)/3])
  if(!arriba)bajos(datos)
  if(top-bajo<3.339)return
  const paso=(top-bajo-.518)/2
  for(let j=0;j<n;j++){
    const x=(j+.5-n/2)*ancho
    for(let k=0;k<2;k++){
      const z=bajo+k*paso+.178,g=paso-.853
      balconClasico(m,x,z,k?1.104:1.334,g,detalle,!k || lateral)
      if(detalle && !k){
        for(const s of [-1,1])m.box(x+s*.511,z-.261,.223,.139,.374,.419,piedra,M.marble)
      }
    }
  }
  for(const z of [bajo,bajo+paso,top-.312,top-.061])m.box(0,z,.062,w,.133,.347,piedra,M.marble)
  if(detalle){
    for(let i=0;i<n*3;i++)m.box((i+.5-n*1.5)*ancho/3,top-.433,.157,.162,.369,.27,piedra,M.marble)
    for(const s of [-1,1])m.box((w/2-.172)*s,(top+y)/2,.043,.284,top-y,.217,hueso,M.ashlar)
  }
}

const ocho=d=>historica(d,8)
const nueve=d=>historica(d,9)
const diez=d=>historica(d,10)

export function* casasAntiguas(city,finca){
  const b=finca(117.095,-205.29)
  if(b && !b.facades){
    const entrada=alta(city,b,7,7.263,8.805,'door','','4',puerta,direccion)
    const lado=alta(city,b,6,11.754,13.512,'door','','2',puerta,'Calle González Garbín')
    for(const [t,d] of [[entrada,1.021],[lado,.535]]){
      if(t)t.arrival={access:offset(t.wall,-.582,d,Math.atan2(t.dz,t.dx)),face:t.face,pitch:-.071}
    }
    if(entrada)entrada.nombres=['Antigua Posada de los Arcos','Posada de los Arcos']
    for(const i of [6,7,8])alzado(city,b,i,posada,3.664)
  }
  yield
  const tienda=finca(64.745,-196.78),clinica=finca(52.44,-198.295),comedor=finca(40.005,-199.475)
  if(tienda && !tienda.facades && tienda.plinth){
    // Tras las dos balconadas hay un cuerpo retranqueado de viviendas.
    const altos=sobreZocalo(city,tienda)
    if(altos.length===1 && altos[0].height>17.863){
      alturaZocalo(city,tienda,11.241)
      tienda.levels=3
      altos[0].levels=2
    }
    const local=alta(city,tienda,8,2.251,10.367,'fashion','Koopera Store','8',koopera,direccion)
    if(local)local.nombres=['Koopera','Koopera San Sebastián']
    alzado(city,tienda,8,ocho,3.584)
  }
  if(clinica && !clinica.facades){
    const local=alta(city,clinica,6,3.954,10.324,'clinic','NUA','9',nua,direccion)
    if(local)local.nombres=['NUA Medicina Estética','NUA Centro Médico Estético']
    alta(city,clinica,6,.388,2.172,'door','','9',puerta,direccion)
    alzado(city,clinica,6,nueve,3.896)
    const alto=sobreZocalo(city,clinica).find(t=>Math.abs(t.cx-52.41)<.1)
    if(alto)alzado(city,alto,5,nueve)
  }
  if(comedor && !comedor.facades){
    alta(city,comedor,3,.264,7.382,'food','Como en Casa','10',comida,direccion)
    alta(city,comedor,3,7.859,9.507,'door','','10',puerta,direccion)
    for(const i of [3,4])alzado(city,comedor,i,diez,3.561)
  }
  yield
}
