import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { arco, cuarterones, maceta, paño, reja, volumen } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { connectStreet } from './paseos.js'
import { solado } from './plazas.js'
import { farolDePared, oculo } from './portadas.js'
import { ventana } from './ventanas.js'
import { vistaBarrio } from './vistas-barrio.js'

const cal=0xffefda,piedra=0xcfb798,trigo=0xe6c698,grana=0xd6ac91
const hierro=0x3c3530,madera=0x71391e,gris=0x8e7c6f

// Dos cuerpos de huecos de medio punto. La puerta de la antigua escuela
// mira a la plaza, el costado de los ventanales a la calle Cervantes.
function uned(m,b,city,detalle){
  const h=b.height
  return volumen(m,b,city,cal,({i,w,low,wall})=>{
    wall()
    if(i===4)paño(m,0,(low+1.23)/2,.041,w,1.23-low,piedra,M.ashlar,[0,0,w/3,1])
    if(i!==5 && i!==6)return
    const n=i===6?7:6
    paño(m,0,(low+1.484)/2,.049,w,1.484-low,gris,M.ashlar)
    for(const x of [-w/2+.299,w/2-.299,0]){
      if(x===0 && n===7)continue
      m.box(x,(low+h)/2,.047,.55,h-low,.127,piedra,M.ashlar)
    }
    for(const y of [5.611,h-.418,h-.231])m.box(0,y,.09,w+.094,.161,.269,piedra,M.marble)
    for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5)
      for(let k=0;k<2;k++){
        const puerta=i===6 && !k && j===3
        const y=k?6.518:puerta?.684:2.147
        const r=puerta?.974:.627,v=4.154+4.476*k
        for(const s of [-1,1])m.box(x+s*(r+.099),(y+v)/2,.069,.221,v-y,.114,piedra,M.ashlar)
        oculo(m,x,v,.052,r,piedra,hierro,detalle,true)
        arco(m,x,v,.117,r,.224,piedra,detalle?14:7)
        if(puerta){
          cuarterones(m,x,y,.092,2*r,v-y,madera,detalle)
          letters(m,'UNED',[x,v+1.307,.104],[1,0],.913,.239,hierro)
        }else{
          m.box(x,y,.067,r*2+.449,.134,.184,piedra,M.marble)
          ventana(m,x,(v+y)/2,.04,r*2,v-y,madera,0x645956,detalle)
          if(detalle)reja(m,x,(v+y)/2,.16,r*2,v-y,hierro)
        }
      }
    }
  })
}

function giner(m,b,city,detalle){
  return volumen(m,b,city,grana,({i,low,w,wall})=>{
    wall()
    if(i===1){
      paño(m,0,(low+1.036)/2,.039,w,1.036-low,piedra,M.ashlar,[0,0,w/3,1])
      m.box(0,4.355,.067,w,.136,.128,piedra,M.marble)
    }
    if(i!==0)return
    const h=b.height
    paño(m,0,(1.177+low)/2,.034,w,1.177-low,gris,M.ashlar,[0,0,w/3,1])
    paño(m,0,(4.434+h)/2,.034,w-.85,h-4.434,0xffddb4)
    for(const y of [4.354,h-.247])m.box(0,y,.147,w,.134,.469,piedra,M.marble)
    for(let j=0;j<6;j++){
      const x=w*((j+.5)/6-.5)
      if(!j){
        paño(m,x,1.863,.099,2.737,4.608,hierro)
        reja(m,x,2.218,.172,2.711,3.737,0x514539)
        if(detalle)for(let l=-6;l<=6;l++)for(const s of [-1,1]){
          const y=l*.467+2.227,a=Math.max(-1.338,.374-y),b=Math.min(1.338,4.057-y)
          m.tube([x+s*a,y+a,.199],[x+s*b,y+b,.199],.011,.011,hierro,M.metal,4,false)
        }
      }else{
        paño(m,x,3.47,.051,2.164,1.248,0x614d44,M.window)
        if(detalle)reja(m,x,3.467,.122,2.224,1.235,hierro)
      }
      for(let k=0;k<4;k++){
        const y=5.263+k*(h-5.371)/4
        const altura=1.932+.128*(j%3)
        paño(m,x,y+1.176,.062,2.431,2.345,0x63544a,M.window)
        paño(m,x,y+2.342-altura/2,.083,2.413,altura,0xdfd7ca,M.shutter)
        m.box(x,y,.124,2.53,.105,.253,piedra,M.marble)
        if(detalle)reja(m,x,y+.406,.193,2.478,.782,hierro)
      }
    }
    m.box(-6.447,2.189,.06,2.496,.694,.096,cal,M.metal)
    m.box(-7.441,2.189,.123,.458,.553,.049,0x35704f,M.metal)
    letters(m,'CEIP',[-6.247,2.32,.132],[1,0],.538,.149,hierro)
    letters(m,'GINER DE LOS RÍOS',[-6.247,2.082,.132],[1,0],1.807,.154,hierro)
    if(detalle)for(const x of [-4.02,5.5])farolDePared(m,x,3.859,hierro)
  })
}

function hoja(m){
  m.box(0,1.949,0,1.537,3.847,.119,madera,M.iroko)
  for(let j=-3;j<=3;j++)paño(m,j*.206,1.937,.067,.013,3.774,0x4c271a)
  for(const s of [-1,1]){
    for(let j=-3;j<=3;j++){
      for(const y of [.366,.881,1.566,2.119,2.787,3.512])
        m.box(j*.206,y,s*.061,.052,.054,.034,hierro,M.metal)
    }
    m.box(0,1.32,s*.063,1.46,.079,.047,hierro,M.metal)
  }
}

// Una hoja está abierta hacia el compás. Desde el empedrado de Cervantes
// queda expedito el paso hasta el fondo y de vuelta a la misma calle.
function porton(site){
  const {m,rect,soffit,at,patch}=site
  for(const s of [-1,1]){
    const x=s*2.236
    m.box(x,1.787,-.281,1.375,4.208,.537,grana,M.plaster)
    m.box(x,.409,-.277,1.375,.987,.638,piedra,M.ashlar)
    rect(x,-.244,1.375,.612,5.465)
    for(let j=0;j<9;j++)
      m.box(1.756*s,(j+.5)*.436,.032,.427,.424,.15,piedra,M.ashlar)
    m.box(s*1.677,3.843,.071,.646,.182,.251,trigo,M.marble)
  }
  m.box(0,4.739,-.281,5.854,1.738,.537,grana,M.plaster)
  soffit(0,-.282,3.159,.688,3.869)
  m.box(0,4.071,.048,4.074,.34,.175,piedra,M.ashlar)
  for(const [y,d] of [[4.281,.239],[4.441,.323],[5.551,.419]])
    m.box(0,y,.021,y>5?5.827:4.255,.147,d,trigo,M.marble)
  m.box(0,4.317,.123,.362,.584,.327,piedra,M.ashlar)
  m.at(pose(.778,0,-.217),()=>hoja(m))
  rect(.778,-.217,1.545,.162,3.914)
  m.at(pose(-1.438,0,-1.021,-Math.PI/2),()=>hoja(m))
  rect(-1.438,-1.021,.17,1.543,3.914)
  m.box(2.368,1.461,.038,.187,.412,.089,hierro,M.metal)
  m.box(2.368,1.538,.091,.114,.077,.022,0xd4cbb8,M.metal)
  m.box(2.368,2.537,.028,.636,.451,.058,cal,M.marble)
  for(let i=0;i<4;i++)paño(m,2.368,2.597-i*.061,.067,.488,.018,gris)
  // El patio desciende hacia el oeste. Las losas conservan el desnivel.
  const camino=[[-2.871,.55],[2.841,.55],[2.197,-16.678],[-3.479,-16.678]]
  solado(site,camino,0xd2c1a8,M.tile,.028,2.314)
  for(const x of [-1.786,1.343])patch(x,-8.178,.161,16.71,0x736b65,M.granito,.04)
  for(const [x,z] of [[1.976,-3.112],[-2.221,-6.192],[1.719,-9.348],[-3.156,-12.781]]){
    at(x,z,0,()=>maceta(m,0,.03,0,.319,0xc35362))
    rect(x,z,.619,.611,1.036)
  }
}

export function compasPuras(world,finca){
  const colegio=finca(-303.32,89.69),facultad=finca(-308.66,58.53)
  if(!colegio || !facultad)return
  colegio.modelo=giner
  Object.assign(facultad,{modelo:uned,height:10.887})
  const {city,p}=forecourt(world,[-296.294,74.419,-1.51276],porton,21,195)
  const acceso=p(-2.446,1.689)
  const e=city.net.nearest(...acceso,{drive:true,radius:12})
  if(!e)return
  const vista={key:'CompasPuras',description:'Compás de las Puras · Calle Cervantes',
    nombres:['Compás de las Puras','Portón de las Puras','Las Puras en Cervantes'],
    aliases:['Giner de los Ríos','UNED','Cervantes'],access:acceso,face:p(-.201,0),
    pitch:-.251,hour:11.256,continueOnFoot:true,carAccess:[e.x,e.z]}
  connectStreet(city,vista)
  vistaBarrio(city,'Casco histórico',vista)
}
