import { exhibidor, exposicion } from './escaparate-moda.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { alta, colocar } from './locales-centro.js'
import { pose } from './math.js'
import { placaCalle } from './mendez-nunez.js'
import { M } from './mesh.js'
import { alzado, cristalera, direccion, porteria, ventana } from './sebastian-fachadas.js'

const cal=0xfff8ea,arena=0xcebca8,negro=0x363332,plata=0xbbb8b1
const vidrio=0x47535d,piedra=0xc3b6a5,rosa=0xbc9282,ocre=0xcab08b

function edades(m,t,w,h,detalle){
  cristalera(m,0,.119,w,h-.813,detalle,plata)
  m.box(0,h-.318,.119,w,.625,.234,cal,M.metal)
  letters(m,'EDADES',[0,h-.257,.269],[1,0],2.386,.45,0x236b71)
  letters(m,'AYUDA A DOMICILIO',[0,h-.492,.268],[1,0],2.276,.179,0x437596)
  return true
}

function veterinario(m,t,w,h,detalle){
  cristalera(m,0,.111,w,h-.954,detalle,0x41718b)
  m.box(0,h-.407,.122,w,.791,.271,0x247897,M.metal)
  letters(m,'CENTRO VETERINARIO',[0,h-.253,.274],[1,0],w-.22,.326,cal)
  letters(m,'PUERTA PURCHENA',[0,h-.567,.276],[1,0],w-.473,.302,cal)
  if(detalle){
    paño(m,0,1.243,.173,w-.423,.819,0x35819e)
    for(const s of [-1,1]){
      const x=s*.511
      m.ellipsoid(x,1.162,.184,.128,.116,.017,cal,M.plain,8,4)
      for(let j=0;j<4;j++)m.ellipsoid(x+(j-1.5)*.096,1.351-.057*Math.abs(j-1.5),.184,.044,.061,.018,cal,M.plain,6,3)
    }
  }
  return true
}

function modas(m,t,w,h,detalle){
  const fondo=0x4d3e37
  paño(m,0,h*.5-.204,.021,w,h+.439,fondo,M.marble)
  exposicion(m,0,w-.298,h-.718,7,detalle)
  m.box(0,h-.386,.089,w,.632,.247,fondo,M.metal)
  letters(m,'MODAS J. GONZÁLEZ',[0,h-.364,.236],[1,0],w-.284,.469,cal)
  return true
}

function mostrador({m,w,nivel,cota,filas,detalle},fondo){
  let l=.016
  for(const t of [...(filas||[]),{l:w-.018}]){
    const ancho=t.l-l-.249,x=(l+t.l-w)/2,y=cota(x),h=nivel-y
    if(ancho>1.31){
      cristalera(m,x,y+.114,ancho,h-.663,detalle,negro,fondo?M.services:M.workshops,fondo?2:3)
      m.box(x,nivel-.341,.094,ancho+.046,.48,.194,fondo?cal:arena,M.marble)
      if(detalle && fondo && ancho>3.417)m.at(pose(0,y,0),()=>exhibidor(m,x,ancho*.579))
    }
    l=t.r
  }
}

// Dos paños estrechos y uno central de terrazas con barandilla tubular.
// Se mantienen los tres retranqueos de la manzana hasta la casa del 7.
function balconCorrido(m,x,y,w,d,h,detalle){
  m.box(x,y-.144,d/2,w,.288,d+.116,arena,M.granito)
  m.box(x,y+h/2,d/2,.397,h,d,rosa,M.granito)
  paño(m,x,y+.492,d+.018,w,.921,plata,M.rail,[0,0,w,1])
  if(!detalle)return
  for(let i=0;i<5;i++)paño(m,x,y+.173+i*.198,d+.052,w,.049,cal,M.metal)
  for(const s of [-1,1])m.box(x+s*(w/2-.118),y+.481,d+.034,.061,.953,.064,plata,M.metal)
}

function bajosCinco(datos){
  const {m,i,w,y,top}=datos
  paño(m,0,(y+top)/2,0,w,top-y,piedra,M.granito)
  mostrador(datos,i!==10)
}

function pisosCinco({m,i,w,y,top,detalle}){
  const atico=i%2===1,centro=i===(atico?11:8),n=atico?7:2,h=(top-y-.201)/n
  paño(m,0,(top+y)/2,0,w,top-y,0xe6d7c6,M.plaster)
  for(let j=0;j<n;j++){
    const z=y+j*h
    if(centro){
      for(const s of [-1,1])ventana(m,s*w*.249,z+.096,w*.411,h*.784,j*3+(s+1),detalle,plata,vidrio)
      balconCorrido(m,0,z,w,atico?.79:.528,h,detalle)
    }else{
      const d=(w-.517)/2
      for(const s of [-1,1]){
        ventana(m,s*d*.521,z+h*.297,d*.788,h*.563,j*7+i+s,detalle,cal,vidrio)
        m.box(s*(w/2-.391),z+h/2,.089,.696,h,.229,j%2?rosa:arena,M.granito)
      }
      m.box(0,z+h*.733,.081,.873,h*.544,.238,rosa,M.granito)
    }
  }
  m.box(0,top-.128,.127,w,.262,.376,cal,M.marble)
}

function siete(datos){
  const {m,b,w,top,y,detalle}=datos
  paño(m,0,(top+y)/2,0,w,top-y,0xd3c6b8,M.granito)
  if(!b.minHeight){
    mostrador(datos,false)
    return
  }
  const d=w/4,h=(top-y-.431)/5
  for(let k=0;k<5;k++){
    const z=y+k*h
    for(let i=0;i<4;i++){
      const x=(i-1.5)*d
      if(i===2 && k>=2){
        paño(m,x,z+h/2,.031,d,h,0x89503c,M.buffBrick)
        balconCorrido(m,x,z,d,.556,h,detalle)
      }else ventana(m,x,z+.452,d*.689,h*.749,k*5+i,detalle,cal)
    }
    m.box(0,z,.114,w,.175,.273,cal,M.marble)
  }
  for(const s of [-1,1])m.box(s*d,(top+y)/2,.183,.613,top-y,.403,piedra,M.granito)
  m.box(0,top-.147,.169,w,.247,.397,ocre,M.marble)
}

// Fondo rojizo del cruce. Las galerías blancas rodean el chaflán
// hasta el frente de González Garbín.
function miradores(datos){
  const {m,i,w,y,nivel,top,detalle,plantas}=datos
  const n=plantas-1,h=(top-nivel-.313)/n,esquina=i===7
  paño(m,0,(top+y)/2,0,w,top-y,0xb67c61,M.buffBrick,[0,0,w/3,(top-y)/3])
  mostrador(datos,false)
  const huecos=Math.max(1,Math.round(w/3.442)),d=w/huecos
  for(let j=0;j<n;j++){
    const z=nivel+j*h
    for(let k=0;k<huecos;k++){
      const x=(k+.5-huecos*.5)*d
      if(esquina || i===6 && k===huecos-1 || i===8 && !k){
        m.box(x,z+h*.509,.199,d-.028,h,.437,cal,M.marble)
        paño(m,x,z+h*.557,.432,d-.126,h*.772,vidrio,M.window)
        if(detalle)for(const s of [-1,0,1])paño(m,x+s*d*.231,z+h*.544,.464,.067,h*.793,cal,M.metal)
        paño(m,x,z+h*.688,.479,d,.083,cal,M.metal)
      }else ventana(m,x,z+.794,d*.523,h*.558,j*3+k*4,detalle,cal)
    }
    if(j%2)m.box(0,z,.106,w,.119,.242,cal,M.marble)
  }
  m.box(0,nivel+.085,.075,w,.259,.602,piedra,M.granito)
  m.box(0,top-.144,.166,w,.359,.444,cal,M.marble)
  if(detalle && esquina){
    placaCalle(m,0,nivel-.634,'ALCALDE MUÑOZ')
    m.post(.591,nivel-.174,.516,.053,.17,0xffdba8,M.lamp,8)
  }
}

export function* portalesPlaza(city,finca){
  const cinco=finca(103.39,-186.45)
  const clinica=cinco?.facades?.get(10)?.find(t=>t.title==='Centro Veterinario Puerta Purchena')
  if(clinica){
    // El bajo izquierdo y la clínica comparten el número 5. Conservar
    // el identificador de la consulta que ya figuraba en el mapa.
    colocar(clinica,cinco,10,3.664,6.828)
    Object.assign(clinica,{number:'5',street:direccion,modelo:veterinario,
      nombres:['Cenvet','Centro Veterinario Puerta de Purchena']})
    const t=alta(city,cinco,10,.207,3.575,'office','Edades Almería','5',edades,direccion)
    if(t)t.nombres=['Edades','Edades Ayuda a Domicilio']
    alta(city,cinco,12,.197,2.214,'door','','5',porteria,direccion)
    alta(city,cinco,14,.118,1.719,'door','','6',porteria,direccion)
    for(const i of [10,12,14])alzado(city,cinco,i,bajosCinco)
    for(const [x,z,caras] of [[94.06,-206.3,[6,8,10]],[94.46,-197.05,[1,9,11]]]){
      const b=finca(x,z)
      if(b?.minHeight)for(const i of caras)alzado(city,b,i,pisosCinco)
    }
  }
  const planta=finca(77.49,-195.985),alto=finca(77.02,-201.01)
  if(planta && !planta.facades && alto?.minHeight){
    alta(city,planta,8,7.236,8.74,'door','','7',porteria,direccion)
    alta(city,planta,8,.367,6.862,'fashion','Modas J. González','7',modas,direccion)
    alzado(city,planta,8,siete)
    alzado(city,alto,3,siete)
  }
  yield
  for(const [x,z,u,num,caras] of [[144.51,-206.42,8.554,'2',[6,7,8]],[161.395,-207.25,7.234,'4',[5,6]]]){
    const b=finca(x,z)
    if(!b || b.facades)continue
    alta(city,b,6,u-.937,u+.937,'door','',num,porteria,'Calle Alcalde Muñoz')
    for(const i of caras)alzado(city,b,i,miradores,3.72)
  }
  yield
}
