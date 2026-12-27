import { numeroPlaza } from './casas-santo-domingo.js'
import { farolPared } from './catedral-piedra.js'
import { rejaCurva } from './cisneros.js'
import { vuelo } from './escaparates-centro.js'
import { letters } from './lettering.js'
import { cuarterones, paño } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { offset } from './math.js'
import { M } from './mesh.js'
import { portalSolis } from './portales-solis.js'
import { ventana } from './ventanas.js'

const cal=0xffeed9,piedra=0xc8ab88,arena=0xefe1ce,madera=0x633825,metal=0x3e3634

function petit(m,t,w,h,detalle){
  const mora=0x76504b,v=h-.544
  m.box(0,v+.212,.129,w+.377,.473,.229,mora,M.iroko)
  letters(m,'Le Petit Bébé',[0,v+.199,.257],[1,0],w+.137,.286,cal)
  paño(m,0,(v-.21)/2,.064,w,v+.237,cal,M.marble)
  paño(m,0,v/2,.095,w-.208,v-.154,0xdacdc8,M.window)
  if(detalle){
    for(const s of [-1,1]){
      const x=(w/2-.229)*s
      m.box(x,v/2,.123,.119,v,.147,cal,M.marble)
      m.box(x*.257,v/2,.127,.067,v,.101,cal,M.marble)
    }
    for(const [x,c] of [[-.993,0xc0b586],[.921,0xb7d2c9]]){
      const a=v-.613
      m.box(x,a+.071,.126,.042,.212,.031,0xc69959,M.metal)
      m.quad([x-.279,a-.731,.134],[x+.279,a-.731,.134],[x+.178,a,.134],[x-.178,a,.134],c,M.cloth)
      for(const s of [-1,1])paño(m,x+.21*s,a-.109,.143,.247,.211,c,M.cloth)
      paño(m,x,a-.323,.158,.39,.066,cal,M.cloth)
    }
    m.box(0,v-.218,.137,w-.251,.131,.082,cal,M.iroko)
  }
  return true
}

function puerta(m,x,b,v,a,detalle,c){
  paño(m,x,(b+v)/2,.061,a+.311,v-b+.214,cal,M.ashlar)
  for(const s of [-1,1])m.box(x+s*(a+.143)/2,(b+v)/2,.105,.129,v-b+.192,.133,piedra,M.ashlar)
  cuarterones(m,x,b,.107,a,v-b,c,detalle)
}

function cornisa(m,w,top,detalle){
  for(const [v,a,d] of [[-.539,.116,.183],[-.278,.147,.288],[-.11,.196,.38]])
    m.box(0,top+v,d/2,w,a,d+.106,piedra,M.ashlar)
  if(detalle)for(let k=.332;k<w;k+=.473)m.box(k-w/2,top-.394,.121,.133,.178,.317,cal,M.ashlar)
}

function setentaDos({m,w,y,cota,top,detalle}){
  const primero=top-7.368
  paño(m,0,(y+top)/2,0,w,top-y,0xf3d497)
  paño(m,0,(y+primero)/2,.017,w,primero-y,0xc9a789,M.ashlar,[0,0,w/4.324,(primero-y)/3.956])
  cornisa(m,w,top,detalle)
  puerta(m,-1.141,cota(-1.141)+.019,primero-.582,1.514,detalle,madera)
  numeroPlaza(m,-.019,primero-1.304,'72')
  const h=primero-.724-cota(-3.55)
  ventana(m,-3.55,primero-h/2-.66,.058,1.451,h,arena,0x514846,detalle)
  paño(m,-3.55,primero-h/2-.66,.177,1.466,h,metal,M.rail,[0,0,1.411,h])
  for(const x of [-3.211,-.074,3.126])for(let j=0;j<2;j++){
    const v=primero+j*3.301
    paño(m,x,v+1.438,.04,1.669,2.911,cal,M.ashlar)
    ventana(m,x,v+1.431,.065,1.367,2.657,madera,0x51453e,detalle,2,true)
    paño(m,x,v+1.716,.147,1.259,2.118,0xf0e5d3,M.shutter,[0,0,1.263,2.176])
    vuelo(m,x,v+.09,2.241,j?.364:.567,piedra,detalle)
    if(detalle){
      m.box(x,v+2.878,.161,1.915,.107,.232,cal,M.ashlar)
      m.box(x,v+2.994,.162,.209,.204,.276,piedra,M.ashlar)
    }
  }
}

function setentaCuatro({m,w,y,cota,top,detalle}){
  const planta=top-4.392
  paño(m,0,(y+top)/2,0,w,top-y,0xecdacc)
  cornisa(m,w,top,detalle)
  for(const x of [-2.841,.018,2.812]){
    const v=planta+.183,h=2.776
    paño(m,x,v+h/2,.043,1.729,h+.268,piedra,M.ashlar)
    ventana(m,x,v+h/2,.074,1.473,h,madera,0x635653,detalle,2,true)
    rejaCurva(m,x,v,1.958,h+.034,detalle,.467)
    m.box(x,v-.068,.263,2.101,.193,.641,piedra,M.marble)
    if(detalle)m.box(x,v+h,.126,2.063,.166,.326,cal,M.marble)
  }
  const b=cota(-1.571)
  puerta(m,-1.571,b+.026,planta-.669,1.395,detalle,0x583128)
  numeroPlaza(m,-.397,planta-1.338,'74')
  for(const x of [-3.427,.724,2.939]){
    const h=planta-.721-cota(x)
    ventana(m,x,planta-.656-h/2,.057,1.298,h,madera,0x49453f,detalle,2,true)
    rejaCurva(m,x,planta-.681-h,1.343,h+.134,detalle,.176)
    if(detalle)for(const d of [.753,.788])paño(m,x,cota(x)+d*h,.31,1.23,.035,metal,M.metal)
  }
  if(detalle)farolPared(m,w/2-.354,planta-.487,.031)
}

export function portalesReal(city,finca){
  const t=portalSolis(city,finca,{parcela:[-183.445,301.725,17],caras:[15],modelo:setentaDos,
    altura:11.758,plantas:3,puerta:[15,10.03,-1.141,1.514,'72'],calle:'Calle Real'})
  if(t)alta(city,finca(-183.445,301.725),15,5.662,9.694,'fashion','Le Petit Bébé','72',petit,'Calle Real')
  const reja=portalSolis(city,finca,{parcela:[-183.595,309.36,8],caras:[6],modelo:setentaCuatro,
    altura:8.794,plantas:2,puerta:[6,8.67,-1.571,1.395,'74'],calle:'Calle Real'})
  if(reja)reja.arrival={access:offset(reja.wall,-.741,.564,Math.atan2(reja.dz,reja.dx)),face:reja.face,
    carAccess:[-175.66,314.211],pitch:-.149}
}
