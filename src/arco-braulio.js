import { numeroPlaza } from './casas-santo-domingo.js'
import { vuelo } from './escaparates-centro.js'
import { contorno, cuarterones, paño, volumen } from './levante-arquitectura.js'
import { along, distance, offset, pose } from './math.js'
import { placaCalle } from './mendez-nunez.js'
import { M } from './mesh.js'
import { muralBraulio } from './mural-braulio.js'
import { lateralesPaso, tramosCerrados } from './pasajes.js'
import { connectStreet } from './paseos.js'
import { ventana } from './ventanas.js'
import { vistaBarrio } from './vistas-barrio.js'

const cal=0xfff7e9,arena=0xceb492,perfil=0x484441,hierro=0x2d3031,rojo=0xb56842
const luz=2.1,techo=4.15

function balcones(m,x,nivel,w,detalle,abierto=true){
  ventana(m,x,nivel+1.238,.041,w,2.214,perfil,0x443f3c,detalle,2,true)
  if(!abierto)paño(m,x,nivel+1.471,.135,w-.082,1.64,0x555860,M.shutter,[0,0,w,1.64])
  vuelo(m,x,nivel+.151,w+.396,.327,arena,detalle)
  if(detalle)m.box(x,nivel-.081,.128,w+.496,.127,.371,cal,M.marble)
}

// La boca de Real cambia de alineación dentro del propio vano.
// Interpolar sus dos caras hasta el quiebro del portal, sin sacar
// las impostas a la calle ni cerrar el paso a la cámara.
function arco(m,entrada,detalle){
  const n=detalle?24:10,rev=entrada?-1:1
  const p=(u,v,d=0)=>{
    const x=entrada?1.69+(.54-u)*(u<.54?.315:.081):10.261
    return [x+rev*d,v,u]
  }
  const punto=(j,v,d)=>{
    const u=luz*(2*j/n-1)
    return p(u,3.737-.663*(u/luz)**2+v,d)
  }
  for(let j=0;j<n;j++){
    const a=punto(j,0,0),b=punto(j+1,0,0)
    m.quad(a,b,p(b[2],techo+.031),p(a[2],techo+.031),cal,M.plaster,undefined,[rev,0,0])
    m.quad(punto(j,0,.074),punto(j+1,0,.074),punto(j+1,.239,.074),punto(j,.239,.074),
      j%2?rojo:0x9a583b,M.brick,undefined,[rev,0,0])
    m.quad(punto(j,0,.074),punto(j+1,0,.074),punto(j+1,0,-.336),punto(j,0,-.336),
      rojo,M.brick,undefined,[0,-1,0])
    if(detalle)m.quad(punto(j,.239,.074),punto(j+1,.239,.074),punto(j+1,.239,0),punto(j,.239,0),rojo,M.brick)
  }
}

function interior(m,b,city,base,detalle){
  lateralesPaso(b,(a,f)=>{
    const w=distance(a,f)
    if(w<.009)return
    const [x,z]=along(a,f,.5),bajo=city.land.base(x,z)-base-.449
    m.at(pose(x,base,z,Math.atan2(f[1]-a[1],f[0]-a[0])),()=>{
      paño(m,0,(bajo+techo)/2,0,w,techo-bajo,cal)
      if(w<2.6)return
      paño(m,0,bajo+.414,.018,w,.829,0xc0ad98,M.marble)
      if(w>12){
        for(let i=0;i<5;i++){
          const u=(i-2)*w/5
          if(i===3){
            paño(m,u,1.332,.042,2.13,3.471,arena,M.ashlar)
            cuarterones(m,u,bajo+.414,.076,1.754,3.139,cal,detalle)
            m.box(u,3.089,.141,2.274,.165,.29,arena,M.ashlar)
            if(detalle)numeroPlaza(m,u+1.316,2.166,'4')
          }else{
            ventana(m,u,1.549,.054,1.456,2.458,perfil,0x394244,detalle)
            paño(m,u,1.538,.154,1.511,2.449,hierro,M.rail,[0,0,1.527,2.449])
          }
        }
        return
      }
      for(const s of [-1,1]){
        const u=s*w*.234
        paño(m,u,1.197,.059,1.626,3.284,arena,M.ashlar)
        if(s<0)cuarterones(m,u,bajo+.369,.083,1.378,2.822,perfil,detalle)
        else ventana(m,u,1.514,.089,1.442,2.353,perfil,0x4c4941,detalle)
      }
      m.box(0,techo-.248,.168,.662,.135,.303,perfil,M.metal)
      m.box(0,techo-.331,.168,.587,.059,.269,0xffdb94,M.lamp)
    })
  })
}

function puente(m,b,city,detalle){
  const p=contorno(b),datum=city.land.base(b.cx,b.cz)
  const {origen,yaw}=b.arcoReal
  m.polygon(p,datum+techo,0xe5d9c6,M.plaster,4,b.holes)
  interior(m,b,city,datum,detalle)
  m.at(pose(origen[0],datum,origen[1],yaw),()=>{
    arco(m,true,detalle)
    arco(m,false,detalle)
    for(const x of [3.126,6.021,9.102]){
      m.box(x,techo-.081,0,.142,.133,4.264,0xccb598,M.iroko)
      if(detalle && x===6.021)m.box(x,techo-.161,0,.431,.071,.429,0xffdf98,M.lamp)
    }
  })
  return volumen(m,b,city,cal,({i,wall,low,w})=>{
    wall(-w/2,w/2,techo,b.height)
    for(const [a,d] of tramosCerrados(b,p[i],p[(i+1)%p.length]))
      wall(a-w/2,d-w/2,low,techo)
    if(![10,12,13,14,15].includes(i))return
    const fin=i===12 || i===13
    const n=i===10?5:i===13?2:1,d=w/n
    m.box(0,b.height-.083,.087,w,.162,.231,cal,M.marble)
    for(let k=0;k<n;k++){
      const x=(k+.5)*d-w/2
      for(const j of [0,1])balcones(m,x,techo+j*3.114,fin?.986:1.209,detalle,(i+j+k)%3!==2)
    }
    if(i===15 && detalle){
      numeroPlaza(m,.837,2.264,'76')
      placaCalle(m,.888,3.181,'B. MORENO')
    }
  })
}

function sur({m,i,w,y,cota,top,detalle}){
  const real=i===13,n=real?5:1,d=w/n,planta=top-6.783
  paño(m,0,(y+top)/2,0,w,top-y,cal)
  m.box(0,top-.128,.077,w,.174,.241,cal,M.marble)
  m.box(0,planta-.115,.097,w,.131,.253,arena,M.ashlar)
  for(let j=0;j<n;j++){
    const x=d*(j+.5)-w/2
    for(const k of [0,1])balcones(m,x,planta+k*3.114,1.204,detalle,(j+2*k)%4===2)
    const b=cota(x),h=planta-b-.482
    if(!real || j>1)ventana(m,x,b+h/2,.067,1.237,h,perfil,0x3e4544,detalle)
  }
  if(real){
    const x=-w/2+d,b=cota(x)-.096,h=planta-b-.46
    paño(m,x,b+h/2,.066,2*d-.489,h,hierro,M.shutter,[0,0,4.132,h])
    numeroPlaza(m,x-d+.074,b+h-.147,'78')
  }
}

export function arcoBraulio(city,finca){
  const b=city.blocks.cell(-190.91,311.95).find(b=>Math.hypot(b.cx+190.905,b.cz-311.95)<.081 &&
    !b.modelo && !b.modelled && b.passages?.length===2 && contorno(b).length===17)
  const paso=b?.passages.find(q=>distance(q.a,[-178.44,319.17])<.033 && distance(q.b,[-188.19,315.99])<.033)
  if(!paso || Math.abs(paso.width-luz)>.02)return
  const yaw=Math.atan2(paso.b[1]-paso.a[1],paso.b[0]-paso.a[0]),p=(u,v)=>offset(paso.a,u,v,yaw)
  const datum=city.land.base(b.cx,b.cz)
  b.arcoReal={origen:paso.a,yaw}
  Object.assign(b,{height:10.926,clearance:techo,modelo:puente})
  city.addCeiling(...p(5.967,0),8.622,4.217,yaw,datum+3.606)
  city.fixture(p(5.862,.035),datum+3.714,.656)
  muralBraulio(city)
  const casa=finca(-192.21,323.985)
  if(casa && contorno(casa).length===17){
    casa.height=10.926+datum-city.land.base(casa.cx,casa.cz)
    for(const i of [13,15])(casa.frentesCentro??=[])[i]=sur
  }
  const vista={key:'ArcoBraulio',description:'Arco de Braulio Moreno',aliases:['Real 76','Real 78','Braulio Moreno'],
    access:p(-2.168,.288),face:p(3.478,.136),carAccess:[-181.01,323.66],pitch:-.282,hour:10.614,
    continueOnFoot:true}
  connectStreet(city,vista,vista.carAccess,[-179.297,324.642])
  vistaBarrio(city,'Casco histórico',vista)
}
