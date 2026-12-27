import { letters } from './lettering.js'
import { pose } from './math.js'
import { M } from './mesh.js'

// El atril se ve desde el patio y desde detrás, al pasar bajo los arcos.
// El dibujo de las cuatro galerías y su texto son propios del juego.
export const atril=[-6.472,7.925]
const tinta=0x342e2a,ocre=0x99512f,gris=0x57524b

export function panelPatio(m,detalle){
  const [x,z]=atril
  m.at(pose(x,0,z,Math.PI),()=>{
    for(const s of [-1,1]){
      m.box(s*.594,.492,.045,.013,.984,.303,0xa9bbc0,M.autoGlass)
      m.box(s*.594,.028,.045,.021,.047,.325,0xa8a7a5,M.metal)
      m.box(s*.594,.479,.178,.012,.917,.01,0xe2e6e2,M.metal)
    }
    m.at(pose(0,1.083,0,0,-.726),()=>{
      m.box(0,0,0,1.217,.617,.031,0xe9e5db,M.porcelain)
      if(!detalle)return
      const texto=(t,u,v,w,h,c=tinta)=>letters(m,t,[u,v,.018],[1,0],w,h,c)
      texto('HOSPITAL PROVINCIAL',-.195,.206,.737,.063)
      texto('SANTA MARÍA MAGDALENA',-.195,.133,.744,.052)
      m.box(-.195,.078,.018,.699,.006,.003,ocre)
      texto('1556   TRES NAVES EN U',-.195,.016,.716,.047)
      texto('SIGLO XVIII   PATIO CERRADO',-.195,-.063,.721,.045)
      texto('MUREC',-.405,-.204,.296,.071,ocre)
      texto('ALMERÍA',.005,-.208,.254,.044,gris)
      for(let lado=0;lado<4;lado++){
        m.at(pose(.377,.035,.018,0,0,lado*Math.PI/2),()=>{
          m.box(0,.154,0,.313,.039,.003,lado===2?ocre:gris)
          for(let k=-2;k<=2;k++)m.box(k*.055,.117,0,.011,.014,.003,gris)
        })
      }
      texto('PATIO',.377,.042,.183,.043)
      texto('CALLE HOSPITAL',.377,-.204,.382,.036,ocre)
    })
  })
}

// En la entrada queda libre la boca del zaguán. La luz va en ménsula.
export function aplique(m,x,h){
  m.box(x,h-.272,.211,.106,.768,.224,0x44413b,M.metal)
  m.box(x,h,.53,.082,.096,.771,0x333430,M.metal)
  m.post(x,h-.253,.814,.224,.144,0x35312d,M.metal,8,.073)
  m.post(x,h-.284,.814,.042,.132,0xffdc9a,M.lamp,8)
}

export function coronacion(m,y){
  // La corona de forja remata el escudo sobre el balcón.
  for(const s of [-1,1])for(const w of [.155,.326]){
    const p=i=>{
      const a=i/8*Math.PI*.71
      return [s*(w*.605+w*.402*Math.cos(a)),y+.124+.105*Math.sin(a)-.117*Math.cos(a),.682]
    }
    for(let i=0;i<8;i++)m.tube(p(i),p(i+1),.012,.013,0x383128,M.metal,4,false)
  }
  m.box(0,y+.183,.681,.019,.313,.028,0x41332b,M.metal)
  m.box(0,y+.304,.683,.095,.019,.022,0x41332b,M.metal)
}
