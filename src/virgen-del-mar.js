import { M } from './mesh.js'
import { pose, TAU } from './math.js'
import { paño, arco, volumen, reja } from './levante-arquitectura.js'
import { aEscala } from './fincas.js'
import { portada, puertaOeste } from './portadas-dominicos.js'
import { campanario, oculo, tejado } from './portadas.js'

const cal=0xfffbed,sillar=0xf0dcbd,piedra=0xccae87,bronce=0x796c59,hierro=0x453832
const eje=2.697,izquierda=-2.658,altura=11.32

function roseton(m,x,y,detalle){
  oculo(m,x,y,.197,1.173,sillar,0x263942,detalle)
  if(!detalle)return
  const p=(a,r)=>[x+Math.cos(a)*r,y+Math.sin(a)*r,.294]
  const n=12
  for(let i=0;i<n;i++){
    const a=TAU*i/n,b=TAU*(i+1)/n
    const l=p(a,1.161),r=p(b,1.161),c=p((a+b)*.5,.567)
    m.tri(l,r,c,i%2?0x63544a:0x405463,M.window)
    for(const q of [l,r])m.tube(q,c,.023,.024,bronce,M.metal,4)
    m.tube(c,p(a,.149),.02,.02,bronce,M.metal,4)
  }
  oculo(m,x,y,.323,.224,bronce,0x473e35,true)
}

// La curva del remate continúa por detrás de la portada. Las juntas de la
// cubierta y la albardilla comparten la misma sección en los dos planos.
function boveda(m,real,detalle){
  const n=detalle?24:12,d=real?28.72:21.82
  const p=(i,r,z)=>[eje+Math.cos(i*Math.PI/n)*(4.784+r),altura+Math.sin(i*Math.PI/n)*(4.366+r),z]
  paño(m,eje,altura-.103,.055,10.994,.206,cal)
  for(let i=0;i<n;i++){
    const l=p(i,.715,.055),r=p(i+1,.715,.055)
    const a=p(i,.19,-d),b=p(i+1,.19,-d)
    m.quad(p(i,.19,-.331),p(i+1,.19,-.331),b,a,0xae6449,M.tile,[i*.318,0,(i+1)*.318,d/3])
    m.tri(a,b,[eje,altura,-d],sillar,M.ashlar,[0,0,-1])
    m.tri(l,r,[eje,altura,.055],cal,M.plaster,[0,0,1])
    m.quad(l,r,p(i+1,.715,-.339),p(i,.715,-.339),piedra,M.ashlar)
    m.quad(p(i+1,.715,-.339),p(i,.715,-.339),p(i,0,-.339),p(i+1,0,-.339),sillar,M.ashlar)
    const cinta=(u,v,z,c)=>m.quad(p(i+1,u,z),p(i,u,z),p(i,v,z),p(i+1,v,z),c,M.ashlar)
    cinta(-1.531,.692,.087,sillar)
    cinta(.539,.81,.188,piedra)
    if(detalle)cinta(-1.728,-1.519,.131,piedra)
  }
  for(const s of [-1,1]){
    const x=eje+s*5.211
    m.box(x,altura+.492,.041,2.184,1.207,.414,sillar,M.ashlar)
    for(const y of [altura-.16,altura+1.106])m.box(x,y,.124,2.524,.219,.558,piedra,M.marble)
    m.box(eje+s*4.157,altura-.094,.152,2.239,.251,.369,piedra,M.marble)
    m.box(eje+s*6.122,altura-1.11,.107,1.123,.337,.487,piedra,M.marble)
  }
  m.box(8.783,altura*.489,.038,1.149,altura*1.047,.179,sillar,M.ashlar)
  roseton(m,eje,altura-.026,detalle)
}

// La torre queda detrás del primer tramo de las capillas. Entre las
// esquinas de piedra se ve el revoco blanco, incluso desde los jardines.
function torre(m,real,detalle){
  const x=-6.358,z=real?-9.272:-5.978,w=5.128
  const base=altura+(real?3.836:2.248)
  m.box(x,(altura+base)*.5,z,w,base-altura,w,cal,M.plaster)
  campanario(m,x,base,z,w,cal,detalle,'cuadro')
  const h=base+w*1.303
  for(const s of [-1,1])for(const d of [-1,1]){
    m.box(x+s*2.217,(altura+h)*.5,z+d*2.217,.741,h-altura,.741,sillar,M.ashlar)
  }
  for(const v of [base+w*.356,h]){
    m.box(x,v,z,w+.438,.174,w+.438,piedra,M.ashlar)
    m.box(x,v+.152,z,w+.601,.146,w+.601,sillar,M.marble)
  }
  if(detalle)for(let k=0;k<4;k++){
    m.at(pose(x,base+w*.356,z,k*Math.PI/2),()=>{
      arco(m,0,w*.579,w/2+.033,w*.217,.166,piedra)
      if(k<2){
        const d=w/2-.514
        m.box(0,2.521,d,2.287,.297,.219,0x523d2e,M.iroko)
        m.post(0,1.22,d,1.201,.593,0x806344,M.metal,10,.239)
        m.post(0,1.134,d,.183,.659,bronce,M.metal,10,.581)
        m.post(0,.873,d,.373,.088,bronce,M.metal,6,.041)
      }
      for(const s of [-1,1])m.box(s*1.217,1.462,w/2+.029,.168,3.019,.155,sillar,M.ashlar)
    })
  }
}

function alero(m,w,y,detalle){
  m.box(0,y-.229,.068,w+.089,.168,.239,piedra,M.marble)
  m.box(0,y-.075,.094,w+.151,.136,.383,sillar,M.marble)
  m.box(0,y+.024,.089,w+.159,.091,.53,0x985e42,M.tile)
  if(detalle){
    const n=Math.round(w/.29)
    for(let i=0;i<n;i++)m.tube([(i+.5-n/2)*w/n,y+.073,.357],
      [(i+.5-n/2)*w/n,y+.125,-.069],.067,.081,0xc2805c,M.tile,5)
  }
}

function costado(m,i,w,base,detalle){
  if(i===35){
    // Huecos gemelos en el brazo de poniente del crucero.
    const alto=14.271
    m.box(0,(alto+altura)/2,-4.612,w,alto-altura,9.224,sillar,M.ashlar)
    tejado(m,0,alto,-4.533,w+.318,9.625,1.532,false)
    alero(m,w,alto,detalle)
    for(const s of [-1,1]){
      const x=.983*s
      oculo(m,x,11.488,.063,.723,piedra,0x433e38,detalle,true)
      paño(m,x,10.522,.078,1.446,1.943,0x443b33)
      m.box(x,9.521,.084,1.991,.123,.241,piedra,M.marble)
      if(detalle)reja(m,x,10.518,.117,1.424,1.934,hierro)
    }
    return
  }
  alero(m,w,altura,detalle)
  const x=i===38?-1.382:0
  paño(m,x,8.392,.021,1.435,2.382,0x947b63,M.ashlar)
  paño(m,x+.145,8.311,.038,.884,2.062,0x3e3933)
  if(detalle){
    m.box(x,7.199,.055,1.513,.091,.139,piedra,M.marble)
    reja(m,x+.145,8.315,.067,.87,2.047,hierro)
  }
  if(i===36)puertaOeste(m,base,detalle)
}

export function santuario(m,b,city,detalle,puerta,s){
  return volumen(m,b,city,cal,({i,w,low,base,wall})=>{
    if(i===puerta){
      paño(m,0,(low+1.058)/2,.049,w,1.058-low,sillar,M.ashlar,[0,0,w/3.2,.45])
      wall(-w/2,izquierda*s,low,b.height,sillar,M.ashlar)
      wall(izquierda*s,w/2,low,b.height)
      aEscala(m,0,b.height-altura*s,0,s,()=>{
        boveda(m,city.survey,detalle)
        torre(m,city.survey,detalle)
        m.at(pose(-6.026,0,0),()=>alero(m,6.687,altura,detalle))
        paño(m,-5.942,8.103,.079,.851,2.17,0x312c29)
        oculo(m,-5.942,9.189,.085,.425,piedra,0x312c29,detalle,true)
        m.box(-5.942,6.948,.11,1.361,.187,.377,piedra,M.marble)
        if(detalle){
          reja(m,-5.942,8.158,.113,.84,2.12,hierro)
          for(const d of [-1,1]){
            m.box(-5.942+d*.487,8.121,.089,.147,2.124,.225,sillar,M.marble)
            m.box(-5.942+d*.466,6.769,.07,.159,.189,.251,piedra,M.ashlar)
          }
        }
        if(city.survey){
          tejado(m,20.222,altura,-17.046,17.711,6.105,1.881,detalle)
          tejado(m,-6.142,altura,-10.07,5.522,19.953,1.456,false)
        }
      })
      aEscala(m,eje*s,base,0,s,()=>portada(m,detalle))
      return
    }
    const lateral=city.survey?i>32:i===0
    const tono=lateral?sillar:cal
    wall(-w/2,w/2,low,b.height,tono,lateral?M.ashlar:M.plaster)
    if(city.survey && i>=35){
      costado(m,i,w,base,detalle)
      return
    }
    if(w<1.278)return
    m.box(0,b.height-.232,.034,w+.086,.375,.182,piedra,M.marble)
    if(w<2.683)return
    const n=Math.max(1,Math.floor(w/4.2))
    for(let j=0;j<n;j++){
      const u=w*((j+.5)/n-.5)
      const h=b.height-(lateral?3.5:2.328)*s
      paño(m,u,h,.057,1.269*s,2.35*s,piedra,M.ashlar)
      paño(m,u,h,.083,.891*s,2.031*s,0x49403b)
      if(detalle){
        m.box(u,h-1.114*s,.088,1.447*s,.217*s,.363*s,cal,M.marble)
        reja(m,u,h,.104,.891*s,2.031*s,hierro)
        if(lateral && w>5.5)m.box(w*(j/n-.5)+.301,b.height*.5,.082,.578,b.height,.25,sillar,M.ashlar)
      }
    }
  },b.height,0xc9926a)
}
