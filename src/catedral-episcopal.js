import { cuarterones, paño, volumen } from './levante-arquitectura.js'
import { pose, TAU } from './math.js'
import { M } from './mesh.js'
import { arcoPiedra, farolPared, medioPunto } from './catedral-piedra.js'

const crema=0xf0dcbb,sombra=0xb99d81,cantera=0xe6c6a2,marfil=0xfff8e9
const vidrio=0x304346,hierro=0x302a25,caoba=0x563325
const bajo=6.441,terraza=6.894

// Los vanos se agrupan de dos en dos en los extremos. Entre ellos
// y el cuerpo adelantado hay dos ventanas con balcón enrasado.
function vano(m,x,y,r,h,alto,detalle){
  const fondo=alto?.026:.115,z=fondo+.048
  medioPunto(m,x,y,fondo,r,h,alto?0x4c4946:vidrio,M.window,detalle)
  if(!detalle)return
  const p=alto?marfil:hierro
  arcoPiedra(m,x,y+h,fondo-.008,r,.081,.099,alto?cantera:crema)
  if(alto){
    arcoPiedra(m,x,y+h,fondo+.084,r+.071,.137,.067,crema,false)
    medioPunto(m,x,y+h-.037,z,r-.018,.038,0xd1c3af,M.marble)
    paño(m,x,y+h,z+.024,2*r+.163,.135,marfil)
  }else{
    for(let i=1;i<=5;i++)paño(m,x,y+i*h/5,z,2*r,.052,hierro,M.metal)
    for(const s of [-1,1])paño(m,x+s*(r+.085),y+h/2,z+.037,.16,h+.045,crema,M.marble)
  }
  for(let i=-2;i<=2;i++)
    paño(m,x+r*i*.481,y+h*.5,z+.013,alto?.086:.052,h,p,alto?M.plaster:M.metal)
}

function vuelta(m,x,y,w,z,h){
  // El relieve central y las dos alas de la moldura inferior.
  paño(m,x,y+h*.5,z,w,h,crema,M.marble)
  for(const s of [-1,1]){
    m.quad([x,y+h+.248,z+.04],[x,y+h+.125,z+.04],[x+s*w/2,y+h-.057,z+.04],
      [x+s*w/2,y+h+.031,z+.04],cantera,M.marble,undefined,[0,0,1])
    paño(m,x+s*(w/2-.055),y+h/2,z+.027,.111,h,cantera,M.marble)
  }
  m.tube([x,y+h+.143,z],[x,y+h+.143,z+.099],.33,.327,cantera,M.marble,14)
  m.tube([x,y+h+.143,z+.091],[x,y+h+.143,z+.133],.181,.19,sombra,M.marble,10)
}

function balaustrada(m,x,w,d,detalle,centro=false){
  const y=terraza
  if(!detalle){
    paño(m,x,y+.31,d,w,.845,marfil,M.rail,[0,0,w*.573,1])
    paño(m,x,y-.186,d,w+.139,.284,crema)
    return
  }
  m.box(x,y-.141,d*.46,w+.227,.263,d+.191,cantera,M.marble)
  m.box(x,y+.039,d*.46,w+.073,.106,d+.157,marfil,M.marble)
  m.box(x,y+.858,d,w+.137,.133,.244,marfil,M.marble)
  for(const s of [-1,1]){
    m.box(x+s*w/2,y+.46,d,.189,.822,.192,marfil,M.marble)
    if(d>.32)m.box(x+s*w/2,y+.846,d/2,.154,.126,d,marfil,M.marble)
  }
  // Tres tramos en el balcón principal. La balaustrada se recorta
  // en la cara del pasamanos también desde el pie de la Catedral.
  const n=Math.max(3,Math.round(w/.207))
  for(let j=1;j<n;j++){
    const u=x+w*(j/n-.5)
    if(centro && (j%Math.floor(n/3)===0)){
      m.box(u,y+.431,d,.21,.79,.193,marfil,M.marble)
      continue
    }
    const p=(s,h,r)=>[u+s*r,y+h,d]
    for(const [a,b,r,t] of [[.088,.269,.079,.045],[.269,.414,.045,.086],[.414,.797,.086,.049]])
      m.quad(p(-1,a,r),p(1,a,r),p(1,b,t),p(-1,b,t),marfil,M.marble)
  }
}

function medallon(m,x,y,r){
  const z=.466
  m.tube([x,y,z-.084],[x,y,z],r+.093,r+.048,cantera,M.marble,16)
  m.tube([x,y,z],[x,y,z+.055],r,r,marfil,M.marble,16)
  for(let j=0;j<8;j++){
    const p=(t,d)=>[x+r*d*Math.cos(TAU*t/8),y+r*d*Math.sin(TAU*t/8),z+.069]
    m.tri(p(j-.322,.503),p(j+.322,.503),p(j,.829),sombra,M.marble,[0,0,1])
  }
}

function portico(m,h,detalle){
  const r=1.332,y=3.588,z=.408
  const a=3.238
  paño(m,0,h*.5-.298,.348,a*2,h+.596,0xefdbbd,M.plaster,[0,0,2,4])
  for(const s of [-1,1])m.quad([s*a,-.656,.348],[s*a,-.656,0],[s*a,h,0],[s*a,h,.348],cantera,M.plaster)
  medioPunto(m,0,-.04,z,r,y+.04,0x3e241e,M.iroko,detalle)
  medioPunto(m,0,terraza,z,1.111,3.012,vidrio,M.window,detalle)
  balaustrada(m,0,5.791,1.134,detalle,true)
  m.tri([-a,h-.49,.349],[a,h-.49,.349],[0,h+1.184,.349],crema,M.plaster,[0,0,1])
  if(!detalle)return
  cuarterones(m,0,-.063,z+.013,r*1.984,y+.073,caoba,true)
  for(const [d,b,t] of [[.011,.086,.194],[.098,.119,.101],[.217,.124,.144],[.339,.091,.173]]){
    arcoPiedra(m,0,y,.376,r+d,b,t,cantera)
    for(const s of [-1,1])m.box(s*(r+d+b*.5),y*.437,.376+t/2,b,y*1.126,t,cantera,M.marble)
  }
  const radio=1.106
  arcoPiedra(m,0,9.901,z-.018,radio,.107,.116,marfil)
  arcoPiedra(m,0,9.901,z,radio+.116,.185,.165,cantera)
  for(let j=1;j<=7;j++){
    const t=j*Math.PI/8,ex=Math.cos(t)*radio,ey=Math.sin(t)*radio
    m.tube([0,9.901,z+.041],[ex,9.901+ey,z+.041],.028,.036,marfil,M.marble,4,false)
    m.tube([0,y,z+.053],[ex*1.175,y+ey*1.175,z+.053],.028,.036,caoba,M.iroko,4,false)
  }
  arcoPiedra(m,0,9.901,z+.102,.476,.068,.011,marfil,false)
  paño(m,0,9.87,z+.146,2.284,.163,marfil)
  paño(m,0,9.551,z+.102,2.284,.051,marfil)
  for(const d of [-1,-.333,.333,1])paño(m,d*radio,8.379,z+.09,.118,3.029,marfil)
  for(const s of [-1,1]){
    for(const u of [1.451,2.414]){
      m.box(s*u,6.419,.763,.341,.286,.923,cantera,M.marble)
      m.box(s*u,6.068,.625,.234,.521,.487,crema,M.marble)
      m.post(s*u,5.644,.538,.414,.064,cantera,M.marble,7,.235)
    }
    farolPared(m,s*2.311,4.118,.354)
    medallon(m,s*2.176,h-1.339,.393)
    m.at(pose(s*a*.5,h+.092,.362,0,0,-s*.345),()=>{
      m.box(0,0,.045,3.529,.243,.531,cantera,M.marble)
      m.box(0,.176,.128,3.597,.146,.628,crema,M.marble)
      for(let j=-2;j<=2;j++)m.box(.674*j,-.227,.198,.204,.223,.348,cantera,M.marble)
    })
  }
  medallon(m,0,h-.636,.452)
  m.box(0,h-.716,.536,.381,.46,.159,crema,M.marble)
  m.box(0,h-.671,.622,.254,.056,.043,sombra,M.marble)
  m.box(0,h-.716,.622,.056,.326,.043,sombra,M.marble)
}

function cornisa(m,x,w,h,detalle){
  if(!detalle){
    paño(m,x,h-.326,.135,w,.457,cantera)
    return
  }
  m.box(x,h-.731,.088,w,.117,.235,cantera,M.marble)
  m.box(x,h-.224,.091,w,.222,.483,cantera,M.marble)
  m.box(x,h-.051,.113,w,.135,.567,crema,M.marble)
  const n=Math.round(w/.739)
  for(let j=0;j<n;j++)m.box(x+w*((j+.5)/n-.5),h-.474,.174,.198,.349,.304,cantera,M.marble)
}

function ala(m,s,w,h,detalle){
  const x=s*5.071
  if(detalle)vuelta(m,x,1.267,2.026,.061,4.424)
  vano(m,x,1.673,.57,2.965,false,detalle)
  vano(m,x,terraza,.639,2.803,true,detalle)
  balaustrada(m,x,1.489,.186,detalle)
  const par=s*10.307
  if(detalle)vuelta(m,par,1.267,3.976,.061,4.424)
  for(const d of [-.863,.863]){
    vano(m,par+d,1.673,.535,2.935,false,detalle)
    vano(m,par+d,terraza,.629,2.803,true,detalle)
  }
  balaustrada(m,par,3.796,.661,detalle)
  cornisa(m,s*(w/4+1.619),w/2-3.238,h,detalle)
}

export function episcopal(m,b,city,detalle){
  return volumen(m,b,city,crema,({i,w,low,base,wall})=>{
    wall()
    if(i===1)return
    const h=b.height-base
    m.at(pose(0,base,0),()=>{
      const inferior=low-base
      paño(m,0,(.859+inferior)/2,.023,w,.859-inferior,0xf5c4aa,M.ashlar,[0,0,w/4.15,(.859-inferior)/4.15])
      if(detalle)for(let y=1.348;y<bajo;y+=.531)paño(m,0,y,.022,w,.024,sombra)
      for(const y of [bajo,9.523,9.764])paño(m,0,y,.024,w,.098,cantera)
      if(i===3){
        portico(m,h,detalle)
        for(const s of [-1,1])ala(m,s,w,h,detalle)
      }else{
        cornisa(m,0,w,h,false)
        const n=Math.round(w/4.06)
        for(let j=0;j<n;j++){
          const x=w*((j+.5)/n-.5)
          vano(m,x,1.746,.617,2.817,false,false)
          vano(m,x,terraza,.698,2.772,true,false)
          if(!detalle)continue
          for(const y of [4.563,terraza+2.772])arcoPiedra(m,x,y,.113,.615,.108,.053,cantera,false)
          paño(m,x,3.072,.141,1.238,2.999,hierro,M.rail)
          paño(m,x,8.421,.081,.071,3.034,marfil)
          paño(m,x,1.633,.107,1.461,.118,cantera)
        }
      }
    })
  },b.height,0xc0ad9b)
}
