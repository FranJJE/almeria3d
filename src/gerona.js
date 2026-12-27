import { replantear } from './fincas.js'
import { contorno, paño, arco, parcela } from './levante-arquitectura.js'
import { offset } from './math.js'
import { M } from './mesh.js'
import { ventana } from './ventanas.js'
import { casasGerona } from './gerona-pares.js'

const piedra=0xb9a893,caliza=0xe0d0b9,hierro=0x332c28,vidrio=0x454948
const eje=[50.455,520.62],giro=-2.737720016

// El origen es el mismo que usa el porche de la Casa Montoya. La huella
// simplificada en las dos aceras llegaba al asfalto. Recuperar la alineación
// de Catastro y conservar las medianeras y la fachada del patio de Arapiles.
export function frenteGerona(city,sub){
  const p=(u,v)=>offset(eje,u,v,giro),c=contorno(sub)
  if(c.length!==21)return
  c[0]=p(45.83,6.704)
  c[19]=p(17.33,14.299)
  c[20]=p(45.496,15.151)
  replantear(city,sub,c)
  sub.alaGerona=true
  const seis=parcela(city,44,481.71,''),ocho=parcela(city,34.32,477,'')
  const arapiles=parcela(city,26.83,471.05,'')
  if(!seis || !ocho || !arapiles)return
  const a=contorno(seis),b=contorno(ocho),d=contorno(arapiles)
  if(a.length!==10 || b.length!==8 || d.length!==7)return
  // El vuelo de las terrazas y el de la galería del 8 se añaden sobre
  // la planta baja. El último edificio gira en tres paños hasta Arapiles.
  a[5]=b[6]=p(26.98,23.635)
  a[6]=p(17.213,23.179)
  a[7]=p(17.089,24.36)
  b[5]=p(38.35,24.078)
  replantear(city,seis,a)
  replantear(city,ocho,b)
  replantear(city,arapiles,[...d.slice(0,5),p(49.67,27.511),p(48.98,26.058),
    p(46.968,24.718),p(45.376,24.381),b[5]])
  // El mirador sustituye a la oficina genérica. La entrada de aquella
  // ficha aún apunta a una arista del chaflán anterior al replanteo.
  delete arapiles.comercio
  casasGerona(seis,ocho,arapiles)
}

function rejas(m,x,y,w,h,z,detalle){
  paño(m,x,y,z,w,h,vidrio,M.window)
  paño(m,x,y,z+.046,w,h,hierro,M.rail,[0,0,w*1.1,1])
  if(!detalle)return
  for(const s of [-1,1])paño(m,x,y+s*h*.173,z+.052,w,.063,hierro,M.metal)
  paño(m,x,y,z+.057,.083,h,hierro,M.metal)
}

function pilastras(m,w,low,alto){
  for(const s of [-1,1]){
    const x=(w/2-.394)*s
    paño(m,x,(low+alto)/2,.072,.804,alto-low,piedra,M.ashlar,[0,0,.49,9.918])
    m.box(x,6.976,.179,.889,.239,.446,piedra,M.marble)
  }
}

// En los testeros hacia Arapiles el único hueco se enmarca con dos
// columnas y un arco ciego. Los ventanucos de abajo son del semisótano.
function testero(m,detalle,base){
  for(const s of [-1,1]){
    rejas(m,s*1.534,base+1.363,.464,1.201,.092,detalle)
    paño(m,s*1.725,5.035,.112,.363,3.717,caliza,M.marble)
    const x=s*1.157
    m.post(x,7.261,.267,3.721,.201,piedra,M.marble,detalle?10:6,.168)
    for(const y of [7.221,11.027])m.box(x,y,.213,.527,.211,.55,piedra,M.marble)
  }
  rejas(m,0,base+1.363,1.624,1.201,.089,detalle)
  rejas(m,0,5.236,1.793,2.748,.087,detalle)
  ventana(m,0,8.886,.127,1.741,2.954,hierro,vidrio,detalle,2,true)
  arco(m,0,11.17,.357,1.206,.339,piedra,detalle?18:9)
  for(const s of [-1,1])m.box(s*1.761,11.218,.182,.797,.205,.41,piedra,M.marble)
  paño(m,0,13.579,.065,1.633,1.516,piedra)
  paño(m,0,13.579,.083,1.392,1.258,0xd7c3a9)
}

export function alaGerona(m,i,w,base,low,alto,wall,detalle){
  wall()
  paño(m,0,(low+6.941)/2,.026,w,6.941-low,0xcbbb9f,M.ashlar,[0,0,w/3.91,3.74])
  for(const [y,h,d] of [[3.581,.156,.421],[6.953,.213,.409],[alto-.55,.143,.502],[alto-.237,.236,.713]])
    m.box(0,y,d*.27,w+.125,h,d,piedra,M.marble)
  pilastras(m,w,low,alto)
  if(detalle){
    const n=Math.floor(w/.331)
    for(let k=0;k<n;k++)m.box(((k+.5)/n-.5)*w,alto-.697,.134,.157,.161,.269,caliza,M.marble)
  }
  if(i===20)return testero(m,detalle,base)
  const d=(w-2.418)/6
  for(let j=0;j<6;j++){
    const x=(j-2.5)*d
    if(j===1 || j===2){
      paño(m,x,base+1.203,.082,d-.196,2.721,piedra,M.marble)
      paño(m,x,base+1.184,.105,d-.581,2.586,0xb7b9b5,M.shutter,[0,0,2.614,3.292])
    }else rejas(m,x,base+1.311,1.76,2.435,.095,detalle)
    rejas(m,x,5.301,2.156,2.621,.082,detalle)
    paño(m,x,9.224,.063,2.411,3.714,piedra,M.marble)
    ventana(m,x,9.227,.091,1.979,3.244,hierro,vidrio,detalle,2,true)
    m.box(x,11.141,.163,2.621,.218,.348,piedra,M.marble)
    ventana(m,x,13.42,.106,1.859,1.591,caliza,vidrio,detalle,3,true)
    if(detalle){
      paño(m,x,3.198,.076,2.104,.479,caliza,M.ashlar)
      for(const s of [-1,1])paño(m,x+s*1.039,9.242,.186,.069,3.55,caliza,M.marble)
    }
  }
}
