import { huecoCubillas, portalCubillas } from './cubillas.js'
import { maceta, paño, volumen } from './levante-arquitectura.js'
import { fincasCentro } from './locales-centro.js'
import { M } from './mesh.js'
import { ventana } from './ventanas.js'

const ladrillo=0xb86245,teja=0x9d5038,arena=0xd6ac8b,cal=0xf5ebd7,acero=0x56595c,vidrio=0x475f69

function balcon(m,x,y,w,k,detalle,vuelo=1.069){
  ventana(m,x,y+1.178,.046,w-.516,2.117,cal,vidrio,detalle,4)
  m.box(x,y-.084,vuelo/2,w,.202,vuelo,arena,M.marble)
  m.box(x,y+.164,vuelo-.077,w,.381,.154,arena,M.brick)
  paño(m,x,y+.609,vuelo-.019,w,.761,cal,M.rail,[0,0,w/1.697,.806])
  m.box(x,y+1.005,vuelo-.02,w+.054,.073,.092,acero,M.metal)
  if(!detalle)return
  for(const s of [-1,1])m.box(x+s*(w/2-.078),y+.421,vuelo/2,.132,.962,vuelo,arena,M.brick)
  if(k%3===0){
    const c=k%2?0x567566:0x706b54
    for(let i=0;i<12;i++)
      paño(m,x+((i+.5)/12-.5)*w,y+2.142,vuelo-.059,w/12,.937,i%2?c:arena,M.cloth)
  }else if(k%3===1){
    for(const s of [-1,1])maceta(m,x+s*w*.267,y+.024,vuelo*.56,.212)
  }else{
    for(let i=-1;i<=1;i++)m.box(x+i*w*.298,y+1.727,vuelo-.147,.046,1.547,.052,cal,M.metal)
    paño(m,x,y+1.77,vuelo-.148,w-.164,1.56,vidrio,M.glass)
  }
}

// En Santiago las terrazas se apilan sobre cada portal. Los dos
// frentes de Vicente Aleixandre y Cubillas llevan persianas salientes.
function bloque(m,b,city,detalle){
  const {calle,numero,portal,lados}=b.santiago
  const patio=calle==='Padre Méndez',claro=numero===27 || numero===25
  const color=claro?arena:patio?teja:ladrillo
  const nivel=(b.height-.439)/4
  volumen(m,b,city,color,({i,w,base,wall,low})=>{
    if(!lados.includes(i)){wall();return}
    wall(-w/2,w/2,low,b.height,color,claro?M.buffBrick:M.brick)
    const entrada=i===portal,balcones=entrada || (w>16 && !claro && patio)
    const doble=calle!=='Santiago',ancho=Math.min(w*.302,6.419)
    const n=w>20?4:w>12?3:2
    m.box(0,base+.029,.061,w,.867,.156,0xab9b88,M.marble)
    if(entrada)portalCubillas(m,base,numero,w,detalle)
    if(detalle)m.box(0,b.height-.057,.05,w+.124,.173,.27,cal,M.marble)
    for(let j=0;j<4;j++){
      const y=j?nivel*j:base,k=i+numero+j*5
      if((j && doble) || claro)paño(m,0,y+.217,.023,w,.211,claro?ladrillo:arena,M.brick,[0,0,w/3,.07])
      if(balcones && j){
        if(!doble)balcon(m,0,y,ancho,k,detalle)
        else balcon(m,-w*.238,y,ancho,k,detalle,.837)
        if(j===3)m.box(doble?-w*.238:0,b.height-.542,.557,ancho+.119,1.034,1.169,arena,M.brick)
      }
      for(const s of [-1,1]){
        for(let l=0;l<n;l++){
          const x=s*(l+.5)*w/(n*2)
          if(entrada && !j && Math.abs(x)<2.978)continue
          if(balcones && j && Math.abs(x+(doble?w*.238:0))<ancho/2+.817)continue
          const semilla=k+3*l+s,vuelo=doble && !!j && (l+s+4)%2===0
          const luz=Math.min(1.43,w/(2*n)-.844)
          if(luz<.648)continue
          huecoCubillas(m,x,y+1.693,luz,semilla,detalle,!j)
          if(!vuelo)continue
          m.box(x,y+1.741,.254,luz+.329,1.812,.473,arena,M.plaster)
          paño(m,x,y+1.78,.498,luz+.114,1.603,cal,M.shutter,[0,0,luz,1.527])
        }
      }
    }
  },b.height,0xb87761)
  return true
}

export function portalesSantiago(city){
  const casa=fincasCentro(city)
  const filas=city.survey?[
    [1266.22,14.82,1,5,11,0,2,4],[1262.74,-10.19,9,11,5],[1259.42,-34.85,17,5,11,6,8,10],
    [1255.77,-64.8,25,1,0,7],[1252.83,-84.83,27,6,0,7],
    [1217.15,23.55,2,1,0,2],[1236.72,20.65,1,6,5,7],
    [1156.81,4.25,85,5,12,16,19,21,23],[1173.81,21.01,87,3,2,5,8],[1145.08,24.71,83,8,3,6,9]
  ]:[
    [1286.39,-6.97,1,1,0,3],[1282.56,-24.57,9,1,3],[1277.6,-41.95,17,1,3,2],
    [1248.28,22.38,2,2,0,1,3],[1265.72,23.91,1,0,1,2,3]
  ]
  for(const [x,z,numero,portal,...otros] of filas){
    const b=casa(x,z)
    if(!b || b.minHeight || b.facades || b.holes)continue
    const calle=numero>80?'Padre Méndez':numero===2?'Cubillas':numero===1 && x<(city.survey?1260:1270)?'Aleixandre':'Santiago'
    b.santiago={numero,portal,lados:[portal,...otros],calle}
    b.height=13.047
    b.rise=0
    b.modelo=bloque
  }
}
