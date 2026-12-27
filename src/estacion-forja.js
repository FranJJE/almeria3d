import { letters } from './lettering.js'
import { pose, TAU } from './math.js'
import { M } from './mesh.js'
import { panel } from './viviendas.js'

// Las dos carenas comparten eje, pero el reloj muestra la caja y la
// maquinaria por dentro y la moldura de fundición hacia la plaza.
export const dial=8.086,radius=.699
export const hierro=0x575e35,verde=0x71794c,oscuro=0x333e2b
const dorado=0xc39c53,tinta=0x191c21

export function pletina(m,x,y,u,v,z,ancho,c=hierro){
  const k=.5*ancho/Math.hypot(u-x,v-y),dx=(v-y)*k,dy=(x-u)*k
  m.quad([x+dx,y+dy,z],[u+dx,v+dy,z],[u-dx,v-dy,z],[x-dx,y-dy,z],c,M.metal)
}

export function rombo(m,x,y,z,r,c){
  m.quad([x,y-r,z],[x+r,y,z],[x,y+r,z],[x-r,y,z],c,M.plaster)
}

// Tiras planas para las filigranas que se leen de frente. Las barras
// principales y las molduras que arrojan sombra sí tienen sección.
export function aro(m,x,y,z,r,g,c,n=12){
  const p=(j,d)=>[x+Math.cos(j*TAU/n)*d,y+Math.sin(j*TAU/n)*d,z]
  for(let i=0;i<n;i++)m.quad(p(i,r-g),p(i,r),p(i+1,r),p(i+1,r-g),c,M.metal)
}

export function flor(m,x,y,z,r,c){
  const p=(i,t)=>[x+r*t*Math.cos(i*TAU/8),y+r*t*Math.sin(i*TAU/8),z]
  for(let i=0;i<8;i+=2)m.quad([x,y,z],p(i-1,.46),p(i,1),p(i+1,.46),c,M.metal)
}

function trasera(m){
  m.box(0,0,.13,1.952,1.962,.228,oscuro,M.metal)
  panel(m,0,-.911,.252,1.83,1.822,0xb64c39)
  for(const s of [-1,1]){
    panel(m,0,s*.827-.038,.269,1.706,.076,oscuro)
    panel(m,s*.828,-.841,.27,.078,1.683,oscuro)
    m.box(s*.433,-1.558,.171,.041,1.173,.043,hierro,M.metal)
    for(const k of [-1,1])m.post(s*.481,-2.253,.466+k*.277,.682,.019,oscuro,M.metal,5)
    m.box(0,-1.932,s*.271+.466,.968,.032,.035,hierro,M.metal)
  }
  m.box(0,-2.276,.456,1.185,.104,.845,oscuro,M.metal)
  m.box(0,-1.482,.24,.051,.985,.062,dorado,M.metal)
  m.tube([0,-1.971,.226],[0,-1.971,.271],.116,.116,dorado,M.metal,12)
}

function remates(m){
  m.box(0,0,.166,2.095,1.874,.261,verde,M.metal)
  panel(m,0,-.825,.306,1.853,1.652,hierro)
  for(const s of [-1,1]){
    m.box(0,s*.873,.297,2.328,.12,.166,hierro,M.metal)
    for(const x of [.816,1.004]){
      m.post(x*s,-.865,.364,1.749,.069,verde,M.metal,7)
      for(const j of [-1,0,1])m.post(x*s,j*.729-.047,.364,.103,.094,oscuro,M.metal,7)
    }
    aro(m,s*.904,1.037,.349,.16,.036,verde)
    flor(m,s*.904,1.037,.354,.152,verde)
    m.post(s*.904,1.125,.332,.219,.071,verde,M.metal,6,.007)
    for(let i=0;i<3;i++)aro(m,s*(.184+.244*i),-1.026+i*.061,.348,.161-i*.026,.042,hierro)
    m.post(.987*s,-1.128,.306,.287,.015,hierro,M.metal,6,.093)
  }
  rombo(m,0,1.098,.326,.334,verde)
  flor(m,0,1.106,.36,.225,dorado)
  m.post(0,-1.318,.336,.238,.011,verde,M.metal,8,.119)
}

// El filete de cada cifra mide sólo unos centímetros. Las barras radiales
// conservan su grosor incluso al alejarse del eje para ver el reloj de lado.
function cifra(m,romano){
  const paso=romano.length===4?.059:.084
  for(let i=0;i<romano.length;i++){
    const letra=romano[i],x=(i-(romano.length-1)/2)*paso
    if(letra==='I')panel(m,x,.387,.006,.026,.186,tinta)
    else for(const s of [-1,1])
      pletina(m,letra==='V'?x:x-s*.037,.387,x+s*.037,.573,.006,.024,tinta)
  }
}

export function esfera(m,interior){
  m.at(pose(0,dial,0),()=>{
    if(interior)trasera(m)
    else remates(m)
    for(const [z,r,c,mat] of [[.352,.834,oscuro,M.metal],[.379,.766,verde,M.metal],
      [.396,.735,dorado,M.metal],[.404,radius,0xfff3df,M.lamp]]){
      m.tube([0,0,z-.056],[0,0,z],r,r,c,mat,40)
    }
    aro(m,0,0,.416,.353,.018,tinta,36)
    const numeros=['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI']
    for(let j=0;j<60;j++){
      const a=j*TAU/60
      m.at(pose(0,0,.421,0,0,-a),()=>{
        panel(m,0,.609,0,j%5?.014:.026,j%5?.036:.058,tinta)
        if(!(j%5))cifra(m,numeros[j/5])
      })
    }
    if(interior){
      letters(m,'PAUL GARNIER',[0,.119,.426],[1,0],.498,.084,tinta)
      letters(m,'PARIS',[0,-.148,.426],[1,0],.284,.081,tinta)
    }
    m.tube([0,0,.437],[0,0,.511],.072,.053,tinta,M.metal,10)
  })
}
