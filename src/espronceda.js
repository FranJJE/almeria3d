import { banderaAlmeria, flag } from './brisa.js'
import { vuelo } from './escaparates-centro.js'
import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { contorno, frente, paño, reja } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { pose } from './math.js'
import { placaCalle } from './mendez-nunez.js'
import { M } from './mesh.js'
import { connectStreet } from './paseos.js'
import { paving, ribbon, surface } from './suelo.js'
import { ventana } from './ventanas.js'
import { vistaBarrio } from './vistas-barrio.js'

const terracota=0xbd725d,cal=0xf5ebd8,piedra=0xe0ceb4,marco=0x594a41,rejaGris=0x72787a
const eje=-1.195,rellano=1.008,fondo=3.506,huella=.337,salto=.163
const nombre='Agrupación de Hermandades y Cofradías'

function ventanaSede(m,x,y,w,h,detalle,abajo){
  paño(m,x,y,.022,w+.187,h+.229,piedra,M.ashlar)
  ventana(m,x,y,.045,w,h,marco,0x444450,detalle)
  const d=h*(abajo?.844:.656)
  paño(m,x,y+(h-d)/2,.144,w-.083,d,0xc0ad95,M.shutter,[0,0,w,d])
  if(abajo){
    if(detalle)reja(m,x,y,.213,w+.037,h+.061,marco)
    else paño(m,x,y,.195,w,h,marco,M.rail,[0,0,w,1])
  }else vuelo(m,x,y-h/2,1.947,.307,cal,detalle)
}

function balcón(m,nivel,detalle){
  ventana(m,eje,nivel+1.23,.037,1.681,2.44,cal,0x514b49,detalle)
  paño(m,eje,nivel+1.972,.122,1.619,.898,0xc5ac91,M.shutter)
  vuelo(m,eje,nivel,2.496,.957,piedra,detalle)
  for(const [i,d] of [.928,.846,.753].entries())m.box(eje,nivel-.187-i*.081,d/2,2.427-i*.119,.106,d,cal,M.marble)
  const rojo=0xb9282b,verde=0x167042
  for(const [i,colores] of [[verde,cal,verde],[rojo,0xfacc42,rojo],null].entries()){
    const x=eje+(i-1)*.924
    m.tube([x,nivel,.968],[x,nivel+2.945,1.386],.024,.018,0xc1bcb1,M.metal,6)
    m.ellipsoid(x,nivel+2.953,1.39,.049,.057,.049,0xd1ad53,M.metal,6,4)
    m.at(pose(x,nivel+2.805,1.372,.774+(1-i)*.208,0,-.238),()=>{
      if(colores)flag(m,0,0,0,.912,1.556,colores,{stripe:i===1?.25:1/3,slope:.139})
      else banderaAlmeria(m,0,0,0,.912,1.556,.139)
    })
  }
}

// La fachada del callejón queda por encima de la rasante. La cota del
// dintel se toma en el mismo eje que los peldaños y la cancela.
function acceso(m,t,w,h,detalle){
  const z=t.umbral
  m.box(0,z+1.393,.083,w,2.844,.131,0x342f31,M.metal)
  for(const s of [-1,1]){
    const x=s*w*.234
    paño(m,x,z+1.426,.162,w*.42,2.628,0x464646,M.glass)
    if(detalle){
      m.box(s*.133,z+1.04,.215,.046,.563,.082,piedra,M.chrome)
      m.box(x,z+2.165,.192,w*.454,.081,.109,marco,M.metal)
    }
  }
  m.box(1.448,z+2.299,.174,.924,.493,.052,cal,M.marble)
  if(detalle){
    letters(m,'AGRUPACIÓN',[1.448,z+2.396,.207],[1,0],.833,.106,marco)
    letters(m,'DE COFRADÍAS',[1.448,z+2.209,.207],[1,0],.836,.094,marco)
  }
  return true
}

function sede({m,i,w,y,nivel,top,detalle}){
  const atrio=i===1 || i===0,esquina=i===13 || i===14
  paño(m,0,(y+top)/2,0,w,top-y,terracota)
  const cornisa=top-.336,basamento=nivel-(atrio?3.194:3.001)
  paño(m,0,(y+basamento)/2,.023,w,basamento-y,piedra,M.ashlar,[0,0,w/3,(basamento-y)/3])
  m.box(0,basamento,.045,w,.071,.151,cal,M.marble)
  m.box(0,cornisa,.087,w,.149,.298,cal,M.marble)
  m.box(0,top-.071,.145,w,.147,.396,piedra,M.marble)
  if(atrio){
    const x=i===1?2.135:1.689
    ventanaSede(m,x,nivel+1.267,1.623,2.305,detalle,false)
    if(i===1){
      ventanaSede(m,x,nivel-2.008,1.593,1.556,detalle,true)
      balcón(m,nivel,detalle)
    }else{
      for(const u of [-.128,1.049]){
        m.box(u,basamento-.521,.104,.894,.928,.132,0xadb3ae,M.metal)
        if(detalle)m.box(u+.364,basamento-.521,.197,.049,.18,.079,marco,M.metal)
      }
    }
    return
  }
  const n=esquina?(i===13?6:5):Math.floor(w/3.286)
  for(let k=0;k<n;k++){
    const x=w*((k+.5)/n-.5)
    ventanaSede(m,x,nivel+1.312,1.228,1.573,detalle,false)
    if(k%3!==1)ventanaSede(m,x,nivel-1.657,1.391,1.256,detalle,true)
  }
  if(esquina && detalle)placaCalle(m,(i===13?1:-1)*(w/2-.843),nivel-.533,i===13?'MURILLO':'CISNEROS')
}

// El portón queda abierto contra las dos barandas. En el peldaño más bajo
// la pendiente de la calle es distinta a cada lado de la verja.
function escalinata({m,city,p,y,a,rect}){
  const ancho=2.613
  const nivel=i=>rellano-(6-i)*salto
  for(let i=0;i<7;i++){
    const piso=nivel(i),d=i===6?fondo-6*huella:huella
    const z=fondo-i*huella-d/2
    m.box(eje,(piso-.434)/2,z,ancho,piso+.434,d,piedra,M.ashlar)
    m.box(eje,piso-.029,z,ancho+.071,.059,d+.029,cal,M.marble)
  }
  city.addStep(...p(eje,fondo/2),ancho,fondo,a,y,(_,v)=>nivel(Math.min(6,Math.floor((fondo/2-v)/huella))))
  for(const s of [-1,1]){
    const x=eje+s*ancho/2
    rect(x,fondo/2,.095,fondo,2.486)
    for(let i=0;i<=19;i++){
      const z=fondo*i/19
      m.box(x,1.077,z,.045,2.876,.069,rejaGris,M.metal)
    }
    for(const v of [.183,2.374])m.box(x,v,fondo/2,.079,.077,fondo,rejaGris,M.metal)
    m.box(x,1.042,fondo,.118,2.927,.133,0x596068,M.metal)
    m.box(x-s*.154,1.088,fondo-1.137,.061,2.229,.115,rejaGris,M.metal)
    for(const v of [.272,2.234])m.box(x-s*.154,v,fondo-.557,.063,.078,1.132,rejaGris,M.metal)
  }
}

function rincon(site){
  const {p,city,y,h}=site
  const patio=[[-3.693,0],[3.693,0],[7.49,8.336],[5.35,9.713],[-3.677,8.821]]
  paving(site,patio,0xc0ad95,M.paving,.032,2.235)
  surface(site,patio,.032)
  for(const d of [4.091,6.712])ribbon(site,[[-3.66,d],[3.626+d*.456,d]],.119,0x908679,M.tile,.046)
  escalinata(site)
  const farol=p(1.118,2.031)
  const luz=city.prop('lamp',...farol,site.a,.114,4.157)
  luz.finish={family:'forja',paint:0x343233}
  luz.y=y+h(1.118,2.031)+.032
  const arbol=city.prop('tree',...p(3.684,5.057),site.a,.197,5.763)
  arbol.copa='redonda'
  arbol.anchoCopa=2.084
  site.patch(3.684,5.057,1.036,1.036,0x89776a,M.dirt,.048)
  arbol.y=y+h(3.684,5.057)+.031
  city.fixture(p(eje,1.696),y+3.777,.463)
}

export function espronceda(world,finca){
  const city=world.city,b=finca(-199.65,253.96)
  if(!b || contorno(b).length!==15)return
  const {x,z,w,yaw}=frente(contorno(b),1)
  if(Math.abs(w-7.387)>.03)return
  for(const i of [0,1,2,4,6,13,14])(b.frentesCentro??=[])[i]=sede
  const t=alta(city,b,1,w/2+eje-.961,w/2+eje+.961,'office',nombre,'1',acceso,'Rincón de Espronceda')
  if(!t)return
  const {p,h}=forecourt(world,[x,z,yaw],rincon,14,164)
  t.umbral=rellano-h(eje,0)
  t.aliases='Agrupación de Cofradías plaza del Rincón de Espronceda Calle Cisneros 8 Murillo'
  const llegada={face:p(eje,0),access:p(1.014,7.676),carAccess:[-217.007,249.996],pitch:-.314,continueOnFoot:true}
  connectStreet(city,llegada,llegada.carAccess,[-219.389,255.136],[-207.729,264.775],[-205.091,266.491])
  t.arrival=llegada
  vistaBarrio(city,'Casco histórico',{key:'Espronceda',description:'Rincón de Espronceda · Agrupación de Cofradías',
    aliases:[nombre,'Calle Cisneros','Plaza Rincón de Espronceda'],hour:16.346,...llegada})
}
