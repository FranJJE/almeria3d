import { M } from './mesh.js'
import { clamp, pose } from './math.js'
import { sheet } from './precinct.js'
import { letters } from './lettering.js'
import { santaClara } from './santa-clara.js'
import { administracion } from './administracion-vieja.js'
import { patioPayan,esquinaMariana,adarve,recolocar } from './callejas-plaza-vieja.js'

const cal=0xffeed9,piedra=0xe7d2b8,arena=0xceb08f,vidrio=0x425159,hierro=0x382d2a

// Balcones sobre los arcos exteriores y en los testeros de los pasajes.
function balconExterior(m,x,y,w=1.241){
  sheet(m,x,y,0,w+.273,2.484,arena)
  sheet(m,x,y+.058,.012,w,2.291,vidrio,M.glass)
  sheet(m,x,y+.06,.032,.066,2.27,cal)
  sheet(m,x,y+1.239,.034,w,.062,cal)
  m.box(x,y+.043,.176,w+.362,.131,.461,piedra,M.marble)
  m.quad([x-w/2-.16,y,.394],[x+w/2+.16,y,.394],[x+w/2+.16,y+.837,.394],[x-w/2-.16,y+.837,.394],
    hierro,M.rail,[0,0,w+.361,1])
  sheet(m,x,y+.837,.394,w+.35,.039,hierro)
  m.box(x,y+2.486,.074,w+.466,.131,.239,piedra,M.marble)
}

// Fondo del soportal. La planta baja se interrumpe en los pasos que
// comunican la plaza con las calles de fuera. El piso superior continúa.
function tramo({city,y},e,m,d,l,r,fondo,h=12.187,tipo='cal'){
  const frente=-1.85,u=(l+r)/2,v=(frente-fondo)/2,w=r-l
  const p=e.p(u,v)
  city.solid(...p,w,fondo+frente,e.a,h+1.6)
  m.box(u,h/2-2,v,w,h+4,fondo+frente,cal,M.plaster)
  // En sombra incluso cuando el móvil no proyecta sombras lejanas.
  const central=tipo==='central',alto=central?4.989:2.397
  sheet(m,u,-.176,-1.845,w,alto+.176,central?0x9d816d:0xbba691,M.marble)
  if(!central)sheet(m,u,2.397,-1.844,w,1.934,0xba9f87,M.plaster)
  for(const altura of central?[.231,.737,2.37,3.588]:[.168,1.687,2.394]){
    sheet(d,u,altura,-1.839,w,.016,0x92755e)
  }
  if(tipo==='ciego'||central)return
  // La fachada exterior recibe la luz de la calle, que puede estar a
  // otra altura que la plaza (Pósito, Juez y el pie de la escalinata).
  const n=Math.max(Math.round(w/3.386),1)
  m.at(pose(u,0,-fondo-.016,Math.PI),()=>{
    for(let i=0;i<n;i++){
      const x=w*((i+.5)/n-.5)
      const suelo=city.land.base(...e.p(u-x,-fondo))-y
      if(tipo==='pos'){
        for(const v of [3.85,7.138,10.545]){
          sheet(m,x,v-.747,0,w/n-.238,.923,vidrio,M.glass)
          sheet(m,x,v-.465,.019,w/n-.22,.057,piedra)
        }
        continue
      }
      const puerta=i===Math.floor(n/2)
      const alto=puerta?2.894:2.156
      const a=puerta?suelo:suelo+.85
      const ancho=puerta?Math.min(1.655,w*.697):Math.min(1.245,w*.694)
      sheet(m,x,a-.072,0,ancho+.215,alto+.199,piedra)
      sheet(m,x,a,.018,ancho,alto,puerta?0x5d4235:vidrio,puerta?M.iroko:M.glass)
      if(!puerta)m.quad([x-ancho/2,a,.049],[x+ancho/2,a,.049],[x+ancho/2,a+alto,.049],[x-ancho/2,a+alto,.049],
        hierro,M.rail,[0,0,ancho,1])
      if(tipo==='mariana' && puerta){
        sheet(m,x,a+alto-.637,.047,ancho,.637,0x211e21)
        letters(m,'MARIANA14',[x,a+alto-.31,.071],[1,0],1.273,.269,cal,null,M.backlit)
      }
      for(const b of [4.027,7.976]){
        if(b+2.484>h)continue
        balconExterior(m,x,b)
      }
    }
  })
}

function paso({city,y},e,m,d,x,w,fondo,nombre,h=3.492){
  const l=x-w/2
  // Escotadura rectangular bajo el forjado y bóveda de la boca exterior.
  city.addCeiling(...e.p(x,-fondo/2),w,fondo,e.a,y+h-.432,true)
  m.box(x,h+.242,-fondo/2,w,.479,fondo,0x815b45,M.iroko)
  for(const s of [-1,1]){
    d.box(x+s*w/2,1.712,-fondo*.5-.916,.09,3.737,fondo-1.831,0xc3ac91,M.marble)
  }
  m.at(pose(x,0,-fondo-.034,Math.PI),()=>{
    const v=(i,z)=>[w*.5*Math.cos(i*Math.PI/12),h-1.226+1.183*Math.sin(i*Math.PI/12),z]
    for(let i=0;i<12;i++){
      const a=v(i,0),b=v(i+1,0)
      m.quad(a,[a[0],h+.1,0],[b[0],h+.1,0],b,piedra,M.marble)
      m.quad(b,a,v(i,-.552),v(i+1,-.552),arena,M.marble)
      m.tube(a,b,.086,.084,arena,M.marble,5,false)
    }
    m.box(0,h+.421,.037,w,.669,.122,cal,M.plaster)
    if(e.i!==1)for(const y of [h+.73,8.05])balconExterior(m,0,y,1.375)
    else m.box(0,5.833,.12,w,.164,.261,piedra,M.marble)
    m.box(0,h+.682,.114,w+.212,.129,.266,piedra,M.marble)
    for(const s of [-1,1]){
      m.box(s*(w+.088)/2,(h-1.401)/2,.072,.191,h-1.008,.223,piedra,M.marble)
      m.box(s*(w+.044)/2,h-1.248,.101,.267,.141,.32,arena,M.marble)
    }
  })
  for(let v=2.64;v<fondo-.33;v+=5.92){
    d.post(x,h-.433,-v,.376,.027,hierro,M.metal,5)
    d.post(x,h-.555,-v,.243,.104,0xffe6bc,M.lamp,6,.149)
    d.post(x,h-.34,-v,.104,.192,hierro,M.metal,6,.063)
    city.fixture(e.p(x,-v),y+h-.477,.449)
  }
  if(nombre){
    d.box(l-.55,2.095,-1.782,.952,.517,.049,cal,M.marble)
    letters(d,nombre,[l-.55,2.094,-1.742],[1,0],.85,.203,0x2b4052)
  }
}

function posito(sitio,e,m,d){
  const {city}=sitio
  tramo(sitio,e,m,d,-1.974,39.075,15.46,12.181,'pos')
  tramo(sitio,e,m,d,39.075,43.58,4.428,12.181,'ciego')
  tramo(sitio,e,m,d,47.509,50.557,4.428,12.181,'ciego')
  paso(sitio,e,m,d,45.544,3.928,4.429,'PÓSITO')
  m.box(45.544,8.059,-3.123,3.928,8.264,2.612,cal,M.plaster)
  // El paso se quiebra al salir del arco de la Casa del Policía.
  for(const [x,w] of [[43.58,4.5],[47.509,-3.04]]){
    const p=[[x,-4.41],[x-3.525,-16.46],[x-w-3.525,-16.46],[x-w,-4.41]]
    city.solidShape(p.map(q=>e.p(...q)),13.27)
    m.polygon(p,12.115,arena,M.plaster,4)
    for(let i=0;i<4;i++){
      const [a,v]=p[i],[b,z]=p[(i+1)%4]
      m.quad([a,-.33,v],[b,-.33,z],[b,12.115,z],[a,12.115,v],piedra,M.marble)
    }
  }
  m.box(41.093,13.119,-9.613,4.043,2.095,5.675,piedra,M.marble)
  recolocar(city,'tree',-300.24,-79.33,e.p(36.824,-18.802))
}

function peldaños({city,y},e,m){
  // La salida estrecha a Mariana desciende hacia la calle. El eje de
  // los escalones sigue la medianera y deja libres ambos rellanos.
  const x=1.664,a=5.236,b=12.805,medio=(a+b)/2
  const sup=y+.034,inf=city.land.base(...e.p(x,-b))+.004
  const n=Math.max(2,Math.ceil((sup-inf)/.136))
  const huella=Math.min(.459,(b-a-.132)/n),h=(sup-inf)/n
  const primero=medio-n*huella/2
  const ancho=3.597
  const perfil=v=>sup-(sup-inf)*clamp((medio-v-primero)/(n*huella),0,1)
  city.land.cajaEscalera(...e.p(x,-medio),ancho,b-a,e.a,v=>perfil(v)-.19)
  function rellano(desde,hasta,nivel){
    const z=-(desde+hasta)*.5
    city.addStep(...e.p(x,z),ancho,hasta-desde+.002,e.a,nivel)
    m.box(x,nivel-y-.261,z,ancho,.522,hasta-desde,0xcab59c,M.marble)
  }
  rellano(2.193,primero,sup)
  for(let i=0;i<n;i++){
    const u=primero+i*huella,nivel=sup-(i+1)*h
    rellano(u,u+huella,nivel)
    m.box(x,nivel-y-.014,-u-.029,ancho,.038,.045,0x8c755e,M.marble)
  }
  rellano(primero+n*huella,b,inf)
}

function mariana(sitio,e,m,d){
  const {city}=sitio
  // Entrada por las escaleras junto a las Claras. El portal del hotel
  // mira a la plaza y los balcones traseros vuelan sobre la calle Mariana.
  tramo(sitio,e,m,d,3.367,19.013,13.611)
  tramo(sitio,e,m,d,19.013,55.825,15.632,12.189,'mariana')
  tramo(sitio,e,m,d,59.731,61.53,4.371,12.194,'ciego')
  paso(sitio,e,m,d,1.773,3.175,5.206,'MARIANA')
  m.box(1.773,8.081,-3.452,3.175,8.233,3.537,cal,M.plaster)
  peldaños(sitio,e,m)
  esquinaMariana(sitio,e,m,d,balconExterior)
  paso(sitio,e,m,d,57.778,3.906,4.37,'PADRE PAYÁN')
  m.box(57.778,8.107,-3.081,3.906,8.166,2.579,cal,M.plaster)
  // La tercera planta del hotel se retira de la baranda para abrir la
  // terraza. Un paño acristalado más bajo asoma por detrás de los ficus.
  m.box(25.413,13.426,-6.515,31.056,2.687,8.773,0x384043,M.metal)
  sheet(m,25.413,12.273,-2.083,30.677,2.205,0x435865,M.glass)
  for(let i=-9;i<=9;i++)d.box(25.413+i*1.665,13.445,-2.047,.082,2.297,.113,hierro,M.metal)
  for(const u of [14.111,16.321,18.51]){
    d.post(u,12.195,-.315,3.114,.035,hierro,M.metal,5)
    if(u<18)m.quad([u,15.308,-.315],[u+2.219,15.308,-.315],[u+2.219,15.159,-2.161],
      [u,15.159,-2.161],0x384144,M.cloth)
  }
  administracion(sitio,e,m,d)
  patioPayan(sitio,e,m,d,balconExterior)
}

export function traseras(sitio,e,m,d){
  const {real}=sitio
  const frente=(l,r,h=3.57,t=12.197)=>{
    m.box((l+r)/2,(h+t)/2,-.184,r-l,t-h,3.334,cal,M.plaster)
  }
  if(e.i===0){
    frente(-.31,e.l+.28)
    if(real)posito(sitio,e,m,d)
    else tramo(sitio,e,m,d,-1.938,e.l+1.956,9.538)
  }
  if(e.i===1){
    frente(real?6.78:-.21,e.l+.343,4.293,5.824)
    if(real){
      tramo(sitio,e,m,d,6.78,e.l,4.368,5.842,'ciego')
      santaClara(sitio,e,m,d)
    }else{
      tramo(sitio,e,m,d,-1.914,25.47,6.088,5.843,'ciego')
      tramo(sitio,e,m,d,30.83,e.l+1.84,6.088,5.843,'ciego')
      paso(sitio,e,m,d,28.15,5.36,6.087,'JOVELLANOS')
      m.box(28.15,4.941,-3.839,5.36,1.792,4.489,cal,M.plaster)
    }
  }
  if(e.i===2){
    frente(-.13,e.l+.242)
    if(real)mariana(sitio,e,m,d)
    else{
      tramo(sitio,e,m,d,-1.817,42.393,6.49)
      tramo(sitio,e,m,d,47.54,e.l+1.57,3.855)
      paso(sitio,e,m,d,44.9665,5.147,3.856,'ALMANZOR')
      m.box(44.9665,8.014,-2.779,5.147,8.227,2.151,cal,M.plaster)
    }
  }
  if(e.i===3){
    const c=e.centro
    frente(-.243,c-11.31)
    frente(c-11.31,c+11.31,5.016,12.38)
    frente(c+11.31,e.l+.12)
    const fondo=real?15.171:9.381
    tramo(sitio,e,m,d,real?-.214:-1.89,c-11.317,fondo)
    if(real){
      const a=38.648,b=43.143
      tramo(sitio,e,m,d,c-11.317,a,fondo,12.21,'central')
      tramo(sitio,e,m,d,b,e.l+2.29,18.49,12.158,'ciego')
      adarve(sitio,e,m,d,a,b)
    }else{
      const pasoJuez=c+8.557
      tramo(sitio,e,m,d,c-11.317,pasoJuez-1.737,fondo,12.21,'central')
      tramo(sitio,e,m,d,pasoJuez+1.737,e.l+2.29,fondo)
      paso(sitio,e,m,d,pasoJuez,3.474,fondo,'',4.022)
      m.box(pasoJuez,8.354,-(fondo+1.8)/2,3.474,7.651,fondo-1.8,piedra,M.marble)
    }
  }
}
