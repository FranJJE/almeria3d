import { arcadeTop } from './architecture.js'
import { contorno, cuarterones, frente, paño, reja } from './levante-arquitectura.js'
import { along, distance, offset, pose } from './math.js'
import { placaCalle } from './mendez-nunez.js'
import { M } from './mesh.js'
import { lateralesPaso, tramosCerrados } from './pasajes.js'
import { farolDePared, fronton } from './portadas.js'

const piedra=0xe6c6a6,tierra=0xb89776,clara=0xf2d6ae,bronce=0x5c4832
const eje=-1.882,radio=1.106

// Dos arcos laterales y otro hacia Hernán Cortés. Las tres luces se
// recortan en los propios muros para que coincidan con el paso a pie.
export function porticoSantiago(city,b){
  if(!city.survey || !b || b.passages)return
  const p=contorno(b)
  if(p.length!==17 || Math.abs(frente(p,2).w-5.86)>.08)return
  const {x,z,yaw}=frente(p,2),q=(u,v)=>offset([x,z],u,v,yaw)
  b.clearance=3.868
  b.passages=[{a:q(-4.42,eje),b:q(4.42,eje),width:radio},
    {a:q(0,1.572),b:q(0,eje),width:1.215}]
  b.porticoSantiago={x,z,yaw}
  const vista=city.vistasBarrio.get('Centro')?.get('Santiago')
  if(vista)vista.arcos=[q(-5,eje),q(4.5,eje)]
  city.addCeiling(...q(0,eje),5.788,3.737,yaw,city.land.base(b.cx,b.cz)+b.clearance)
}

export function bajoCampanario(m,b,city,detalle){
  const y=city.land.base(b.cx,b.cz),techo=y+b.clearance
  const {x,z,yaw}=b.porticoSantiago
  lateralesPaso(b,(a,f)=>{
    const longitud=distance(a,f)
    if(longitud<.01)return
    const base=city.land.base(...along(a,f,.5))-.353
    const punto=(p,h)=>[p[0],h,p[1]]
    m.quad(punto(a,base),punto(f,base),punto(f,techo),punto(a,techo),tierra,M.ashlar,[0,0,longitud/3.3,1.61])
  })
  m.at(pose(x,city.land.base(x,z),z,yaw),()=>{
    m.box(0,techo-city.land.base(x,z)+.061,-1.741,5.632,.131,3.462,tierra,M.ashlar)
    const v=eje-radio
    cuarterones(m,0,-.055,v+.061,1.948,2.809,0x513627,detalle)
    for(const s of [-1,1])m.box(s*1.099,1.387,v+.154,.247,2.874,.177,piedra,M.ashlar)
    fronton(m,0,2.955,v+.152,2.272,.572,piedra,bronce,detalle)
  })
}

export function arcoTorre(m,b,{i,wall,low,base,w}){
  const p=contorno(b),cortes=tramosCerrados(b,p[i],p[i+1]),techo=b.clearance
  wall(-w/2,w/2,techo,b.height,piedra,M.ashlar)
  for(const [a,f] of cortes){
    const l=a-w/2,r=f-w/2
    wall(l,r,low,techo,tierra,M.ashlar)
    for(const y of [base+.341,base+3.325,base+3.449])
      m.box((l+r)*.5,y,.023,r-l+.087,.116,.194,tierra,M.marble)
  }
  const izq=cortes[0][1],der=cortes[1][0],x=(izq+der-w)*.5
  arcadeTop(m,x,base+3.429,.019,(der-izq)/2,techo,.681,.083,tierra,piedra)
  for(const y of [techo-.035,techo+.182,8.953])
    m.box(0,y,.045,w+.149,.176,.279,tierra,M.marble)
}

export function testero(m,w,base,alto,detalle){
  // El muro hacia los Aljibes alterna cajones de mampostería y
  // verdugadas. Las dos franjas lisas se prolongan hasta la esquina.
  for(let i=0;i<8;i++){
    const y=base+.277+i*1.629
    paño(m,0,y,.052,w,.23,tierra,M.buffBrick,[0,0,w/2.5,.117])
  }
  paño(m,0,base+1.231,.057,w,2.874,piedra,M.ashlar,[0,0,w/3.104,1])
  m.box(0,alto-.342,.106,w,.255,.331,tierra,M.marble)
  if(detalle)placaCalle(m,w/2-1.071,base+2.251,'LAS TIENDAS')
}

export function huecosTiendas(m,detalle){
  // Dos ventanas verticales, la hendidura junto al campanario y los
  // faroles bajos enmarcan la portada renacentista.
  for(const s of [-1,1]){
    paño(m,s*5.367,4.466,.032,1.266,2.633,0x3a302a)
    if(!detalle)continue
    reja(m,s*5.367,4.466,.081,1.266,2.633,bronce)
    farolDePared(m,s*2.091,2.508,bronce)
    for(let i=0;i<11;i++)for(let j=0;j<5;j++)
      m.post(s*(.226+j*.303),.506+i*.395,.282,.041,.039,0xb7a177,M.metal,4)
  }
  paño(m,14.131,9.548,.07,.456,.962,0x312c29)
  if(detalle)placaCalle(m,-14.635,2.611,'TENOR IRIBARNE')
}

// Relieve de la portada lateral. Las siluetas de piedra tienen muy
// poco vuelo y quedan contenidas en el tablero entre las dos columnas.
export function relieveSantiago(m){
  m.box(0,8.501,.358,3.771,3.014,.204,0x997c5f,M.ashlar)
  for(let i=0;i<11;i++){
    const a=1.43+i*.115
    m.tube([.423*Math.cos(a),8.987+.364*Math.sin(a),.521],
      [1.667*Math.cos(a),8.322+1.434*Math.sin(a),.495],.047,.128,0xd7b897,M.ashlar,5)
  }
  const forma=(x,y,w,h,z=.617)=>m.ellipsoid(x,y,z,w,h,.143,piedra,M.ashlar,10,6)
  forma(-.159,8.146,.885,.52)
  forma(.706,8.542,.327,.687)
  forma(1.055,8.876,.422,.223)
  for(const a of [-.667,-.405,.271,.496]){
    const s=a<0?-1:1
    m.tube([a,8.159,.657],[a+s*.367,7.871,.61],.174,.132,clara,M.ashlar,6)
    m.tube([a+s*.367,7.871,.61],[a+s*.508,7.428+.467*s,.725],.109,.082,piedra,M.ashlar,6)
  }
  forma(-.256,8.902,.351,.617,.672)
  forma(-.121,9.588,.217,.271,.708)
  m.tube([-.126,9.226,.746],[-.784,9.358,.778],.131,.093,clara,M.ashlar,6)
  m.tube([-.721,9.301,.784],[-1.32,9.875,.782],.052,.014,clara,M.ashlar,5)
  for(const s of [-1,1])m.box(s*1.855,8.554,.572,.164,3.326,.297,piedra,M.marble)
}
