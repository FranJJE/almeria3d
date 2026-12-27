import { places } from './almeria.js'
import { bergantin, hueco, portal } from './chanca-bergantin.js'
import { goytisolo } from './chanca-goytisolo.js'
import { conchas } from './chanca-local.js'
import { cruceRemo, remo } from './chanca-plan.js'
import { edificio } from './fincas.js'
import { forecourt } from './forecourt.js'
import { contorno, frente, volumen } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { offset } from './math.js'
import { M } from './mesh.js'
import { connectStreet } from './paseos.js'
import { compressor, panel } from './viviendas.js'
import { vistaBarrio } from './vistas-barrio.js'

const salmon=0xe7a88e,ocre=0xc39c5f,piedra=0xb9988d,crema=0xf5dfb6
const verde=0x5b9982,gris=0x766e71,blanco=0xfffaeb

// Las dos ramas del conjunto de 1982 se retranquean en las plantas
// altas. El portal del 6 queda frente a la desembocadura de Bergantín.
const seis=-1.034,veintiuno=2.443
function tienda(m,u,y,w,detalle){
  panel(m,u,y-.429,.022,w,3.396,gris,M.granito,[0,0,w/3.5,.9])
  panel(m,u,y+.356,.033,w-.742,2.214,0xb6b8ae,M.services,[.033,.253,.954,.497])
  panel(m,u,y-.166,.054,1.412,2.755,0x405862,M.window)
  if(detalle){
    for(const s of [-1,1])panel(m,u+s*.766,y-.133,.067,.153,2.756,0x474341)
    m.box(u,y+2.762,.115,w+.103,.46,.232,0x78a9ad,M.metal)
    for(const s of [-1,1])panel(m,u+s*w*.236,y+2.708,.24,w*.101,.058,blanco,M.metal)
  }
}

function alto(m,b,i,w,low,detalle){
  const frenteRemo=i===2 || i===4 || i===6,goytisolo=i===1
  const n=Math.max(1,Math.round(w/3.228))
  for(let k=0;k<n;k++){
    const u=w*((k+.5)/n-.5)
    const primero=frenteRemo || goytisolo && u>0?1:0
    for(let j=primero;j<2;j++){
      const y=low+.841+j*3.017
      hueco(m,u,y,0,1.311,k+7*j,detalle)
      if(detalle && k%4===1 && j===1)compressor(m,u+.868,y-.263,.036,k)
    }
  }
  m.box(0,b.height-.152,.036,w,.217,.151,ocre,M.plaster)
}

// El desnivel supera los cuatro metros entre el centro de parcela y
// la esquina. Escalonar el parapeto por grupos de huecos para que el
// primer piso no quede enterrado, manteniendo el volumen de Catastro.
function calle(m,b,city,datos,detalle){
  const {i,x,z,w,yaw,low,wall}=datos,esRemo=i===12
  const centro=city.land.base(b.cx,b.cz),n=esRemo?20:18,ancho=w/n
  const piso=u=>city.land.base(...offset([x,z],u,0,yaw))-centro
  const inicio=k=>ancho*(k-n*.5)
  for(let j=0;j<n;j+=2){
    const l=inicio(j),r=inicio(j+2),u=(l+r)/2
    const base=piso(u),top=Math.max(b.height,base+5.834)
    const color=j%8===0?0xe5a185:salmon
    wall(l,r,low,top,color)
    if(top>b.height){
      // La cubierta baja continúa hasta encontrar el segundo volumen.
      // El cuerpo que sobresale en el centro tiene el mismo plano.
      const d=esRemo?3.264:2.712
      m.box(u,(top+b.height)/2,-d*.5-.012,r-l,top-b.height,d,color,M.plaster,false)
    }
    m.box(u,top-.119,.044,r-l,.141,.184,ocre,M.plaster)
    const friso=esRemo?j<8:true
    if(friso){
      panel(m,u,low,.006,r-l,base+1.172-low,gris,M.granito,[0,0,ancho,.83])
      panel(m,u,base+1.17,.007,r-l,.317,0xe6b55b)
      panel(m,u,base+1.484,.008,r-l,1.557,verde)
    }else panel(m,u,low,.008,r-l,base+.934-low,piedra,M.ashlar)
    const escaparate=esRemo && j===8
    if(escaparate)tienda(m,u-1.024,base,r-l-2.048,detalle)
    for(let k=j;k<j+2;k++){
      const a=inicio(k)+ancho/2,y=piso(a),v=top-1.959
      panel(m,a,v-.134,.016,1.667,1.588,crema,M.plaster)
      hueco(m,a,v,0,1.309,39+k,detalle,k%5===3)
      if(detalle && k%5===2)compressor(m,a+.971,v-.124,.038,k)
      if(escaparate)continue
      if(!esRemo && k===9)portal(m,veintiuno,piso(veintiuno),21,detalle)
      else if(esRemo && k===10)portal(m,a,y,'',detalle,0x693b29)
      else if(k%7===3)portal(m,a,y,'',detalle,0x774538)
      else hueco(m,a,y+1.063,0,k%2?1.183:1.381,k,detalle,true)
    }
  }
  if(esRemo)portal(m,seis,piso(seis),6,detalle,0x4f3934)
}

function viviendas(m,b,city,detalle){
  return volumen(m,b,city,salmon,datos=>{
    const {i,w,low,base,wall}=datos
    if(!b.minHeight && (i===11 || i===12))return calle(m,b,city,datos,detalle)
    wall()
    if(w<2.813)return
    if(b.minHeight)return alto(m,b,i,w,low,detalle)
    const pisos=Math.max(1,Math.round((b.height-base)/3.087))
    panel(m,0,base+.127,.017,w,b.height-base-.278,0xefe1c9,M.lime,[0,0,Math.round(w/6.1)||1,pisos*.5])
  })
}

function esquina(city){
  const b=edificio(city,{nombre:'',real:[-1135.82,120.03,12],dibuja:viviendas,portalPropio:true,plantas:viviendas})
  if(!b)return
  const x=frente(contorno(b),12).w/2+seis
  alta(city,b,12,x-.68,x+.68,'door','','6',null,'Calle Remo')
  const u=frente(contorno(b),11).w/2+veintiuno
  alta(city,b,11,u-.68,u+.68,'door','','21',null,'Calle de Juan Goytisolo')
}

// Los brazos de luz salen de los testeros y el tendido cruza hacia la
// esquina del 6. El vano queda libre por encima de la calzada.
function tendido({m,h,y,city,p}){
  const c=0x5b5750
  for(const [a,b] of [
    [[-4.063,5.641,-3.583],[4.512,5.384,-5.117]],
    [[-4.063,5.819,-3.583],[4.512,5.571,-5.117]],
    [[-4.063,5.239,-4.254],[4.532,5.719,-4.022]],
    [[-4.617,5.641,-2.951],[-4.993,5.143,4.243]],
    [[-6.733,5.088,-2.943],[-5.273,5.163,4.243]]
  ]){
    const punto=t=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])-1.192*t*(1-t),a[2]+t*(b[2]-a[2])]
    for(let i=0;i<6;i++)m.tube(punto(i/6),punto((i+1)/6),.016,.016,c,M.metal,4,false)
  }
  const z=-6.796,v=h(-4,z)+5.187
  m.tube([-4.072,v-.368,z],[-2.663,v,z],.036,.033,c,M.metal,6,false)
  m.ellipsoid(-2.542,v,z,.307,.107,.194,c,M.metal,9,4)
  m.ellipsoid(-2.542,v-.084,z,.266,.046,.169,0xffedde,M.lamp,9,3)
  city.fixture(p(-2.542,z),y+v-.076,.615)
}

export function* calleRemo(world){
  const {city}=world
  if(!city.survey)return conchas(city)
  bergantin(city)
  esquina(city)
  yield
  goytisolo(city)
  forecourt(world,cruceRemo,tendido,12,138)
  // El punto de La Chanca sigue identificando al barrio. La antigua
  // llegada caía en el interior del 6. Esperar en la acera de enfrente.
  const carAccess=remo(.211,-9.736)
  const llegada={...places[20],access:remo(-3.055,3.533),face:remo(-16.713,-2.729),
    pitch:-.247,carAccess,roadside:[...remo(-13.44,-4.917),-.17],description:'Calle Bergantín'}
  connectStreet(city,llegada)
  city.entrances.set(20,llegada)
  const cuesta={key:'Remo',continueOnFoot:true,description:'La cuesta de la calle Remo',
    aliases:'Bergantín Juan Goytisolo Ruano José Garat',access:remo(2.777,6.419),
    face:remo(-2.866,-14.53),pitch:-.228,hour:15.523,carAccess}
  connectStreet(city,cuesta)
  vistaBarrio(city,'La Chanca',cuesta)
  yield
}
