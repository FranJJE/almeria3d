import { nozzle } from './familias.js'
import { letters } from './lettering.js'
import { clamp, pose, TAU } from './math.js'
import { M, UP } from './mesh.js'
import { surface } from './suelo.js'
import { vistaBarrio } from './vistas-barrio.js'

const elvira=0xb9b4a9,gris=0x69625b,miel=0xe0b874,hueso=0xf5ebd3
const ceramica=0xe6e1d7,agua=0x669a94,oro=0xb98035

// Cada sillar de Sierra Elvira gira independientemente sobre el mismo eje.
// Las siete grandes letras ocupan una cara y el escudo queda en la base.
function cubos(m){
  for(const [j,giro] of [0,-.183,.097,.248,-.124,-.327,.055,-.156].entries()){
    const y=.224+.441*j
    m.at(pose(0,y,0,giro),()=>{
      m.box(0,0,0,.448,.443,.448,elvira,M.marble)
      if(j){
        m.box(0,.01,.222,.393,.392,.012,0x928e84,M.marble)
        letters(m,'ALMERÍA'[7-j],[0,0,.236],[1,0],.392,.516,hueso)
      }else{
        m.box(0,0,.232,.194,.245,.023,hueso,M.marble)
        m.box(0,0,.249,.041,.244,.016,0xa82928,M.metal)
        m.box(0,0,.249,.193,.039,.015,0xa82928,M.metal)
        letters(m,'ALMERÍA',[0,-.177,.234],[1,0],.376,.057,gris)
      }
      for(const s of [-1,1])m.at(pose(0,0,0,s*Math.PI/2),()=>{
        if(j===7){
          for(const [i,t] of ['FUENTE','DE LOS','102 PUEBLOS'].entries())
            letters(m,t,[0,.091-i*.089,.232],[1,0],.399,.079,gris)
        }else for(let k=0;k<8;k++){
          const w=.114+.16*Math.abs(Math.sin(k*7.9-2.147*j))
          m.box(0,.168-.046*k,.225,w,.014,.006,gris,M.marble)
        }
      })
    })
  }
}

function monolito({at,rect,m},u,v){
  at(u,v,Math.PI*.514,()=>cubos(m))
  rect(u,v,.555,.555,3.54)
}

// Motivos en relieve en los vasos circulares del lado de poniente.
function sol(m){
  m.post(0,0,0,.095,.743,miel,M.marble,24)
  for(let j=0;j<20;j++)m.at(pose(0,0,0,j*TAU/20),()=>{
    m.tri([-.122,.084,.701],[.05,.081,j%2?1.39:1.123],[.122,.084,.701],miel,M.marble,UP)
  })
  for(const s of [-1,1])m.ellipsoid(.258*s,.111,-.164,.137,.039,.053,oro,M.marble,7,3)
  m.ellipsoid(0,.121,.043,.063,.078,.162,oro,M.marble,7,3)
  for(let i=0;i<8;i++){
    const p=j=>[.07*j-.28,.129,.358-.007*(j-4)**2]
    m.tube(p(i),p(i+1),.027,.023,oro,M.marble,5,false)
  }
}

function indalo(m){
  const cara=i=>[1.322*Math.cos(i*Math.PI/22),.093,-1.067*Math.sin(i*Math.PI/22)-.153]
  const barra=(a,b)=>m.tube(a,b,.092,.092,miel,M.marble,7)
  for(let i=0;i<22;i++)barra(cara(i),cara(i+1))
  barra(cara(0),cara(22))
  m.post(0,.021,-.513,.133,.226,miel,M.marble,16)
  barra([0,.093,-.159],[0,.093,.535])
  for(const s of [-1,1])barra([0,.093,.523],[s*.866,.093,1.168])
}

function circular({at,m,prop},x,z,motivo){
  at(x,z,0,()=>{
    m.post(0,-.483,0,.953,2.117,ceramica,M.tile,31)
    m.post(0,.424,0,.211,2.175,miel,M.marble,31)
    m.post(0,.626,0,.014,1.706,agua,M.lake,31)
    m.at(pose(0,.643,0),()=>motivo(m))
  })
  prop(x,z,2.167,.661)
}

function provincia(m){
  // Silueta esquemática de la provincia en la lámina longitudinal.
  const poligono=[[-2.116,1.395],[-1.83,.359],[-2.151,-.128],[-1.871,-.64],[-1.695,-1.214],
    [-1.04,-.942],[-.429,-1.156],[-.312,-1.832],[.747,-2.116],[1.113,-1.576],[.972,-.906],
    [1.894,-.63],[2.109,-.081],[1.823,.481],[1.58,1.226],[1.027,1.461],[.509,2.221],
    [-.113,1.799],[-.439,1.419],[-.849,1.483],[-1.066,1.884],[-1.853,1.501]]
  m.polygon(poligono,.139,miel,M.marble,3)
  for(let i=0;i<poligono.length;i++){
    const [u,v]=poligono[i],[x,z]=poligono[(i+1)%poligono.length]
    m.quad([u,-.011,v],[u,.138,v],[x,.138,z],[x,-.011,z],oro,M.marble)
  }
}

function canal({m,h,rect,city,p,y}){
  // El último vaso se estrecha al dirigir el agua hacia la desembocadura.
  const nivel=h(0,19)+.394
  const borde=(x,z,w,d)=>{
    m.box(x,nivel-.357,z,w,.761,d,ceramica,M.tile)
    m.box(x,nivel+.102,z,w+.096,.176,d+.078,miel,M.marble)
  }
  m.floor(0,nivel,22.298,7.636,11.488,agua,M.lake,[0,0,2.4,4])
  for(const s of [-1,1])borde(3.798*s,22.298,.317,11.488)
  borde(0,28.024,7.761,.286)
  rect(0,22.298,7.93,11.493,.789)
  m.at(pose(0,nivel,22.873,.38),()=>provincia(m))
  const alto=nivel+.261
  m.floor(-1.041,alto,12.518,13.114,8.094,agua,M.lake,[0,0,4.2,2.5])
  for(const s of [-1,1]){
    const x=-1.041+s*6.546
    borde(x,12.516,.347,8.116)
    m.box(x,alto+.082,12.516,.445,.311,8.218,miel,M.marble)
    const w=2.743-1.041*s
    borde((w/2+3.839)*s,16.554,w,.39)
    m.box((w/2+3.839)*s,alto+.081,16.554,w,.318,.437,miel,M.marble)
    for(let i=0;i<8;i++){
      const u=s*3.077,v=17.565+i*1.378
      nozzle(m,u,nivel+.016,v,1.914+.933*Math.cos((i-3.5)*.49),172+i*2+s,y)
    }
    city.fixture(p(s*2.613,21.452),y+nivel+.108,.187)
  }
  rect(-1.041,12.518,13.443,8.108,1.054)
  for(let i=0;i<40;i++){
    const u=-3.73+i*.1865,v=u+.1865
    m.quad([u,nivel,16.881],[v,nivel,16.881],[v,alto,16.53],[u,alto,16.53],0xb3d6d1,M.jet)
  }
  for(let i=-13;i<=13;i++)m.ellipsoid(i*.26,nivel+.022,16.877,.224,.056,.17,0xbce5dc,M.jet,5,3)
  return alto
}

// Se rebaja solo el interior entre las dos hileras de palmeras. Quedan
// libres la acera de la Vía Parque y las dos salidas laterales de la plaza.
export function rebajePueblos(city,x,z,giro){
  city.land.platform(x,z,13.107,9.313,giro,2.146,1.786)
}

// Las dos bajadas quedan entre el muro de la fuente y el paseo de palmeras.
// Los extremos enlazan a ras y las juntas de las losas se cortan en la baranda.
export function bajadas({city,p,m,a,y,h}){
  const huecos=[]
  const n=14,inicio=4.287,fin=10.869,centro=(fin+inicio)/2,largo=fin-inicio,d=largo/n,r=1.897
  for(const s of [-1,1]){
    const x=s*11.04,alto=h(x,inicio)+.036,bajo=h(x,fin)+.036,peldaño=(alto-bajo)/n
    const nivel=t=>alto-(t-inicio)*peldaño/d
    const canto=(u,v)=>[x+u,v]
    huecos.push([canto(-r,inicio),canto(r,inicio),canto(r,fin),canto(-r,fin)])
    // El terreno se retira bajo las huellas y recupera la rasante de la
    // losa en ambos descansillos, sin levantar el pie antes de la bajada.
    city.land.cajaEscalera(...p(x,centro),2*r,largo,a,t=>{
      const cota=nivel(clamp(centro+t,inicio,fin))
      return y+cota-.032-.103*clamp((largo/2-Math.abs(t))/d,0,1)
    })
    city.addStep(...p(x,centro),2*r,largo+.002,a,y+alto,(u,t)=>-peldaño*Math.round((t+largo/2)/d))
    for(let i=0;i<=n;i++){
      const v=inicio+Math.max(0,i-.5)*d,z=inicio+Math.min(n,i+.5)*d,c=alto-i*peldaño
      m.box(x,c-.204,(v+z)/2,2*r,.408,z-v+.002,ceramica,M.marble)
      if(i<n)m.box(x,c-.023,z-.014,2*r,.046,.048,gris,M.metal)
    }
    for(const lado of [-1,1]){
      const u=x+lado*r
      for(const alto of [.146,.619,1.008]){
        const v=inicio-.181,z=fin+.169
        m.tube([u,nivel(v)+alto,v],[u,nivel(z)+alto,z],.034,.034,gris,M.metal,6)
      }
      for(let j=0;j<=5;j++){
        const v=inicio+j*largo/5
        m.post(u,nivel(v)-.144,v,1.152,.046,gris,M.metal,7)
      }
      city.solid(...p(u,centro),.118,largo+.291,a,1.099)
    }
  }
  return huecos
}

// Las coronas concéntricas se ven desde la pasarela y dejan despejados
// los laterales del estanque. El último grupo corresponde a los tres altos.
export function surtidoresPueblos({city,m,p,y},v,cota,escala=1){
  let orden=141
  for(const [n,r] of [[36,4.939],[28,3.911],[22,2.833],[14,1.767],[3,.689]]){
    for(let i=0;i<n;i++){
      const a=i*TAU/n+r,x=r*Math.sin(a)*escala,z=v+r*Math.cos(a)*escala
      const alto=n===3?4.324-i*.479:1.381+.134*(5-r)+.244*Math.cos(3*a)
      nozzle(m,x,cota+.021,z,alto*escala,orden++,y)
      if(n===36 && i%4===0)city.fixture(p(x,z),y+cota+.162,.117)
    }
  }
}

function visitas(site,placa,simbolos){
  const {city,p}=site
  const [x,z,u,v,pitch]=placa
  const [a,b,c,d,angulo]=simbolos
  monolito(site,u,v)
  vistaBarrio(city,'Las Almadrabillas',{key:'MonolitoPueblos',description:'Monolito de los 102 pueblos · Almería',
    aliases:['Monolito de los 103 pueblos','Monolito de Reina Regente'],
    access:p(x,z),face:p(u+.957,v),pitch,hour:15.38})
  vistaBarrio(city,'Las Almadrabillas',{key:'IndaloPueblos',description:'Indalo y Sol de Villalán · Final de la Rambla',
    aliases:['Canal de los 103 pueblos','Desembocadura de la Rambla de Belén'],
    access:p(a,b),face:p(c,d),pitch:angulo,hour:10.46})
}

export function desembocadura(site){
  circular(site,-11.259,15.292,sol)
  circular(site,-8.171,23.364,indalo)
  visitas(site,[7.074,-12.76,9.901,-5.612,-.061],[-5.147,25.489,-6.697,8.647,.078])
  return canal(site)
}

export function pueblosLocales(site){
  const {m,p,h,rect,city,patch,y}=site
  const w=5.978,a=18.918,b=28.996,z=(a+b)/2,cota=h(0,z)+.402
  patch(0,16.7,14.949,3.749,0xd4b193,M.iroko,.029,3.966)
  surface(site,[[-7.474,14.826],[7.474,14.826],[7.474,18.574],[-7.474,18.574]],.029)
  m.box(0,cota-.482,z,w*2+.392,.972,b-a+.35,ceramica,M.marble)
  m.floor(0,cota+.018,z,w*2,b-a,agua,M.lake)
  for(const s of [-1,1]){
    m.box(s*w,cota+.084,z,.266,.167,b-a,elvira,M.marble)
    m.box(0,cota+.084,z+s*(b-a)/2,w*2+.253,.167,.268,elvira,M.marble)
  }
  rect(0,z,w*2+.314,b-a+.346,.626)
  surtidoresPueblos(site,z,cota+.021,.876)
  const [x,v]=p(0,z)
  ;(city.fuentesBarrio??=[]).push({x,z:v,index:242})
  circular(site,-3.283,32.362,sol)
  circular(site,2.168,32.362,indalo)
  vistaBarrio(city,'Las Almadrabillas',{key:'Pueblos',description:'Fuente de los 103 pueblos · Reina Regente',
    access:p(-5.622,16.949),face:p(0,z),pitch:-.052,hour:14.277})
  visitas(site,[3.187,17.365,7.223,21.391,-.136],[-5.614,35.481,.483,30.763,.121])
}
