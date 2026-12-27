import { M } from './mesh.js'
import { pose, TAU } from './math.js'

// Las suspensiones se reparten por igual en las dos coronas. Radio, altura
// del eje y desnivel del asiento conservan el recorrido del mirador.
export const count=24,radius=14.42,hub=17.22,floor=2.052,spacing=TAU/count
const blanco=0xf3f3ec,aluminio=0xc3cbd1,junta=0x263346,led=0xd4edff
const plano=1.154

// Cada radio es una celosía que se abre hacia la corona. Los tirantes que
// cruzan el plano de giro terminan antes del barrido de las cabinas.
export function corona(m,detalle){
  for(let i=0;i<count;i++)m.at(pose(0,0,0,0,0,i*spacing),()=>{
    for(const s of [-1,1]){
      const z=plano*s
      const p=(a,r)=>[Math.sin(a)*r,-Math.cos(a)*r,z]
      m.tube(p(0,radius),p(spacing,radius),.106,.106,blanco,M.metal,4,false)
      if(detalle){
        for(const t of [-1,1]){
          m.tube([t*.087,-.67,z],[t*.193,-radius,z],.042,.037,blanco,M.metal,4,false)
        }
        for(let j=0;j<12;j++){
          const n=j%2?1:-1,r=1.16+j*1.1,x=n*(.092+.008*j),u=-x-n*.008
          m.quad([x-.027,-r,z],[u-.027,-r-1.1,z],[u+.027,-r-1.1,z],[x+.027,-r,z],0xa7bada,M.lamp)
        }
        for(const r of [6.94,10.64])m.tube(p(0,r),p(spacing,r),.019,.019,aluminio,M.metal,3,false)
        m.tube([0,-radius,z],[0,-radius,z+s*.133],.139,.139,aluminio,M.metal,6)
      }else m.tube(p(0,.64),p(0,radius),.056,.058,blanco,M.metal,3,false)
    }
    if(detalle){
      for(const r of [5.36,9.58])m.tube([0,-r,-plano],[0,-r-1.05,plano],.034,.034,blanco,M.metal,4,false)
    }
    m.tube([0,-radius,-plano],[0,-radius,plano],.063,.063,aluminio,M.metal,detalle?6:3,false)
  })
}

// Una sola tira por radio y sentido. La secuencia de blancos, azul y
// magenta avanza por módulos enteros y nunca se sale del armazón.
export function tiras(m){
  for(let i=0;i<count;i++){
    const a=spacing*i
    for(const s of [-1,1]){
      const z=s*(plano+.118)
      const punto=(g,r)=>[Math.sin(g)*r,-Math.cos(g)*r,z]
      const tono=i<6?0x76c4ff:i<10?0xe4efff:i<16?0xff7dd8:i<20?0xb297ff:led
      m.quad(punto(a,radius-.081),punto(a+spacing,radius-.081),
        punto(a+spacing,radius+.081),punto(a,radius+.081),tono,M.bulbs,[0,0,45,2])
      m.at(pose(0,0,s*(plano+.056),0,0,a),()=>{
        for(let k=0;k<4;k++){
          const y=-1.05-k*3.325,x=.096+k*.026
          m.quad([x-.062,y,0],[x-.035,y-3.31,0],[x+.089,y-3.31,0],[x+.062,y,0],
            (i+3*k)%8<3?blanco:tono,M.lamp)
        }
      })
    }
  }
}

// Sección transversal de la góndola. Los dos testeros son planos, con
// puerta de dos hojas, y las ventanas laterales abombadas de suelo a techo.
const perfil=[[.079,.774],[.451,.891],[1.046,.948],[1.61,.894],[1.894,.798]]
const reflejo=[0x243b51,0x293d54,0x39536b,0x4e687b]
const fondo=.811
export function cristales(m,interior=true){
  const mat=interior?M.autoGlass:M.glass
  for(const s of [-1,1]){
    const z=s*fondo
    for(let i=1;i<perfil.length;i++){
      const c=interior?0x465e72:reflejo[i-1]
      const [y,x]=perfil[i-1],[h,u]=perfil[i]
      m.quad([s*x,y,z],[s*u,h,z],[s*u,h,-z],[s*x,y,-z],c,mat)
      m.quad([-s*x,y,z],[s*x,y,z],[s*u,h,z],[-s*u,h,z],c,mat)
    }
  }
}

export function panoramica(m,interior){
  if(!interior)cristales(m,false)
  for(const s of [-1,1]){
    const z=s*(fondo+.016)
    for(const t of [-1,1]){
      for(let i=1;i<perfil.length;i++){
        const [y,x]=perfil[i-1],[h,u]=perfil[i]
        m.quad([t*(x-.036),y,z],[t*(x+.022),y,z],[t*(u+.022),h,z],[t*(u-.036),h,z],led,M.lamp)
        m.quad([t*(x+.022),y,z],[t*(u+.022),h,z],[t*(u+.022),h,z-s*.073],[t*(x+.022),y,z-s*.073],blanco,M.metal)
      }
    }
    // Doble junta central y faja de la puerta, por debajo de la vista.
    const v=z-s*.008
    m.quad([-.014,.065,z],[.014,.065,z],[.014,1.91,z],[-.014,1.91,z],junta,M.rubber)
    m.quad([-.914,.57,v],[.914,.57,v],[.937,.804,v],[-.937,.804,v],aluminio,M.metal)
    m.quad([s*.922,.57,-v],[s*.922,.57,v],[s*.945,.804,v],[s*.945,.804,-v],aluminio,M.metal)
    m.box(0,1.938,s*.846,1.594,.058,.021,led,M.lamp)
    m.box(0,.044,s*.846,1.538,.049,.021,led,M.lamp)
    m.quad([s*.79,-.025,-v],[s*.79,-.025,v],[s*.79,.055,v],[s*.79,.055,-v],led,M.lamp)
    if(!interior)continue
    for(const t of [-1,1]){
      m.box(t*.017,.986,z,.01,1.829,.026,aluminio,M.chrome)
      m.box(t*.078,.969,z+s*.034,.033,.243,.047,junta,M.metal)
      m.box(t*.568,1.893,z,.206,.042,.046,aluminio,M.metal)
    }
    m.tube([-.857,1.02,s*.732],[.857,1.02,s*.732],.021,.021,aluminio,M.chrome,5,false)
    m.box(s*.753,.605,0,.273,.463,1.462,junta,M.plaster)
    m.box(s*.724,.853,0,.347,.121,1.469,0x40516a,M.seat)
    m.box(s*.813,.976,0,.105,.165,1.372,0x526378,M.seat)
    m.box(s*.554,1.873,0,.094,.048,1.43,0xffefcd,M.lamp)
    m.box(0,2.008,s*.636,.258,.128,.145,aluminio,M.metal)
  }
  m.box(0,.014,0,1.57,.156,1.679,blanco,M.metal)
  m.box(0,1.938,0,1.631,.114,1.68,blanco,M.metal)
  if(interior){
    m.floor(0,.096,0,1.524,1.598,0x434956,M.rubber)
    m.box(0,.447,-.187,.857,.795,.364,aluminio,M.metal)
    m.box(0,.861,-.157,1.166,.104,.471,0x485c71,M.seat)
    m.box(0,1.048,-.431,1.144,.361,.088,0x506479,M.seat)
    m.box(0,1.884,0,.43,.021,.713,aluminio,M.metal)
    m.quad([-.172,1.868,-.302],[.172,1.868,-.302],[.172,1.868,.302],[-.172,1.868,.302],
      blanco,M.rejilla,[0,0,14,24])
  }
}

export function silueta(m){
  m.box(0,.961,0,1.756,1.733,1.623,0x374a5a,M.glass)
  for(const y of [.042,1.914])m.box(0,y,0,1.827,.168,1.727,blanco,M.lamp)
  for(const s of [-1,1])for(const t of [-1,1]){
    const x=s*.86,z=t*.836
    m.quad([x-.066,.091,z],[x+.066,.091,z],[x+.066,1.866,z],[x-.066,1.866,z],led,M.lamp)
  }
}
