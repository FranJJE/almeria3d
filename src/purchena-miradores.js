import { vuelo } from './escaparates-centro.js'
import { arco, paño, volumen } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { bajos, cornisa, puertaBalcon } from './purchena-vanos.js'

const piedra=0xefd9bb,arena=0xceb08f,blanco=0xfffaeb,verde=0x436d67
const cristal=0x40525e,hierro=0x302d33

// El balcón del principal es de piedra calada. Los pilares separan
// los paños de balaustres y reciben las columnas del mirador.
function balaustrada(m,x,y,w,z,n,detalle){
  m.box(x,y-.054,z*.468,w+.05,.177,z+.126,piedra,M.marble)
  m.box(x,y+.884,z,w,.135,.171,piedra,M.marble)
  paño(m,x,y+.153,z,w,.173,arena,M.marble)
  for(let i=0;i<=n;i++){
    const u=x+(w-.159)*(i/n-.5)
    paño(m,u,y+.467,z+.052,.179,.865,piedra,M.marble)
    if(detalle)m.box(u,y-.213,z*.487,.221,.245,z*.618,arena,M.marble)
  }
  if(!detalle)return paño(m,x,y+.53,z,w,.684,piedra,M.rail,[0,0,w*.821,1])
  const p=Math.floor(w/(n*.246))
  for(let k=0;k<n;k++)for(let j=0;j<p;j++){
    const u=x+(w-.159)*((k+(j+.5)/p)/n-.5)
    paño(m,u,y+.51,z,.093,.691,piedra,M.marble)
    paño(m,u,y+.402,z+.01,.153,.177,piedra,M.marble)
  }
}

function medioPunto(m,x,y,z,w,alto,detalle){
  const r=w/2,v=y+alto-r,n=detalle?12:6
  paño(m,x,(v+y)/2,z,w,v-y,cristal,M.window)
  for(let i=0;i<n;i++){
    const p=j=>[x+Math.cos(j*Math.PI/n)*r,v+Math.sin(j*Math.PI/n)*r,z]
    m.tri([x,v,z],p(i),p(i+1),cristal,M.glass)
  }
  arco(m,x,v,z+.013,r,.168,piedra,n)
  paño(m,x,y+alto*.5,z+.052,.092,alto,blanco,M.iroko)
  for(const s of [-1,1])paño(m,x+s*(r+.067),(v+y)/2,z+.03,.184,v-y+.064,piedra,M.marble)
  if(!detalle)return
  arco(m,x,v,z+.046,r-.103,.103,blanco,n)
  paño(m,x,v,z+.043,w,.063,blanco,M.iroko)
  m.box(x,y+alto+.054,z+.067,.202,.286,.147,arena,M.marble)
}

// Los dos cuerpos centrales tienen cuatro luces. En el de Carmen
// Algarra se prolongan los arcos hasta el último piso y el ático
// acristalado. El de López Rull acaba en vanos rectos y frontón ciego.
function galeria(m,w,y,paso,detalle,algarra){
  const a=w*.501,z=algarra?.947:.833,top=y+paso*2
  m.box(0,y+paso,z*.48,a,paso*2,z,arena,M.marble)
  for(const s of [-1,1]){
    const x=s*(a*.5+.013)
    m.quad([x,y,.123],[x,y,z],[x,top,z],[x,top,.123],cristal,M.window,[0,0,1,2],[s,0,0])
    if(detalle)for(const d of [.098,.523*z,z])m.box(x,y+paso,d,.101,paso*2,.087,piedra,M.marble)
  }
  for(let piso=0;piso<2;piso++){
    const base=y+paso*piso
    balaustrada(m,0,base,a+.202,z+.114,4,detalle)
    for(let i=0;i<4;i++){
      const x=a*(i-1.5)/4,ancho=a*.206,alto=paso-1.223
      if(!piso || algarra)medioPunto(m,x,base+.726,z+.019,ancho,alto,detalle)
      else{
        paño(m,x,base+.746+alto*.5,z+.02,ancho,alto,cristal,M.window)
        paño(m,x,base+.746+alto*.5,z+.056,.056,alto,blanco,M.iroko)
      }
    }
    for(let j=0;j<=4;j++){
      const x=a*(j/4-.5)
      m.box(x,base+paso*.591,z+.076,.117,paso-.966,.146,piedra,M.marble)
      if(!detalle)continue
      m.box(x,base+paso-.449,z+.087,.243,.196,.25,blanco,M.marble)
      m.box(x,base+1.013,z+.125,.204,.144,.158,arena,M.marble)
    }
  }
  m.box(0,top-.125,z*.514,a+.409,.247,z+.534,piedra,M.marble)
  m.box(0,top+.077,z*.5,a+.267,.269,z+.325,arena,M.marble)
  const d=z+.176,b=top+.189,h=b+.775
  m.tri([-a*.488,b,d],[a*.488,b,d],[0,h,d],algarra?cristal:piedra,algarra?M.glass:M.marble)
  for(const s of [-1,1]){
    const x=a*.514*s
    m.tube([0,h+.062,d],[x,b,d],.114,.114,piedra,M.marble,5,false)
    if(algarra && detalle)for(let k=0;k<3;k++){
      const l=.796*(1-k/3)
      paño(m,x*k/3,b+l/2,d+.037,.074,l,blanco,M.iroko)
    }
  }
}

function fachada(m,b,city,detalle,algarra){
  const h=b.height,nivel=h-11.682,paso=3.884,rosa=algarra?0xca8374:0xe3aa9d
  const principal=algarra?1:10,lateral=algarra?0:11
  return volumen(m,b,city,piedra,f=>{
    const {w,i,wall}=f
    if(i!==principal && i!==lateral){
      wall()
      if(algarra && i===3)for(let j=0;j<3;j++)for(let k=-1;k<=1;k++)
        puertaBalcon(m,w*.311*k,nivel+.469+paso*j,1.321,2.273,false)
      return
    }
    const frente=i===principal,n=frente?4:algarra?8:6,d=w/n
    const planta=nivel+paso,ultimo=planta+paso
    bajos(m,b,city,f,nivel,detalle,piedra,b.vueltas?.get(i))
    wall(-w*.5,w*.5,nivel,h,rosa)
    m.box(0,nivel-.097,.103,w,.181,.345,arena,M.marble)
    m.box(0,planta-.113,.122,w,.22,.511,piedra,M.marble)
    for(const s of [-1,1]){
      const x=s*(w-.47)*.5
      m.box(x,(h+nivel)*.5,.034,.467,h-nivel,.141,piedra,M.marble)
      m.box(x,planta,.082,.518,.242,.271,arena,M.marble)
    }
    if(frente)balaustrada(m,0,nivel+.163,w-.341,.428,n,detalle)
    balaustrada(m,0,planta,w-.263,.568,n,detalle)
    for(let i=0;i<n;i++){
      const x=d*(i+.5-n*.5)
      medioPunto(m,x,nivel+.222,.064,1.479,2.894,detalle)
      if(!frente)balaustrada(m,x,nivel+.212,2.019,.328,1,detalle)
      if(frente && (i===1 || i===2))continue
      for(const y of [planta,ultimo]){
        const u=y===planta,alto=u?2.667:2.396
        puertaBalcon(m,x,y+.087,1.309,alto,detalle,blanco,piedra)
        if(u && (i%3!==2 || frente))paño(m,x,y+1.427,.126,1.221,2.531,verde,M.shutter,[0,0,1.224,2.667])
        if(!u)vuelo(m,x,y,1.952,.469,arena,detalle)
        if(detalle){
          paño(m,x,y+1.298,.145,.07,2.439,blanco,M.iroko)
          for(const s of [-1,1]){
            const a=x+s*.451,v=y+alto+.343
            m.box(a,v,.224,.258,.174,.217,arena,M.marble)
            m.tube([a,v+.072,.283],[x,v+.247,.283],.07,.064,piedra,M.marble,5,false)
          }
        }
      }
    }
    cornisa(m,w,h,detalle)
    paño(m,0,h+.419,.102,w,.793,hierro,M.rail,[0,0,w*.921,1])
    for(let k=0;k<=n;k++)m.box((w-.217)*(k/n-.5),h+.393,.059,.216,.879,.294,piedra,M.marble)
    if(frente)galeria(m,w,planta,paso,detalle,algarra)
  })
}

export function carmenAlgarra(m,b,city,detalle){return fachada(m,b,city,detalle,true)}
export function lopezRull(m,b,city,detalle){return fachada(m,b,city,detalle,false)}
