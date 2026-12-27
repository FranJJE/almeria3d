import { M } from './mesh.js'
import { offset, pose } from './math.js'
import { replantear } from './fincas.js'
import { prism } from './facade.js'
import { contorno, cuarterones, frente, paño, parcela, reja, volumen } from './levante-arquitectura.js'
import { ventana } from './ventanas.js'
import { tejado } from './portadas.js'
import { portadaSanJuan, silleria } from './san-juan-portada.js'

const cal=0xffefd9,crema=0xe6caac,arena=0xd4b593,piedra=0xb99d81
const hierro=0x3b342f,vidrio=0x485258,caoba=0x663e2c

// El polígono del plano engloba la iglesia, sus dependencias y las
// viviendas adosadas. El frente largo del templo mira a General Luque.
// La esquina que da a San Juan se redondea según la parcela 7272101.
const esquina=[
  [-654.74,160.7],[-660.67,149.08],[-661.22,148.31],[-661.74,147.95],
  [-662.38,147.87],[-663.1,147.82],[-663.78,148.06],[-687.57,157.85],
  [-690.65,158.77],[-703,161.46]
]
const testero=[-682.4,171.5]
const realce=10.677

function recercado(m,x,y,h,detalle){
  ventana(m,x,y+h/2,.063,1.476,h,caoba,vidrio,detalle,2,true)
  for(const s of [-1,1])m.box(x+.839*s,y+h*.5,.047,.186,h,.106,arena,M.marble)
  m.box(x,y-.05,.091,1.933,.165,.197,arena,M.marble)
  m.box(x,y+h+.036,.096,2.025,.121,.207,arena,M.marble)
  if(!detalle)return
  m.tri([x-.961,y+h+.092,.113],[x+.961,y+h+.092,.113],[x,y+h+.399,.113],crema,M.plaster)
  reja(m,x,y+h/2,.151,1.451,h,hierro)
  for(const s of [-1,1])
    m.at(pose(x+s*.517,y+h+.237,.146,0,0,-s*.287),()=>m.box(0,0,0,1.123,.111,.149,arena,M.marble))
}

// Paños encalados y recercados de la calle San Juan. El ritmo se
// interrumpe donde cambia la dirección del muro junto al antiguo templo.
function lateral(m,w,low,h,n,detalle){
  const corte=h*.495
  paño(m,0,(low+1.002)/2,.019,w,1.002-low,0xc3ac91,M.ashlar,[0,0,w/3,1])
  for(const y of [corte-.119,corte+.053,h-.279,h-.127])
    m.box(0,y,.041,w,.111,.173,crema,M.marble)
  for(let j=0;j<n;j++){
    const x=w*((j+.5)/n-.5)
    recercado(m,x,corte+.929,h-corte-2.112,detalle)
    if(n===6 && j===1){
      cuarterones(m,x,-.197,.033,1.822,3.669,caoba,detalle)
      m.box(x,3.521,.095,2.106,.151,.22,arena,M.marble)
    }else if(n===6 || j%2===0)recercado(m,x,1.342,2.092,detalle)
  }
}

function viviendas(m,w,base,low,top,detalle){
  const n=4,paso=w/n
  paño(m,0,(low+3.377)/2,.033,w,3.377-low,piedra,M.ashlar,[0,0,w/3,1])
  for(let j=0;j<n;j++){
    const x=w*((j+.5)/n-.5)
    if(j===1)cuarterones(m,x,base,.061,1.79,3.057,caoba,detalle)
    else paño(m,x,base+1.485,.067,paso-.452,2.931,0xa49788,M.shutter)
    for(let k=0;k<7;k++){
      const y=3.651+k*(top-3.685)/7
      const balcon=j===0 || j===3
      ventana(m,x,y+1.344,.054,1.586,balcon?2.36:1.591,cal,vidrio,detalle)
      if(!balcon)continue
      m.box(x,y,.398,paso,.183,.82,crema,M.marble)
      if(detalle)reja(m,x,y+.489,.775,paso,.89,hierro)
      else paño(m,x,y+.489,.775,paso,.89,hierro,M.rail)
    }
  }
}

function nave(m,b,city,detalle){
  const {i,dx,yaw,p,base}=b.sanJuan,real=!!city.survey
  const y=city.land.base(b.cx,b.cz),h=base+realce-y
  const casa=24.146,dependencia=8.273
  if(real){
    // Cubiertas independientes. Se retiran unos centímetros los testeros
    // interiores para no superponer las caras de la sillería y del edificio.
    prism(m,[...contorno(b).slice(11),...contorno(b).slice(0,1),[-704.46,172.841],
      [-689.334,178.221],[-682.4,171.5]].map(([x,z])=>[x,z+.164]),y+dependencia-.061,y+casa,0xe2c1a8)
    prism(m,[[-654.947,160.806],[-660.957,149.221],[-662.182,148.144],
      [-663.769,148.251],[-687.287,158.006],testero],y+dependencia-.069,y+h,arena,M.plaster,0xc0ad96)
  }
  const perfil=contorno(b)
  const centro=real?offset([perfil[i][0],perfil[i][1]],12.344,-7.276,yaw):p(0,-5.549)
  m.at(pose(centro[0],y+h,centro[1],yaw+(real?Math.PI/2:0)),()=>{
    tejado(m,0,.01,0,real?12.622:10.317,real?25.091:11.117,real?1.012:1.44,detalle,0xbd9674)
  })
  return volumen(m,b,city,cal,({i:j,w,wall,low,base:suelo})=>{
    if(!real && i!==j){
      wall(-w/2,w/2,low,h,crema,M.plaster)
      return
    }
    if(j===i || j>=5 && j<10){
      wall(-w/2,w/2,low,h,detalle?0x77583e:piedra,M.plaster)
      silleria(m,w,low,h-.082,detalle)
      m.box(0,h-.039,.041,w,.198,.169,piedra,M.marble)
      if(j!==i)return
      const huecos=real?[-w*.38,-w*.115,w*.416]:[-4.021,4.021]
      for(const x of huecos){
        paño(m,x,h-3.119,.064,.676,1.523,0x92755b,M.ashlar)
        paño(m,x,h-3.119,.072,.417,1.249,0x332c28)
        if(detalle)reja(m,x,h-3.119,.108,.392,1.211,hierro)
      }
      m.at(pose(dx,base-y,0),()=>portadaSanJuan(m,detalle))
      return
    }
    if(j===12){
      wall(-w/2,w/2,low,casa,0xe4c6a9)
      viviendas(m,w,suelo,low,casa,detalle)
      return
    }
    const alto=j===4?h:dependencia
    wall(-w/2,w/2,low,alto,cal,M.plaster)
    if(j===4 || j===3)lateral(m,w,low,alto,j===4?3:6,detalle)
    if(j===1)lateral(m,w,low,alto,14,detalle)
    if(j===11)wall(-w/2,w/2,alto,casa,0xdfb798)
  },real?dependencia:h,0xc2a98e)
}

export function iglesiaSanJuan(city){
  const real=!!city.survey
  const b=real?parcela(city,-679.53,171.19,'Iglesia San Juan Evangelista'):parcela(city,-672.2,156.11,'')
  if(!b)return
  if(real)replantear(city,b,[...contorno(b).slice(0,4),...esquina])
  const i=real?10:3,{x,z,w,yaw}=frente(contorno(b),i)
  const dx=real?w*.115:0,p=(u,v)=>offset([x,z],u+dx,v,yaw)
  const base=city.land.base(...p(0,0))
  b.height=base+realce-city.land.base(b.cx,b.cz)
  b.modelo=nave
  b.sanJuan={i,p,dx,base,yaw}
  return b.sanJuan
}
