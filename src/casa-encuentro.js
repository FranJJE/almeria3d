import { compresor } from './alzados-picos.js'
import { numero } from './huecos-tiendas.js'
import { paño } from './levante-arquitectura.js'
import { letters } from './lettering.js'
import { M } from './mesh.js'
import { ventana } from './ventanas.js'

const cal=0xfff8ee,hierro=0x262227,aluminio=0xbeb9af,granate=0x8e1836
const arena=0xc89974,oro=0xd1a450,amarillo=0xf6c161,rojo=0xb95742

function farol(m,x,y){
  m.box(x,y+.105,.181,.091,.149,.246,hierro,M.metal)
  m.post(x,y-.127,.317,.235,.072,0xffdeb0,M.lamp,4,.111)
  m.post(x,y+.105,.317,.097,.148,hierro,M.metal,4,.021)
  m.post(x,y-.185,.317,.069,.021,hierro,M.metal,4,.096)
  for(const s of [-1,1])for(const k of [-1,1])
    m.tube([x+s*.051,y-.129,.317+k*.051],[x+s*.081,y+.112,.317+k*.081],.009,.012,hierro,M.metal,4,false)
}

function escudo(m,x,y,z){
  const sello=(u,v,d,r,c)=>m.tube([x+u,y+v,z+d],[x+u,y+v,z+d+.009],r,r,c,M.metal,10)
  for(const s of [-1,1]){
    sello(s*.054,0,0,.082,oro)
    sello(s*.054,0,.01,.068,s===1?0x364669:granate)
  }
  sello(0,-.013,.024,.066,oro)
  sello(0,-.013,.037,.046,granate)
  paño(m,x,y+.047,z+.05,.018,.293,oro)
  paño(m,x,y+.145,z+.052,.101,.017,oro)
}

// Dos hojas de chapa plegada con el tramo de ventilación sobre ellas.
// El letrero queda entre los faroles y el mazo de cables de la fachada.
export function casaEncuentro(m,t,w,h,detalle){
  const d=w-.986,alto=h-.811,friso=w-.093
  paño(m,0,alto*.5,.039,d+.268,alto+.222,0xcac1b7,M.marble)
  paño(m,0,alto*.5,.063,d+.067,alto+.074,hierro,M.metal)
  paño(m,0,alto*.5-.123,.085,d,alto-.293,granate,M.metal)
  for(const s of [-1,1])m.box(s*(d+.111)/2,alto*.5,.085,.098,alto+.129,.163,cal,M.marble)
  m.box(0,alto+.427,.19,friso,.658,.384,0x64574c,M.metal)
  paño(m,0,alto+.427,.396,friso-.047,.601,0xfffcf8,M.plain)
  const texto=(nombre,x,y,w,h)=>letters(m,nombre,[x,alto+y,.414],[1,0],w,h,hierro)
  texto('CASA',-.981,.501,.681,.438)
  texto('HERMANDAD',-.981,.282,.662,.154)
  texto('DEL',-.421,.421,.306,.223)
  texto('ENCUENTRO',.547,.421,1.533,.582)
  if(!detalle)return true
  escudo(m,-1.571,alto+.408,.41)
  for(const s of [-1,1]){
    m.box(s*1.782,alto+.423,.409,.018,.573,.018,oro,M.metal)
    farol(m,s*1.637,alto-.312)
  }
  // Motivo del paso en el extremo derecho de la caja luminosa.
  for(const u of [1.441,1.593,1.739]){
    const v=alto+(u===1.593?.437:.339)
    m.post(u,alto+.184,.43,v-alto-.184,.082,u===1.593?granate:0x705345,M.cloth,5,.029)
    m.ellipsoid(u,v+.022,.431,.036,.047,.03,arena,M.marble,6,3)
  }
  paño(m,1.583,alto+.189,.476,.442,.054,oro)
  for(let i=-14;i<=14;i++){
    const u=i*d/30
    paño(m,u,(alto-.275)*.5,.091,.025,alto-.255,0x69132a,M.metal)
    paño(m,u+.018,(alto-.275)*.5,.094,.012,alto-.255,0xb5394f,M.metal)
    if(i%2===0)m.box(u,alto-.133,.101,.034,.283,.046,granate,M.metal)
  }
  for(const u of [-d/2,0,d/2])m.box(u,alto*.5,.109,.046,alto,.062,granate,M.metal)
  for(const v of [alto,alto-.258])m.box(0,v,.118,d,.041,.045,granate,M.metal)
  m.box(d*.378,1.315,.153,.201,.304,.144,hierro,M.metal)
  m.box(d*.378,1.482,.181,.23,.041,.166,0x363439,M.metal)
  paño(m,d*.378,1.338,.231,.107,.041,aluminio)
  paño(m,d*.378,1.26,.233,.026,.024,oro)
  return true
}

export function puertaReja(m,t,w,h,detalle){
  const ancho=t.number==='13'?.972:1.291,alto=Math.min(h-.348,2.638)
  paño(m,0,alto*.5,.041,ancho+.187,alto+.213,0xb3a38e,M.marble)
  paño(m,0,alto*.5,.061,ancho,alto,0x1b1716,M.metal)
  paño(m,0,alto*.473,.077,ancho-.1,alto*.889,0x433831,M.glass)
  if(detalle){
    paño(m,0,alto*.477,.113,ancho-.116,alto*.891,hierro,M.rail,[0,0,1.282,1])
    for(const v of [.228,1.044,alto-.322])m.box(0,v,.147,ancho,.058,.068,hierro,M.metal)
    m.box(.337,1.141,.186,.038,.381,.066,oro,M.chrome)
    m.box(0,.053,.133,ancho+.11,.111,.251,0xefe3d5,M.marble)
    const x=ancho/2+.24
    m.box(x,1.364,.135,.215,.419,.101,0x555254,M.metal)
    for(let i=0;i<5;i++)paño(m,x,1.254+i*.047,.195,.134,.021,aluminio)
  }
  numero(m,0,alto+.187,t.number)
  return true
}

// El paño del garaje contiguo remata en la bajante del 13. La ventana
// corrida lleva reja blanca y un pequeño adorno en el barrote central.
export function bajoEncuentro({m,w,y,top,base,detalle}){
  const corte=2.785-w/2,x=(corte-w/2)/2,ancho=corte+w/2
  paño(m,0,(y+top)/2,0,w,top-y,cal,M.marble,[0,0,w/3,(top-y)/3])
  paño(m,x,(y+top)/2,.012,ancho,top-y,0xe3ceaf,M.plaster)
  paño(m,x,base+.184,.025,ancho,1.047,arena,M.granito,[0,0,ancho,.93])
  m.box(x,base+.701,.048,ancho,.075,.148,0xe2be9a,M.marble)
  m.box(corte,base+1.743,.091,.087,3.717,.106,0x514b44,M.metal)
  const v=base+2.172
  paño(m,x,v,.025,2.447,1.191,0xebbf93,M.marble)
  paño(m,x,v,.043,2.059,.764,0x6a5646)
  paño(m,x,v,.062,1.927,.639,0x312c29,M.window)
  m.box(x,v-.371,.108,2.14,.047,.162,cal,M.marble)
  if(!detalle)return
  for(let i=-7;i<=7;i++){
    const u=x+i*.127
    m.box(u,v,.114,.019,.661,.031,aluminio,M.metal)
    m.box(u,v,.119,.034,.101,.039,aluminio,M.metal)
  }
  for(const s of [-1,1])for(const k of [-1,1])
    m.tube([x+s*.094,v,.136],[x,v+k*.128,.136],.014,.011,aluminio,M.metal,4,false)
  for(let i=0;i<7;i++)paño(m,0,base+.445+i*.477,.019,w,.012,0xc0ad9d)
  for(const u of [corte+.166,2.474,4.351])paño(m,u,base+1.784,.021,.011,3.609,0xc0ad9d)
  paño(m,2.071,base+1.726,.064,.186,.223,0x825c40,M.metal)
  m.box(2.346,base+.588,.066,.288,.731,.087,0x686566,M.metal)
  m.box(2.472,base+1.262,.076,.148,.316,.123,cal,M.metal)
  for(let i=0;i<3;i++){
    const punto=t=>[w*(t-.5),top-.024-i*.048-.087*Math.sin(2*Math.PI*t),.154+i*.027]
    for(let j=0;j<7;j++)m.tube(punto(j/7),punto((j+1)/7),.018,.018,hierro,M.rubber,4,false)
    const u=corte-.107+.06*i
    m.post(u,base,.179,3.566,.018,hierro,M.rubber,4)
  }
}

function pisos({m,w,base,top,plantas,detalle},claro){
  const h=(top-base-.204)/plantas
  paño(m,0,(top+base)/2,0,w,top-base,claro?cal:amarillo,M.plaster,[0,0,w/3,(top-base)/3])
  if(!claro)for(const x of [-w/2+.44,.071,w/2-.44])paño(m,x,(top+base)/2,.02,.873,top-base,rojo)
  for(let i=0;i<plantas;i++){
    const y=base+h*(i+.54)
    for(const s of [-1,1]){
      const x=w*(s===1?.206:-.234),d=claro?1.57:1.817
      ventana(m,x,y,.048,d,1.568,claro?0x6c5a50:cal,0x45535d,detalle)
      const persiana=i===0 && claro?.281:.304+.114*((i*3+s+3)%9)
      paño(m,x,y+.712-persiana/2,.116,d-.129,persiana,0xeee7db,M.shutter,[0,0,d,persiana])
      if(!detalle)continue
      if(claro && !i)paño(m,x,y,.171,d,1.568,hierro,M.rail,[0,0,d,1])
      if(!claro && i%3===0 && s===1)compresor(m,x+1.57,y-.482)
    }
  }
  m.box(0,top-.118,.099,w,.216,.312,cal,M.marble)
}

export function altosEncuentro(datos){
  pisos(datos,true)
  const {m,base,detalle}=datos
  if(!detalle)return
  for(const [x,h,w] of [[-2.117,.424,.233],[-1.364,.493,.417],[-1.364,.178,.387]]){
    m.box(x,base+h,.177,w,.229,.191,0x403f42,M.metal)
    m.tube([x,base+h,.203],[-1.879,base-.034,.18],.018,.018,hierro,M.rubber,4,false)
  }
  compresor(m,-.184,base+.917)
}

// El antiguo taller del 15 se reconoce por el cierre de chapa gris.
// Sólo se conserva como destino el portal de viviendas de este edificio.
export function fincaQuince(datos){
  const {m,w,y,nivel,plantas,detalle}=datos
  pisos({...datos,base:nivel,plantas:plantas-1},false)
  paño(m,0,(nivel+y)/2,0,w,nivel-y,amarillo)
  paño(m,0,y+.668,.017,w,1.336,0xb38a70,M.granito,[0,0,w,1.336])
  for(const [x,d] of [[-w/2+2.248,3.244],[w/2-1.866,3.018]]){
    paño(m,x,nivel-1.887,.04,d+.185,2.985,0x514743,M.metal)
    paño(m,x,nivel-2.11,.056,d,2.511,0x969493,M.shutter,[0,0,d,2.512])
    paño(m,x,nivel-.628,.082,d,.426,aluminio,M.rejilla,[0,0,d*11,5])
    if(detalle)m.box(x,nivel-.394,.095,d+.091,.077,.194,0xe3d3bd,M.marble)
  }
  if(detalle){
    compresor(m,-1.03,nivel-.497)
    for(const h of [.119,.177])paño(m,0,nivel-h,.157,w,.039,hierro)
  }
}
