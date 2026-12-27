import { M } from './mesh.js'
import { pose } from './math.js'
import { letters } from './lettering.js'
import { paving, ribbon, surface } from './suelo.js'
import { panel } from './viviendas.js'

const metal=0xc9d2d2,piedra=0xcab397,gris=0x5d686a,marco=0x23675e

// Rampa continua a la derecha del acceso. La pendiente se calcula
// desde el pavimento del vestíbulo hasta el del paseo de cada plano.
export function rampaBiblioteca(site,s,frente,alto){
  const {m,a,p,y,h,city,rect}=site
  const u=5.923,v=frente+4.066,largo=13.247,ancho=2.761
  const fin=h(s*u,s*(v+largo))+.019
  const nivel=t=>alto+(fin-alto)*t
  const punto=(x,t,dy=0)=>[x,nivel(t)+dy,t*largo]
  city.addStep(...p(s*u,s*(v+largo/2)),ancho,largo+.035,a,y,(x,z)=>nivel(.5+s*z/largo))
  m.at(pose(s*u,0,s*v,s<0?Math.PI:0),()=>{
    for(let i=0;i<6;i++){
      const l=-ancho/2,r=-l,t=i/6,q=t+1/6
      m.quad(punto(l,t),punto(l,q),punto(r,q),punto(r,t),0xe2d2b7,M.tile,[0,0,.817,.764])
    }
    for(const signo of [-1,1]){
      const x=signo*ancho/2
      m.quad(punto(x,0),punto(x,1),punto(x,1,-1.89),punto(x,0,-1.89),piedra,M.marble)
      for(const d of [.111,.697,.98])m.tube(punto(x,0,d),punto(x,1,d),.039,.039,metal,M.chrome,6)
      for(let j=0;j<=6;j++)m.tube(punto(x,j/6),punto(x,j/6,.991),.037,.037,metal,M.chrome,6)
      rect((u+x)*s,s*(v+largo/2),.079,largo,2.098)
    }
  })
}

export function portales(m){
  for(const s of [-1,1]){
    for(const v of [2.068,3.988,5.896,7.815])m.box(s*v,5.331,.157,.128,8.817,.284,0x44413b,M.metal)
    for(const h of [3.781,4.189,6.557,8.345])m.box(s*4.904,h,.121,9.521,.142,.156,0x434340,M.metal)
    m.box(s*2.087,2.509,.202,.134,2.797,.211,marco,M.metal)
    panel(m,s*3.082,1.352,.24,1.652,2.123,0x31605d,M.window)
    for(const x of [2.288,3.892])m.box(x*s,2.435,.315,.112,2.551,.123,marco,M.metal)
    m.box(s*3.073,2.132,.341,1.676,.063,.08,metal,M.metal)
    m.box(s*2.443,2.117,.395,.051,.451,.084,metal,M.metal)
    panel(m,s*3.093,2.419,.293,.476,.538,0xe9e9d8)
  }
  m.box(0,3.672,.264,8.021,.239,.237,marco,M.metal)
  m.box(0,4.968,.25,3.912,1.131,.127,0xe7e6d9,M.plaster)
  letters(m,'BIBLIOTECA',[0,5.173,.324],[1,0],3.506,.432,0x274975)
  letters(m,'UNIVERSIDAD DE ALMERÍA',[0,4.736,.324],[1,0],3.473,.251,gris)
}

export function plazaBiblioteca(site,s,puerta){
  const {m,prop,rect,tree,city}=site
  const v=puerta+4.148,final=v+(city.survey?19.313:18.124)
  const suelo=[[-21.74,v],[21.74,v],[21.74,v+7.884],[15.637,final],[-15.637,final],[-21.74,v+7.884]]
  const planta=suelo.map(([x,z])=>[s*x,s*z])
  paving(site,planta,0xe1ccad,M.tile,.023,4.927)
  surface(site,planta,.023)
  for(const x of [-4.848,7.568])ribbon(site,[[s*x,s*v],[s*x,s*final]],.184,0xb1987a,M.marble,.038)
  for(const lado of [-1,1]){
    const u=9.402*lado,z=v+4.781
    for(let j=0;j<3;j++)tree(s*(u+j*2.193*lado),s*(z+j*.684),'palm',j===1?10.968:8.813)
    const a=site.at
    a(s*lado*3.957,s*(v+8.687),s<0?Math.PI:0,()=>{
      m.box(0,.363,0,.652,.711,.69,0xf0e5cf,M.marble)
      m.box(0,.722,0,.753,.032,.771,0xe3cdab)
      m.tube([0,.393,.335],[0,.393,.36],.122,.122,0x3e84a7,M.metal,10)
    })
    prop(s*lado*3.957,s*(v+8.687),.363,.766)
    if(s<0 && city.survey)continue
    a(s*11.768*lado,s*(v+2.271),0,()=>{
      m.box(0,.456,0,8.094,1.02,2.117,0x4c643c,M.grass)
      for(let i=0;i<10;i++)m.ellipsoid(-3.672+i*.826,.853,0,.594,.295,1.086,i%2?0x587041:0x5a7246,M.grass,7,4)
    })
    rect(s*11.768*lado,s*(v+2.271),8.132,2.185,1.073)
  }
  const x=-7.593*s,z=(v+7.022)*s
  site.at(x,z,s<0?Math.PI:0,()=>{
    m.box(0,1.634,0,1.563,3.365,.277,0xc0c5bf,M.metal)
    m.box(0,2.514,.146,1.417,.528,.038,0x153b60,M.metal)
    letters(m,'BIBLIOTECA',[0,2.524,.176],[1,0],1.382,.268,0xeee9da)
    panel(m,0,1.024,.158,1.253,.983,0xe3dec7)
    for(let j=0;j<5;j++)panel(m,0,1.305+j*.12,.177,.99,.032,gris)
  })
  rect(x,z,1.56,.281,3.356)
}

export function alasBiblioteca(m,u,semifondo,w){
  // Lamas verticales en grupos. La carpintería baja queda a la sombra
  // de los dos frentes de hormigón de cada sala.
  for(const s of [-1,1])m.at(pose(u,0,s*semifondo,s<0?Math.PI:0),()=>{
    panel(m,0,.046,.069,w,12.896,0xe9e0ca,M.plaster)
    const n=Math.max(2,Math.round(w/8.02)),tramo=w/n
    for(let i=0;i<n;i++){
      const x=(i-(n-1)/2)*tramo
      for(const y of [1.907,7.293]){
        panel(m,x,y,.113,tramo-1.42,3.901,0x3d535e,M.window)
        for(let j=0;j<=7;j++){
          const dx=x+(tramo-1.464)*(j/7-.5)
          m.box(dx,y+1.967,.318,.225,4.094,.613,0xeee1c4,M.plaster)
        }
      }
      for(const y of [1.817,7.19,11.217])m.box(x,y,.294,tramo-1.129,.196,.671,0xffefda)
    }
    m.box(0,6.43,.134,w,.132,.276,0xd3c2a3,M.marble)
  })
  for(const lado of [-1,1])for(let i=0;i<8;i++){
    const z=(i-3.5)*semifondo*.225
    m.at(pose(u+lado*(w/2-2.116),13.619,z,0,.171),()=>{
      m.box(0,0,0,3.407,.121,2.124,0x294357,M.glass)
      m.box(0,.014,0,.064,.133,2.107,metal,M.metal)
    })
  }
}
