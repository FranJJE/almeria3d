import { arco, paño } from './levante-arquitectura.js'
import { clamp, pose } from './math.js'
import { M } from './mesh.js'

const madera=0x8c4f31,nogal=0x603322,marfil=0xebd2a7,marmol=0xfff6e8
const n=11,huella=.32,paso=.176,v=2.36,u=-3.16,rellano=v-n*huella,borde=u+n*huella
export const plantaAlta=2*n*paso
export const antepecho=2.153
const altura=d=>paso*clamp(Math.floor(d/huella)+1,0,n)

// El pasillo de la sala de proyección pasa por debajo del segundo tramo.
// A partir del rellano, la última cota distingue las dos superficies.
export function nivel(x,z,ultimo=0){
  if(z< -3.4)return 0
  if(z>antepecho && ultimo>plantaAlta-.215)return plantaAlta
  if(x<u && z> -3.4)return altura(v-z)
  if(ultimo<n*paso-.245)return 0
  return z<=rellano && x<borde?n*paso+altura(x-u):plantaAlta
}
export function techo(x,z,ultimo=0){
  if(z>antepecho && ultimo<1.38)return plantaAlta-.31
  if(ultimo>1.3 || x<u || z>rellano && x<1.6)return 7.91
  if(z> -3.4 && x<borde)return arcoBajo(x)
  return plantaAlta-.31
}
const arcoBajo=x=>.79+2.772*clamp((x-u)/(borde-u),0,1)**.633

function balaustre(m,x,y,z){
  m.post(x,y,z,.848,.027,nogal,M.iroko,6)
  for(const [a,b,r,s] of [[.06,.185,.054,.03],[.251,.163,.03,.057],[.414,.241,.057,.022]])
    m.post(x,y+a,z,b,r,madera,M.iroko,6,s)
}
function barandal(m,r,a,b){
  const [x,z]=a,[u,v]=b,l=Math.hypot(u-x,v-z)
  const giro=Math.atan2(v-z,u-x),cx=(x+u)/2,cz=(z+v)/2
  r.storey=plantaAlta
  r.block(cx,cz,l,.095,1.05,giro)
  m.at(pose(cx,plantaAlta,cz,giro),()=>{
    for(const y of [.062,.941])m.box(0,y,0,l,.1,.132,madera,M.iroko)
    for(let i=0;i<l/.174;i++)balaustre(m,i*.174-l/2,.081,0)
    m.box(-l/2,.516,0,.149,1.035,.152,nogal,M.iroko)
  })
  r.storey=null
}

function pilastra(m,r){
  const z=v-.656
  r.block(u,z,.374,.39)
  m.box(u,r.h/2,z,.337,r.h,.338,nogal,M.iroko)
  for(const [y,h] of [[1.63,1.672],[4.62,3.98]])m.box(u,y,z,.362,h,.366,madera,M.iroko)
  for(const y of [.6,.781,1.36,2.447,3.446,3.556,3.71,6.426])m.box(u,y,z,.433,.076,.432,0xa87248,M.iroko)
  for(let i=0;i<3;i++)paño(m,u,1.081+i*.551,z+.191,.246,.382,nogal,M.iroko)
  m.box(u,3.634,(rellano+z)/2,.417,.212,z-rellano+.482,nogal,M.iroko)
  m.box(-4.34,3.668,z,2.318,.181,.235,madera,M.iroko)
}

function vuelta(m){
  // Moldura continua en el intradós del arco, con el perfil de peldaños encima.
  const punto=(x,y)=>[x,y,rellano+.047]
  for(let i=0;i<n;i++){
    const x=u+i*huella,b=x+huella,h=(n+i+1)*paso
    const a=arcoBajo(x),c=arcoBajo(b)
    m.quad(punto(x,a),punto(b,c),punto(b,h),punto(x,h),marfil,M.marble)
    m.quad([x,a,-3.39],[b,c,-3.39],punto(b,c),punto(x,a),0xc7ab85,M.plaster)
    for(const t of [.063,.139])m.tube([x,a+t,rellano+.066],[b,c+t,rellano+.066],.018,.018,marmol,M.marble,5,false)
  }
}

function hornacina(m){
  const x=-4.337
  arco(m,x,3.304,-3.229,.574,.122,0xe9c392,16)
  paño(m,x,2.814,-3.214,1.149,.996,0xd3a35b)
  for(let i=0;i<16;i++){
    const p=j=>[x+.574*Math.cos(j*Math.PI/16),3.304+.574*Math.sin(j*Math.PI/16),-3.214]
    m.tri([x,3.304,-3.214],p(i),p(i+1),0xdeac61,M.plaster)
  }
  m.box(x,2.38,-3.166,1.16,.093,.414,nogal,M.iroko)
  // Una pieza de escayola, sin reproducir el rostro de la colección.
  m.post(x,2.423,-3.123,.192,.204,marmol,M.marble,10,.12)
  m.ellipsoid(x,2.65,-3.12,.241,.165,.131,marfil,M.marble,10,5)
  m.ellipsoid(x,2.865,-3.12,.132,.179,.119,marmol,M.marble,10,6)
  m.box(x,3.974,-3.267,.589,.049,.169,0xffe6aa,M.lamp)
}

export function escalera(m,r){
  m.box(-4.34,n*paso/2,-2.272,2.36,n*paso,2.226,marfil,M.marble)
  m.box((r.w+borde)/2,plantaAlta-.138,-2.281,r.w-borde,.276,2.261,madera,M.iroko)
  m.box((r.w+1.6)/2,plantaAlta-.139,3.847,r.w-1.6,.278,10.013,madera,M.iroko)
  m.box((1.6-r.w)/2,plantaAlta-.139,(r.d+antepecho)/2,1.6+r.w,.278,r.d-antepecho,marfil,M.plaster)
  m.floor((r.w+1.6)/2,plantaAlta+.003,3.847,r.w-1.6,10.019,0xe6b587,M.tile,[0,0,1.87,4.76])
  r.storey=0
  r.block(-2.482,-2.249,1.566,2.218,2.523)
  r.storey=null
  for(let i=0;i<n;i++){
    const z=v-(i+.5)*huella,h=(i+1)*paso,ancho=i===0?2.846:i===1?2.576:2.354
    const x=-r.w+ancho*.5
    m.box(x,h/2,z,ancho,h,huella,marmol,M.marble)
    m.box(x,h-.044,z+.039,ancho,.058,huella,0xeee3d7,M.marble)
    if(i<2)m.post(-r.w+ancho,h-paso,z,paso,.163,marmol,M.marble,12)
    if(i>1){
      m.box(u,h-.065,z,.128,paso,.331,madera,M.iroko)
      for(const d of [-.076,.076])balaustre(m,u,h,z+d)
    }
    const a=u+(i+.5)*huella,b=h+n*paso
    m.box(a,b-paso/2,-2.282,huella,paso,2.242,marmol,M.marble)
    m.box(a,b+.026,rellano,.321,.091,.143,madera,M.iroko)
    for(const d of [-.076,.076])balaustre(m,a+d,b,rellano)
  }
  vuelta(m)
  pilastra(m,r)
  r.block(-4.337,-3.179,1.16,.403,1.386)
  hornacina(m)
  m.box(u,.831,.012,.198,1.661,2.312,nogal,M.iroko)
  r.block(u,.012,.193,2.312,3.01)
  for(let i=0;i<n;i++){
    const z=v-(i+.5)*huella,h=(i+1)*paso
    m.box(-r.w+.047,h+.7,z,.09,1.415,huella,madera,M.iroko)
    m.box(-r.w+.095,h+.747,z,.052,1.232,huella-.052,nogal,M.iroko)
    m.box(-r.w+.122,h+.747,z,.03,1.159,huella-.097,madera,M.iroko)
  }
  m.tube([-r.w+.084,1.65,v],[-r.w+.084,n*paso+1.526,rellano],.052,.052,nogal,M.iroko,6)
  const y=n*paso+.944
  m.tube([u,1.328,v-.642],[u,y,rellano],.072,.072,madera,M.iroko,8)
  m.tube([u,y,rellano],[borde,y+n*paso,rellano],.082,.082,madera,M.iroko,8)
  r.storey=n*paso+.206
  r.block((u+borde)/2,rellano,borde-u,.12,2.94)
  r.storey=null
  barandal(m,r,[borde,rellano],[1.6,rellano])
  barandal(m,r,[1.6,rellano],[1.6,antepecho])
  barandal(m,r,[-r.w,antepecho],[1.6,antepecho])
}
