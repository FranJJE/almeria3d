import { forecourt } from './forecourt.js'
import { linkFootpaths } from './enlaces-pie.js'
import { letters } from './lettering.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { cafePair, table } from './merenderos.js'
import { connectStreet } from './paseos.js'
import { freeTable } from './terraza.js'
import { vistaBarrio } from './vistas-barrio.js'
import { farmaciaQuinientas } from './farmacia-quinientas.js'

const rojo=0xbd1b34,blanco=0xfffaeb,marfil=0xebe8dd,aluminio=0xc9cdca
const acero=0x595b59,tinta=0x232327,madera=0x6a4830,granate=0x72152a
const ancho=3.393,fondo=2.592,cota=.096

// Lona tensada en tres costados. Los dos brazos se pliegan por debajo
// de la tela y dejan todo el frente de calle libre de pilares.
function toldo(m,w,d,rotulo){
  const ang=.218,l=d/Math.cos(ang),alto=2.986-d*Math.tan(ang)
  m.box(0,2.947,.066,w,.163,.164,acero,M.metal)
  m.at(pose(0,2.986,0,0,ang),()=>{
    m.box(0,0,l/2,w,.049,l,rojo,M.cloth)
    for(const s of [-1,1]){
      const x=s*(w/2-.138)
      m.box(x,.024,l/2,.013,.012,l,0xe05a5f,M.cloth)
      m.tube([x,-.154,.019],[x-s*.372,-.169,l*.497],.04,.039,acero,M.metal,6)
      m.tube([x-s*.372,-.169,l*.497],[x,-.096,l],.037,.037,aluminio,M.metal,6)
    }
  })
  m.box(0,alto-.052,d,w,.079,.084,granate,M.metal)
  m.box(0,alto-.223,d+.026,w,.342,.038,rojo,M.cloth)
  for(const z of [-.006,.052])m.box(0,alto-.388,d+z,w,.025,.02,marfil,M.cloth)
  if(rotulo)letters(m,'KIOSKO   MATÍAS',[0,alto-.213,d+.056],[1,0],w*.81,.293,blanco)
}

function frenteBar(m,w){
  const hueco=w-.296
  m.box(0,.448,0,w,.912,.11,blanco,M.metal)
  m.box(0,.091,.065,w,.123,.052,aluminio,M.metal)
  for(const s of [-1,1])m.box(s*(w/2-.055),1.436,0,.108,2.917,.148,marfil,M.metal)
  m.box(0,.981,.098,w+.091,.092,.454,acero,M.metal)
  m.box(0,1.037,.093,w+.102,.035,.469,0xe9ded2,M.marble)
  m.box(0,2.495,.021,w,.554,.123,blanco,M.metal)
  m.box(0,2.733,.047,w,.046,.202,acero,M.metal)
  for(let i=0;i<5;i++)m.box(0,2.454+i*.054,.084,hueco,.018,.024,aluminio,M.metal)
  m.box(0,2.203,0,hueco,.046,.187,0xffe6bc,M.lamp)
  for(let k=0;k<4;k++){
    const x=(k-1.5)*.216
    m.post(x,1.055,.162,.015,.092,blanco,M.porcelain,10)
    m.post(x,1.067,.162,.084,.051,blanco,M.porcelain,10,.066)
    m.post(x,1.148,.162,.005,.054,madera,M.iroko,10)
  }
}

function puesto(m){
  const l=ancho/2,d=fondo/2
  m.box(0,2.882,0,ancho+.175,.239,fondo+.184,acero,M.metal)
  m.box(0,3.019,0,ancho+.247,.068,fondo+.251,0x793f36,M.metal)
  m.box(0,.044,0,ancho,.14,fondo,0x524939,M.tile)
  m.box(0,1.353,d,ancho,2.813,.095,marfil,M.metal)
  m.box(-l,1.34,0,.112,2.868,fondo,blanco,M.metal)
  for(let k=0;k<5;k++)m.box(-l-.056,1.371,(k-2)*.572,.019,2.74,.043,aluminio,M.metal)
  m.box(-l-.068,1.513,0,.039,.037,fondo,aluminio,M.metal)
  // Carta al fondo, visible al mirar sobre el café desde las sillas.
  m.at(pose(-l+.076,1.686,.173,-Math.PI/2),()=>{
    m.box(0,0,0,1.061,.841,.051,madera,M.iroko)
    m.box(0,0,.027,.985,.773,.018,0x263936,M.plaster)
    letters(m,'CAFÉ',[0,.18,.043],[1,0],.826,.213,blanco)
    letters(m,'SOLO',[0,-.041,.043],[1,0],.773,.121,blanco)
    letters(m,'CON LECHE',[0,-.219,.043],[1,0],.821,.125,blanco)
  })
  // Baldas tras el mostrador y cafetera de dos grupos.
  m.box(-.622,1.347,d-.151,1.889,2.509,.185,madera,M.iroko)
  for(let i=0;i<3;i++){
    const y=1.171+.423*i
    m.box(-.662,y,d-.252,1.923,.047,.289,aluminio,M.metal)
    for(let k=0;k<10;k++){
      const x=-1.468+.179*k,col=[0x304b31,0xb65129,0xf7e9bc,0x377c97,0x883528][(k+i*3)%5]
      m.post(x,y+.027,d-.261,.223,.058,col,M.glass,7)
      m.post(x,y+.242,d-.261,.105,.034,col,M.glass,7)
      m.post(x,y+.078,d-.261,.086,.061,marfil,M.paint,7)
    }
  }
  m.box(.64,.512,.84,1.176,1.064,.623,acero,M.metal)
  m.box(.64,1.287,1.101,1.074,.566,.247,tinta,M.metal)
  m.box(.64,1.534,.857,1.126,.165,.661,aluminio,M.metal)
  for(const x of [.391,.858]){
    m.post(x,1.358,.702,.115,.084,acero,M.chrome,9)
    m.box(x,1.114,.716,.137,.129,.125,blanco,M.porcelain)
    for(let j=0;j<3;j++)m.post(x,1.62+.051*j,.746,.079,.085,blanco,M.porcelain,9,.059)
  }
  m.at(pose(0,0,-d,Math.PI),()=>{
    frenteBar(m,ancho)
    toldo(m,ancho+.159,1.408,true)
  })
  m.at(pose(l,0,0,-Math.PI/2),()=>{
    frenteBar(m,fondo)
    toldo(m,fondo+.165,1.427,true)
  })
  m.at(pose(-l,0,0,Math.PI/2),()=>toldo(m,fondo+2.416,1.476,true))
}

function sillas(m){
  for(let j=0;j<5;j++){
    const y=.43+j*.085,z=-j*.048
    m.box(0,y,z,.454,.047,.422,marfil,M.plaster)
    m.box(0,y+.336,z+.197,.435,.169,.034,blanco,M.plaster)
    for(const x of [-.189,.189]){
      m.box(x,y+.043,z+.194,.039,.712,.042,blanco,M.plaster)
      m.box(x,y-.209,z-.163,.034,.422,.044,marfil,M.plaster)
    }
  }
}

const zona='Ciudad Jardín'
const nombres=['Kiosko Matías','Kiosco Matías','Quiosco Matías','Kiosko de Matías','Quiosco de Matías','Matías']
const aliases='500 Viviendas 500vv Quinientas Viviendas Plaza del Niño Jesús Darrícal farmacia'

export function* kioskoMatias(world){
  const {city}=world,real=!!city.survey
  if(!real && city.map.source!=='local')return
  const origen=real?[1407.872,743.546,-.07056]:[1295.81,777.927,.021]
  if(!city.site(...origen.slice(0,2),ancho,fondo,origen[2],0))return
  farmaciaQuinientas(city)
  const ramales=[],calles=[]
  forecourt(world,origen,site=>{
    const {m,p,a,y,rect,soffit,tree}=site
    const centro=cota-.005
    site.patch(1.379,-.328,21.42,5.483,0xd4b698,M.paving,centro,3.654)
    city.addStep(...p(1.379,-.328),21.42,5.483,a,y+cota)
    rect(0,0,ancho,fondo,3.079)
    soffit(-.061,-.491,6.41,4.035,cota+2.227)
    m.at(pose(0,cota,0),()=>puesto(m))
    m.at(pose(-1.98,cota,-1.088,.024),()=>sillas(m))
    rect(-1.98,-1.148,.491,.648,1.289)
    city.fixture(p(0,-1.582),y+2.237,1.27)
    for(const [x,z] of [[-8.667,-1.071],[12.189,-.556]]){
      const t=tree(x,z,'tree',7.54)
      if(t)Object.assign(t,{copa:'ficus',poda:true,anchoCopa:3.638})
    }
    if(real){
      // Mantener la salida de los taxis, la calle de servicio y el
      // paso entre las dos hileras y la puerta de la farmacia.
      site.bays(-11.47,10.329,.182,4,2.638,.88)
      site.bays(8.122,10.315,.184,3,2.651,.86)
    }
    const giro=-Math.PI/2
    let seat
    for(const u of [4.507,7.53,10.352]){
      m.at(pose(u,cota,0,giro),()=>table(m,blanco,0,1,blanco))
      rect(u,0,.94,2.012,1.057,giro)
      if(u===10.352)cafePair(city,p(u,0),y+cota,a+giro,2,1.257)
      else{
        const silla=freeTable(city,p(u,0),y+cota,a+giro)
        seat??=silla
      }
    }
    const cafe={key:'CafeMatias',description:'Café en el Kiosko Matías',hour:10.12,seat,
      access:seat.cafe.stand,face:p(.3,0),pitch:-.062,aliases,
      activityInfo:{id:'Matias',group:'cafe',icon:'cafe',title:'Tomar café en el Kiosko Matías',
        venue:'500 Viviendas · Plaza del Niño Jesús',hint:'Siéntate junto al toldo rojo, delante de la farmacia.',
        aliases:aliases+' kiosco quiosco de Matías café desayunar'}}
    const frente={key:'Matias',description:'Kiosko Matías · 500 Viviendas',nombres,aliases,
      access:p(-6.595,-2.984),face:p(0,0),pitch:-.097,hour:10.24}
    // El paso por el lado norte deja libre la farola junto a la segunda mesa.
    const paso=5.94
    for(const v of [frente,cafe]){
      const u=v===cafe?paso:-6.595,calle=p(u,real?5.56:-7.18)
      v.carAccess=calle
      v.continueOnFoot=true
      connectStreet(city,v,calle,p(u,real?1.197:-2.972),p(u,v===cafe?1.017:-2.984))
      if(vistaBarrio(city,zona,v) && v.streetWalk)calles.push(v.streetWalk)
    }
    ramales.push(['Terraza del Kiosko Matías',frente.access,p(paso,-2.984),p(paso,1.017),cafe.access])
  },24,313)
  if(calles.length===2)yield* linkFootpaths(city,[],ramales,calles,()=>false)
}
