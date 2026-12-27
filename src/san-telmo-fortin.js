import { fit, fitMesh } from './architecture.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { along, distance, heading, offset, pose, random, TAU } from './math.js'
import { M } from './mesh.js'
import { cantil } from './san-telmo-rocas.js'

// El eje de la linterna sirve también de origen a la escalera. La fachada
// del faro y la cortina con aspilleras no siguen la misma alineación.
const giro=.269,arranque=[13.49,-7.69],rumbo=heading(arranque,[6.11,-3.97])
const pie=offset([0,0],...arranque,-giro)
const eje=(u,t)=>offset(pie,u,-t,rumbo-giro)
export const accesoFaro=(centro,u,t)=>offset([centro[0]+arranque[0],centro[1]+arranque[1]],u,-t,rumbo)
export const nivelPuerta=3.878
const foco=12.193
const cal=0xfffdf5,negro=0x1d2125,plata=0xb9c0c6,hierro=0x434752
const ocre=0xe6bf8f,sillar=0xf5ddb7,arena=0xefd1a4,albero=0xeec398

// Poniente tiene almenas. Al otro lado de la puerta, la batería gira
// hacia la rada y la pequeña garita queda volada sobre el vértice.
const planta=[[-3.72,-4.109],eje(-1.78,8.3),eje(-1.78,-7.4),[28.78,-1.06],[27.87,.229],
  [24.12,1.55],[17.31,1.91],[9.89,1.926],[7.57,3.083],[-3.72,3.083]]
const terraza=[[-3.48,-3.893],eje(-2.082,8.337),eje(-2.082,-6.852),[28.236,-1.014],[27.464,-.097],
  [24.109,1.135],[17.31,1.53],[9.788,1.558],[7.42,2.88],[-3.48,2.88]]

function sobre(m,a,b,fn){
  const [x,z]=along(a,b,.5)
  m.at(pose(x,0,z,heading(a,b)+Math.PI/2),()=>fn(distance(a,b)))
}

// Costras de mortero en la cal de los lienzos más antiguos.
function desconchon(m,x,y,r,s,azar,c){
  const centro=[x,y,.013]
  const punto=a=>{
    const f=.67+azar()*.45,v=y+Math.sin(a)*s*f
    return [x+Math.cos(a)*r*f,v,.013]
  }
  const inicio=punto(0)
  let p=inicio
  for(let i=1;i<=13;i++){
    const q=i===13?inicio:punto(i*TAU/13)
    m.tri(centro,p,q,c,M.plaster)
    p=q
  }
}

function lienzo(m,detalle,contorno,superior,i){
  const j=(i+1)%contorno.length,base=contorno[i],fin=contorno[j],a=superior[i],b=superior[j]
  const altura=nivelPuerta,distancia=distance(a,b),viejo=i===0||i===9
  const p=([x,z],h)=>[x,h,z]
  const banda=(f,g,c,mat)=>{
    const y=k=>k*(altura+1.23)-1.23
    m.quad(p(along(fin,b,f),y(f)),p(along(base,a,f),y(f)),p(along(base,a,g),y(g)),p(along(fin,b,g),y(g)),
      c,mat,[0,0,distancia/5.15,(g-f)*1.46],undefined,[f?.91:.58,f?.91:.58,1,1])
  }
  banda(0,.477,0xf5dfc4,M.stone)
  banda(.477,1,viejo?ocre:sillar,viejo?M.plaster:M.ashlar)
  sobre(m,a,b,w=>{
    m.box(0,altura-.074,0,w+.124,.187,.219,sillar,M.plaster)
    if(i===1)return
    const h=i===9?.399:i===0?.282:.948
    m.box(0,altura+h/2,-.196,w+.066,h,.454,arena,M.plaster)
    if(i!==9 && i!==0){
      m.box(0,altura+h,-.201,w+.13,.103,.524,sillar,M.plaster)
      return
    }
    for(let k=0;k<8;k++){
      const x=i===9?(k-3.5)*(w-.588)/7:(w-.894)/2-k*.912
      m.box(x,4.632,-.218,.578,.782,.444,arena,M.plaster)
      for(const s of [-1,1]){
        const v=([u,y,z])=>[x+s*u,5.02+y,-.218+s*z]
        m.quad(v([-.29,0,.225]),v([.29,0,.225]),v([.226,.145,.181]),v([-.226,.145,.181]),arena,M.plaster)
        m.quad(v([.29,0,.225]),v([.29,0,-.225]),v([.226,.145,-.181]),v([.226,.145,.181]),arena,M.plaster)
      }
      m.floor(x,5.165,-.218,.453,.364,sillar,M.plaster)
    }
  })
  if(viejo){
    const azar=random(31897+i)
    // Aplicar el mismo talud al revoco y a la fábrica que asoma por debajo.
    const x=base[0]-a[0],z=base[1]-a[1],t=Math.atan2(fin[1]-base[1],fin[0]-base[0])
    const desnivel=Math.atan((Math.abs(-x*Math.sin(t)+z*Math.cos(t)))/(altura+1.23))
    sobre(detalle,a,b,w=>{
      detalle.at(pose(0,altura,0,0,-desnivel),()=>{
        for(let k=0;k<9;k++)
          desconchon(detalle,(azar()-.5)*(w-2.2),-.79-azar()*1.16,.22+azar()*.844,.238+azar()*.354,azar,
            k%3?0xb5997d:0xcbaa89)
      })
    })
  }
}

function garita(m,d){
  const [x,z]=terraza[2]
  m.at(pose(x+.142,0,z-.045),()=>{
    m.post(0,3.012,0,.746,.096,ocre,M.ashlar,8,.741)
    m.post(0,3.718,0,.222,.762,sillar,M.ashlar,8,.735)
    m.post(0,3.94,0,1.94,.671,arena,M.plaster,8)
    m.post(0,5.838,0,.144,.708,ocre,M.plaster,8)
    m.ellipsoid(0,5.976,0,.659,.494,.659,arena,M.plaster,12,8)
  })
  for(let i=0;i<8;i++)d.at(pose(x+.142,0,z-.045,(i+.5)*TAU/8),()=>{
    d.box(0,5.372,.626,.102,.292,.029,0x423e34,M.plaster)
  })
}

function ventana(m,x,y,z,w,h,giro){
  m.at(pose(x,y,z,giro),()=>{
    m.box(0,0,.013,w+.117,h+.117,.048,0xc3ac91,M.plaster)
    m.box(0,0,.039,w,h,.05,0x39404a,M.glass)
    const n=Math.ceil(w/.137)
    for(let i=0;i<=n;i++)m.box(w*(i/n-.5),0,.139,.028,h+.317,.027,negro,M.metal)
    for(const s of [-1,1])m.box(0,s*h*.378,.128,w+.179,.033,.036,hierro,M.metal)
    m.box(0,-h/2-.038,.067,w+.184,.099,.192,sillar,M.plaster)
  })
}

function anexo(m,d){
  m.box(4.41,5.218,-2.083,7.308,2.82,3.247,albero,M.plaster)
  m.floor(4.41,6.639,-2.083,7.306,3.244,0xbb694c,M.paving,[0,0,2.5,1.07])
  for(const s of [-1,1]){
    m.box(4.41,6.936,-2.083+s*1.55,7.308,.647,.165,albero,M.plaster)
    m.box(4.41+s*3.569,6.936,-2.083,.165,.647,3,albero,M.plaster)
  }
  for(const x of [2.41,6.164])ventana(d,x,5.412,-3.725,1.081,.873,Math.PI)
  ventana(d,8.073,5.312,-1.949,.97,1.18,-Math.PI/2)
  d.post(7.809,4.287,-3.758,2.978,.036,hierro,M.metal,6)
  for(let k=0;k<17;k++)d.post(-3.144+k*.121,3.825,-3.381,1.927,.016,hierro,M.metal,5)
  for(const y of [5.134,5.575])d.box(-2.176,y,-3.381,1.996,.043,.039,hierro,M.metal,false)
  // El volumen bajo de la antigua torre se integra en la plataforma.
  const poligono=Array.from({length:8},(_,i)=>offset([11.435,-2.226],0,3.451,(i+.5)*TAU/8))
  m.polygon(poligono,6.232,0xd4bea0,M.plaster)
  for(const [i,p] of poligono.entries())sobre(m,p,poligono[(i+1)%8],w=>{
    m.box(0,5.034,-.144,w+.018,2.389,.292,arena,M.plaster)
    m.box(0,6.282,-.083,w+.084,.136,.328,sillar,M.plaster)
    if(i===4||i===5)m.box(0,5.61,.011,.251,.413,.041,hierro,M.plaster)
  })
  d.box(11.25,6.583,-3.61,.542,.691,.55,plata,M.metal)
  d.ellipsoid(11.65,6.836,-1.342,.373,.36,.158,cal,M.metal)
  d.post(11.65,6.138,-1.34,.685,.042,hierro,M.metal,6)
  for(const [x,z,h] of [[6.123,-2.66,6.04],[7.805,-1.281,4.828],[-1.661,-1.528,5.186]]){
    const y=x<0?10.64:6.42
    m.post(x,y,z,h,.038,hierro,M.metal,6,.017)
    d.post(x,y,z,h*.34,.075,plata,M.metal,7,.068)
    for(const u of [.34,.67,.91])d.post(x,y+h*u,z,.093,.05,cal,M.metal,6)
  }
}

function reja(m,d){
  // La escalera llega de costado al portón. Las cinco aspilleras atraviesan
  // de verdad la parte alta del paño. La propia reja queda cerrada.
  const base=nivelPuerta
  const paño=(a,b,h,y)=>{
    m.box(-(a+b)*.5,y+h/2,-.25,b-a,h,.576,arena,M.plaster)
  }
  paño(-1.11,12.102,1.173,base)
  paño(-1.11,12.102,.73,base+1.589)
  let inicio=-1.11
  const azar=random(984)
  for(let i=0;i<5;i++){
    const u=.18+i*2.323
    paño(inicio,u-.073,.416,base+1.173)
    for(const s of [-1,1])d.box(-u+s*.073,base+1.381,-.243,.015,.417,.542,0xa5825f,M.plaster)
    d.at(pose(-u,base,.037),()=>{
      desconchon(d,-.328,.457,.172,.176,azar,0xe2c194)
      desconchon(d,.482,1.779,.255,.341,azar,0xe8c898)
    })
    inicio=u+.073
  }
  paño(inicio,12.102,.416,base+1.173)
  m.box(-5.496,base+2.318,-.243,13.291,.15,.667,ocre,M.plaster)
  m.box(2.191,base+1.05,-.255,2.273,2.1,.535,albero,M.plaster)
  m.box(2.15,base+2.36,-.193,2.49,.62,.674,0xd1a879,M.plaster)
  m.box(2.15,base+2.684,-.19,2.657,.153,.801,ocre,M.ashlar)
  d.box(2.15,base+1.077,.04,1.54,2.142,.091,0x211e1a,M.plaster)
  for(const s of [-1,1]){
    for(let i=0;i<6;i++)d.box(2.15+s*.913,base+.173+i*.356,.147,.289+i%2*.16,.34,.272,sillar,M.ashlar)
    d.box(2.15+s*.771,base+1.062,.193,.052,2.125,.091,negro,M.metal)
  }
  for(let i=-3;i<=3;i++)
    d.box(2.15+i*.263,base+2.279,.152,.252,.314-.035*Math.abs(i),.282,i%2?sillar:arena,M.ashlar)
  for(let i=-4;i<=4;i++)d.box(2.15+i*.164,base+1.07,.197,.028,2.128,.048,0x656467,M.metal)
  for(const y of [.086,.94,1.917,2.117])d.box(2.15,base+y,.201,1.57,.052,.061,hierro,M.metal)
  d.box(1.565,base+1.015,.266,.172,.31,.095,hierro,M.metal)
  d.box(1.62,base+1.071,.327,.164,.035,.038,plata,M.metal)
  for(const s of [-1,1])for(const h of [.31,1.785]){
    d.box(2.15+.778*s,base+h,.247,.237,.091,.114,negro,M.metal)
    d.post(2.15+.778*s,base+h-.086,.322,.172,.031,hierro,M.metal,7)
  }
}

function indalo(m){
  const pt=(u,v)=>[u,6.259+v,2.157]
  const link=(a,b)=>m.tube(a,b,.026,.026,cal,M.metal,6,false)
  const at=t=>pt(Math.cos(t)*.481,.227+Math.sin(t)*.482)
  for(let i=0;i<10;i++)link(at(i*Math.PI/10),at((i+1)*Math.PI/10))
  link(pt(-.481,.227),pt(.481,.227))
  link(pt(0,.222),pt(0,-.268))
  for(const d of [-1,1])link(pt(0,-.268),pt(d*.238,-.671))
  m.ellipsoid(...pt(0,.377),.098,.097,.046,cal,M.metal,8,4)
}

function torre(m,d){
  // Siete metros de torre cuadrada sobre la batería, con la banda
  // vertical a levante y poniente. El Indalo queda en la cara del puerto.
  const h=nivelPuerta+7
  m.box(0,nivelPuerta+3.478,0,4.212,6.931,4.212,cal,M.plaster)
  for(const s of [-1,1]){
    m.box(s*2.114,nivelPuerta+3.49,0,.038,6.971,1.654,negro,M.plaster)
    m.box(s*2.058,h,0,.142,.286,4.233,cal,M.plaster)
    m.box(0,h,2.056*s,4.133,.286,.147,cal,M.plaster)
    m.box(s*2.125,h,0,.035,.286,1.654,negro,M.plaster)
    d.box(1.944*s,6.639,2.126,.057,5.612,.079,plata,M.metal)
  }
  d.at(pose(0,0,0,-Math.PI/2),()=>indalo(d))
  ventana(d,-2.14,7.53,0,.633,.994,Math.PI/2)
  d.ellipsoid(1.389,h+.336,-.728,.22,.337,.304,cal,M.metal,9,6)
  // La linterna se dibuja aun en la silueta lejana. El núcleo luminoso
  // comparte centro y secuencia de destellos con los dos motores de dibujo.
  m.post(0,h-.19,0,.462,1.141,plata,M.metal,16,1.102)
  m.post(0,h+.264,0,.337,1.036,negro,M.metal,16,1.074)
  m.post(0,h+.568,0,.274,1.064,0x25394a,M.glass,16)
  m.post(0,foco-.471,0,.94,1.067,0x82919b,M.beacon,16)
  m.post(0,foco+.464,0,.141,1.091,hierro,M.metal,16,1.199)
  m.post(0,foco+.585,0,.311,1.343,plata,M.metal,20,.437)
  m.post(0,foco+.882,0,.248,.456,plata,M.metal,14,.338)
  m.ellipsoid(0,foco+1.117,0,.343,.332,.343,plata,M.metal,12,6)
  m.post(0,foco+1.405,0,.79,.038,plata,M.metal,7,.015)
  const punto=(i,y)=>[Math.cos(i*TAU/16)*1.108,y,Math.sin(i*TAU/16)*1.108]
  for(let i=0;i<16;i++){
    const pt=(j,y)=>punto(i+j,y)
    d.tube(pt(0,h+.308),pt(1,h+.308),.036,.036,plata,M.metal,5,false)
    d.tube(pt(0,i%2?foco+.492:h+.32),pt(1,i%2?h+.32:foco+.492),.043,.044,i%3?hierro:plata,M.metal,6,false)
  }
}

export function fortin(world){
  const {city}=world,local=city.map.source==='local'
  city.beacons=[]
  // En otros extractos, comprobar el rectángulo de la batería completa
  // antes de reservarlo, aunque la baliza se encuentre en un extremo.
  const centro=city.survey?[-2517.95,1280.35]:[-2515,1282]
  const punto=offset(centro,12.53,-5.84,giro)
  const sitio=local || city.survey?[...punto,1]:fit(city,...punto,32.61,18.16,giro)
  if(!sitio)return
  const s=sitio[2],[x,z]=offset(sitio,-12.53*s,5.84*s,giro),y=city.land.base(x,z)
  // En el plano local el mar entra unos metros más. Recoger el extremo
  // oriental de la batería sin mover torre, portón, garita ni escalera.
  const plantaActual=lista=>local?lista.map(([u,v])=>[u-Math.max(0,u-18)*.47,v]):lista
  const contorno=plantaActual(planta),superior=plantaActual(terraza)
  const m=new LandmarkMesh(),d=new LandmarkMesh()
  const marco=pose(x,y,z,giro),g=rumbo-giro
  m.at(marco,()=>d.at(marco,()=>{
    m.polygon(superior,nivelPuerta,0xe6c6a1,M.paving,3.396)
    if(local)cantil(m,contorno)
    for(let i=0;i<contorno.length;i++)lienzo(m,d,contorno,superior,i)
    garita(m,d)
    anexo(m,d)
    torre(m,d)
    const [u,v]=eje(-2.038,5.25)
    const portada=pose(u,0,v,g-Math.PI/2)
    m.at(portada,()=>d.at(portada,()=>reja(m,d)))
  }))
  city.solidShape(contorno.map(([u,v])=>offset([x,z],u*s,v*s,giro)),7*s)
  city.solid(x,z,4.252*s,4.252*s,giro,13.65*s)
  city.beacons.push([x,y+s*foco,z])
  fitMesh(m,x,y,z,s)
  fitMesh(d,x,y,z,s)
  world.attachLandmark(x,z,m,36,4720,.254)
  world.attachLandmark(x,z,d,36,452,.235,false)
}
