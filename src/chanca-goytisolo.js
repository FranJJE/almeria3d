import { hueco, portal } from './chanca-bergantin.js'
import { edificio } from './fincas.js'
import { letters } from './lettering.js'
import { contorno, frente, volumen } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { offset } from './math.js'
import { M } from './mesh.js'
import { cruzFarmacia } from './tiendas.js'
import { compressor, coolingShade, panel } from './viviendas.js'

const cal=0xfffaeb,crema=0xe6dabe,gris=0x93867e,azul=0x273c45
const juan='Calle de Juan Goytisolo'
const bloques=[
  // Finca, cara, calle, número, posición desde el centro, estuco,
  // planta baja, ejes y cuerpos salientes desde la izquierda.
  [-1204.03,69.92,7,juan,43,1.411,0xedc4b8,0xc66c4a,4,[3]],
  [-1186.09,70.71,10,juan,37,2.351,0xeee4d0,0xafa57a,6,[0,5]],
  [-1164.99,78.24,1,juan,null,0,0xe2bb6c,0xa94232,2,[]],
  [-1172.17,81.01,5,'Calle Remo',11,-1.288,0xf5c9b7,0xba9e92,3,[1]],
  [-1188.62,80.58,13,'Calle José Garat',6,-6.903,0xe5ca84,0xebce78,6,[1,4]]
]

function farmacia(m,x,y,w,detalle){
  const verde=0x36654f
  panel(m,x,y-.279,.017,w,3.349,gris,M.granito,[0,0,w/4.5,1.33])
  panel(m,x,y+.287,.04,w-.487,2.23,0xbaafa6,M.services,[.064,.003,.935,.233])
  panel(m,x,y-.128,.063,1.862,2.682,0x57736a,M.window)
  for(const s of [-1,1])panel(m,x+s*.923,y-.161,.067,.117,2.74,verde,M.metal)
  m.box(x,y+2.768,.105,w-.201,.572,.207,verde,M.metal)
  letters(m,'FARMACIA',[x,y+2.763,.224],[1,0],4.101,.682,cal,null,M.backlit)
  if(detalle)cruzFarmacia(m,x+w/2-.538,y+2.812)
}

function bajos(m,{x,z,yaw,w,low},ficha,detalle,cota){
  const {n,centro,ejes,bajo}=ficha
  const suelo=u=>cota(...offset([x,z],u,0,yaw))
  panel(m,0,low,.007,w,3.229-low,bajo,M.plaster)
  panel(m,0,low,.019,w,suelo(0)+.676-low,gris,M.granito,[0,0,w/3.5,.9])
  if(n===37)farmacia(m,-w/4,suelo(-w/4),w/2-.11,detalle)
  if(n)portal(m,centro,suelo(centro),n,detalle,azul,crema)
  const huecos=n?ejes:3
  for(let i=0;i<huecos;i++){
    const u=w*((i+.5)/huecos-.5),y=suelo(u)
    if(!n && i!==1)portal(m,u,y,'',detalle,0x522d23,0xe4b46a)
    else if(n===11 && i===0){
      panel(m,u-.171,y-.144,.047,1.697,2.623,0x866e56,M.shutter)
      panel(m,u-.171,y+2.556,.051,1.849,.328,cal,M.metal)
    }else if((n!==37 || u>0) && (!n || Math.abs(u-centro)>1.713)){
      hueco(m,u,y+.874,0,n?1.38:.976,i+5,detalle,true)
    }
  }
}

function altas(m,b,ancho,ficha,detalle){
  const {n,ejes,salientes,color}=ficha
  const niveles=b.levels-1,base=3.223,alto=(b.height-base-.454)/niveles
  const tramo=ancho/ejes
  for(let k=0;k<ejes;k++){
    const x=(k+.5-ejes/2)*tramo,sale=salientes.includes(k)
    const v=sale?.684:n===37?.237:0
    if(v)m.box(x,(b.height+base)/2,v/2,tramo,b.height-base,v,color,M.plaster)
    for(let j=0;j<niveles;j++){
      const y=base+j*alto,t=17+k+5*j
      if(sale){
        const c=n===37?0xd9bf75:n===6?0x9ca87f:crema
        panel(m,x,y,v+.018,tramo,.658,c,M.plaster)
        hueco(m,x,y+.711,v,tramo-.348,t,detalle,j%2===0,1.8)
        if(detalle && t%5===1)coolingShade(m,x,y+2.677,v+.072,tramo-.117,0x558477,.784)
      }else{
        const w=k%3?1.376:1.074
        hueco(m,x,y+.813,v,w,t,detalle,k%2===0 && j===0)
        if(detalle && k && t%7===1)compressor(m,x+.313,y+.431,v+.032,t)
      }
    }
  }
  m.box(0,base-.027,.156,ancho,.136,.343,n===37?0xc0ad76:gris,M.plaster)
}

function finca(ficha){
  return (m,b,city,detalle)=>{
    const y=city.land.base(b.cx,b.cz),cota=(x,z)=>city.land.base(x,z)-y
    return volumen(m,b,city,ficha.color,datos=>{
      const {x,z,i,w,wall,yaw,base}=datos
      wall()
      if(i===ficha.i){
        bajos(m,datos,ficha,detalle,cota)
        altas(m,b,w,ficha,detalle)
        return
      }
      if(w<4.131 || city.buildingAt(...offset([x,z],0,.434,yaw),.083))return
      const ejes=Math.max(2,Math.round(w/3.392)),paso=(b.height-base-.522)/b.levels
      panel(m,0,base-.614,.013,w,paso+.597,ficha.bajo,M.plaster)
      for(let j=0;j<b.levels;j++)for(let k=0;k<ejes;k++){
        const u=(k+.5-ejes*.5)*w/ejes
        hueco(m,u,base+j*paso+.927,0,1.248,k+3*j,detalle,j===0)
      }
    })
  }
}

// La droguería de la foto histórica de Remo no aporta una ficha actual.
// La farmacia del 37 sí publica su dirección en Juan Goytisolo.
export function goytisolo(city){
  for(const [x,z,i,calle,n,centro,color,bajo,ejes,salientes] of bloques){
    const ficha={i,n,centro,color,bajo,ejes,salientes}
    const b=edificio(city,{nombre:'',real:[x,z,i],dibuja:finca(ficha),portalPropio:true})
    if(!b || !n)continue
    const w=frente(contorno(b),i).w,u=w/2+centro
    alta(city,b,i,u-.681,u+.681,'door','',String(n),null,calle)
    if(n===37)alta(city,b,i,.055,w/2-.055,'pharmacy','Farmacia Dori Martín','37',null,calle)
  }
}
