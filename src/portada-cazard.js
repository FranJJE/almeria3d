import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { arco, contorno, frente, paño, reja } from './levante-arquitectura.js'
import { intersection, offset, pose } from './math.js'
import { placaCalle } from './mendez-nunez.js'
import { M } from './mesh.js'
import { banderasFachada, fronton, oculo } from './portadas.js'
import { postal } from './postales.js'
import { paving, ribbon, surface } from './suelo.js'

const cal=0xffefcf,clara=0xe6cfab,piedra=0xc6ac8b,sombra=0x9e8367,forja=0x313034

// La entrada de Pablo Cazard desemboca entre dos columnas. Recortar el
// exterior y el patio con el mismo paso que se usa al caminar.
export function accesoCazard(world,b){
  const patio=b.holes?.[0],p=contorno(b)
  if(!world.city.survey || !patio || p.length<5)return
  const {x,z,w,yaw}=frente(p,3)
  if(Math.abs(w-42.25)>.22)return
  const u=-.552,r=1.097,umbral=offset([x,z],u,0,yaw)
  const punto=v=>offset(umbral,0,v,yaw)
  let largo=Infinity
  for(let i=0;i<patio.length;i++){
    const corte=intersection(umbral,punto(-24),patio[i],patio[(i+1)%patio.length])
    if(corte)largo=Math.min(largo,corte[0]*24)
  }
  if(Math.abs(largo-10.57)>.31)return
  b.pasoCazard={a:punto(1.489),b:punto(-largo-1.304),width:r,u}
  b.passages.push(b.pasoCazard)
  forecourt(world,[...umbral,yaw],site=>{
    const {m,city,h,y}=site,alto=city.land.base(b.cx,b.cz)+b.clearance-y
    const borde=[[-r,.058],[r,.058],[r,-largo-.063],[-r,-largo-.063]]
    paving(site,borde,0xe6ccab,M.tile,.014,3.664,[],1.113)
    surface(site,borde,.014)
    site.soffit(0,-largo/2,2*r,largo,alto)
    for(const s of [-1,1]){
      const x=s*(r-.178)
      ribbon(site,[[x,0],[x,-largo]],.087,0x885141,M.marble,.025)
      for(let j=0;j<3;j++){
        const v=-(j+.612)*largo/3
        m.at(pose(s*(r-.043),h(0,v)+1.693,v,s*Math.PI/2),()=>{
          m.box(0,0,0,1.634,.898,.036,forja,M.iroko)
          paño(m,0,0,.026,1.565,.844,cal)
          postal(m,j*2+(s>0?1:0),0,0,.036,1.38)
        })
      }
    }
    for(const d of [1.435,5.576,largo-1.099]){
      m.box(0,alto-.062,-d,2*r,.138,.169,piedra,M.ashlar)
      m.box(0,alto-.156,-d,.761,.059,.137,0xffd69a,M.lamp)
      city.fixture(punto(-d),y+alto-.239,.713)
    }
  },14,102)
}

export function portadaCazard(m,w,suelo,alto,detalle,paso){
  m.at(pose(paso.u,0,0),()=>portada(m,paso.width,suelo,alto,detalle))
  // Machones del pretil y sillares de la esquina de General Tamayo.
  for(let j=0;j<=12;j++)m.box((w-1.417)*(j/12-.5),alto+.29,-.213,1.416,.623,.395,cal,M.ashlar)
  m.box(-w/2+.299,(alto+suelo)*.5-.119,.029,.605,alto-suelo+.25,.119,piedra,M.ashlar)
  if(!detalle)return
  for(let j=0;j<9;j++)m.box(-w/2+.349,suelo+.812+1.245*j,.048,.691,.594,.103,clara,M.marble)
  placaCalle(m,-w/2+1.712,suelo+2.629,'PABLO CAZARD','PLAZA')
}

function portada(m,radio,suelo,alto,detalle){
  const arranque=suelo+3.263,repisa=alto-4.506
  const pilar=1.794,centro=(repisa+suelo)*.5
  paño(m,0,(repisa+arranque)*.5,.044,4.173,repisa-arranque,clara,M.ashlar)
  m.box(0,arranque-.031,.025,radio*2,.111,.296,forja,M.metal)
  oculo(m,0,arranque,.095,radio,piedra,0x292426,detalle,true)
  for(const s of [-1,1]){
    const x=s*pilar
    m.box(s*(radio+.181),(suelo+arranque)*.5,.045,.367,arranque-suelo+.156,.233,clara,M.ashlar)
    m.box(x,centro-.152,.116,.552,repisa-suelo+.361,.292,clara,M.ashlar)
    m.box(x,suelo+.547,.14,.739,1.385,.338,piedra,M.ashlar)
    for(const y of [suelo+1.317,repisa-1.11,repisa-.874]){
      m.box(x,y,.155,.754,.125,.354,piedra,M.marble)
      if(detalle)m.box(x,y+.092,.17,.817,.067,.381,cal,M.marble)
    }
    m.box(x,(repisa+alto)*.5,.098,.493,alto-repisa,.214,clara,M.ashlar)
    for(const y of [repisa+.552,alto-.697])m.box(x,y,.129,.643,.149,.272,piedra,M.marble)
  }
  for(const [dy,l,h,d,c] of [[-.94,4.41,.2,.386,clara],[-.559,4.38,.493,.337,clara],
    [-.285,4.561,.12,.537,sombra],[-.082,4.77,.271,.74,piedra],[.082,4.982,.105,.894,cal]])
    m.box(0,repisa+dy,.5*d-.052,l,h,d,c,M.marble)
  fronton(m,0,alto-.279,.274,4.919,1.144,clara,cal,detalle)
  m.post(0,alto+.866,.288,.468,.123,piedra,M.marble,8,.066)
  m.ellipsoid(0,alto+1.317,.288,.128,.145,.128,clara,M.marble,8,5)
  banderasFachada(m,0,alto-3.548,.273,1.938)
  if(!detalle)return
  arco(m,0,arranque,.218,radio+.28,.08,clara)
  // Las hojas de la cancela se recogen por dentro de ambas jambas.
  for(const s of [-1,1])m.at(pose(s*(radio-.069),suelo,-.537,s*Math.PI/2),()=>{
    reja(m,0,1.593,0,1.102,3.173,forja)
    for(const v of [.786,1.503,2.95])m.box(0,v,.018,1.104,.075,.05,forja,M.metal)
  })
  for(let i=1;i<14;i++){
    const a=i*Math.PI/14
    m.tube([0,arranque,.132],[radio*Math.cos(a),arranque+radio*Math.sin(a),.132],.019,.019,forja,M.metal,5)
  }
  arco(m,0,arranque,.175,.44,.037,forja,12)
  // Relieve del escudo entre el arco y las dos cornisas.
  const e=repisa-1.699
  m.ellipsoid(0,e,.213,.342,.402,.132,piedra,M.marble,10,7)
  m.ellipsoid(0,e,.263,.236,.297,.105,clara,M.marble,9,6)
  m.box(0,e,.369,.05,.444,.022,sombra,M.marble)
  m.box(0,e,.37,.352,.053,.025,sombra,M.marble)
  for(const s of [-1,1])m.ellipsoid(s*.363,e,.198,.115,.269,.111,piedra,M.marble,7,5)
  for(let i=-2;i<=2;i++)m.post(i*.12,e+.23,.246,.243,.048,clara,M.marble,5,.078)
  m.box(0,e+.336,.26,.671,.083,.167,piedra,M.marble)
  const cartel=2.633
  m.box(cartel,suelo+2.14,.142,.831,.809,.075,cal,M.marble)
  letters(m,'Escuela',[cartel,suelo+2.327,.191],[1,0],.736,.161,forja)
  letters(m,'de Arte',[cartel,suelo+2.136,.191],[1,0],.701,.156,forja)
  paño(m,cartel,suelo+1.931,.188,.653,.062,0x408259)
  letters(m,'1',[1.807,suelo+2.711,.286],[1,0],.128,.19,forja)
}
