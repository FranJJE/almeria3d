import { fitMesh } from './architecture.js'
import { aro, flor } from './estacion-forja.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { letters } from './lettering.js'
import { bounds, inside, pose, smooth } from './math.js'
import { M } from './mesh.js'
import { paving, ribbon } from './suelo.js'

const gris=0x434547,azul=0x25445c,blanco=0xfff7dc,oro=0xe5af33,baldosa=0xd7ccbf

function poste(m,doble){
  for(const [y,h,r,d] of [[-.114,.225,.237,.222],[.093,.372,.194,.115],[.464,.071,.156,.132],
    [.531,.277,.101,.091],[.779,.113,.121,.121],[.891,2.911,.071,.056],[3.802,.191,.108,.174]])
    m.post(0,y,0,h,r,gris,M.metal,10,d)
  m.post(0,3.988,0,.576,.187,0xffefd2,M.lamp,6,.257)
  m.post(0,4.564,0,.221,.313,gris,M.metal,6,.048)
  m.post(0,4.78,0,.133,.046,gris,M.metal,6,.008)
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3
    const p=(r,h)=>[Math.cos(a)*r,h,Math.sin(a)*r]
    m.tube(p(.183,3.978),p(.258,4.601),.018,.021,gris,M.metal,4,false)
  }
  if(!doble)return
  for(const s of [-1,1]){
    aro(m,s*.297,3.444,.024,.218,.042,gris)
    flor(m,s*.297,3.447,.036,.189,gris)
    m.tube([0,3.484,0],[s*.661,3.416,0],.04,.04,gris,M.metal,5)
    m.box(s*.683,3.549,0,.057,.394,.071,gris,M.metal)
    m.at(pose(s*.683,3.897,0,0,.516),()=>{
      m.box(0,0,0,.398,.487,.186,0x67696a,M.metal)
      m.box(0,.01,.093,.323,.407,.031,0xffdca9,M.lamp)
    })
  }
}

// Indicadores del juego para seguir a pie. El de dos caras se lee también
// al volver de las taquillas por la acera de las palmeras.
function indicador(m){
  m.post(0,-.076,0,2.901,.049,gris,M.metal,7)
  m.box(0,2.426,0,2.56,.674,.097,azul,M.metal)
  for(const s of [-1,1])m.at(pose(0,0,0,s===1?0:Math.PI),()=>{
    letters(m,s===1?'INTERMODAL':'ESTACIÓN',[.159,2.431,.062],[1,0],2.038,.329,blanco)
    m.tri([-1.208,2.369,.062],[-.866,2.369,.062],[-1.037,2.588,.062],blanco,M.plaster)
    m.box(-1.037,2.319,.067,.097,.135,.021,blanco,M.metal)
  })
}

function plaza({m,real,h,on,city,p,y,a,s}){
  // Conservar el vado del taxi. La piedra enlaza con la acera existente
  // y vuelve a bajar a la cota del andén al doblar las esquinas.
  const solado=(contorno,c=baldosa,paso=1.293)=>{
    const {cx,cz,x0,x1,z0,z1}=bounds(contorno)
    paving({m,on},contorno,c,M.paving,0,3.121,[],paso)
    city.addStep(...p(cx,cz),(x1-x0)*s,(z1-z0)*s,a,y,(x,z)=>{
      const u=cx+x/s,v=cz+z/s
      return inside(u,v,contorno)?h(u,v)*s:null
    })
  }
  const camino=(q,w=.146,c=0xa7998a,material=M.marble,d=.018)=>ribbon({m,on},q,w,c,material,d)
  const borde=real?[[-29.984,-11.644],[-24.421,-11.702],[-18.117,-10.53],
    [-10.06,-10.476],[.684,-10.427],[1.624,-8.512],[19.621,-8.751],[21.078,-10.815],
    [28.746,-12.297],[30.942,-15.273],[41.523,-15.238],[41.397,-11.77],[30.236,-8.829]]:
    [[-29.984,-25.209],[23.103,-25.998],[25.177,-26.604],[43.676,-28.156],
      [69.798,-32.977],[74.762,-34.246],[74.917,-27.428],[56.478,-13.471],[30.236,-8.829]]
  const perfil=[...borde,[30.236,10.22],[27.06,10.22],[26.923,-6.787],[20.065,-6.787],
    [20.065,-2.61],[-20.065,-2.61],[-20.065,-6.787],[-26.923,-6.787],
    [-27.06,10.22],[-29.984,10.22]]
  solado(perfil)
  camino(borde,.194,real?oro:0xc2aa8b,M.plaster,.026)
  for(const s of [-1,1]){
    camino([[s*27.715,9.428],[s*27.715,-7.561],[s*18.953,-7.561],[s*18.421,-5.375],[s*8.13,-5.375]])
    camino([[s*8.13,-5.375],[s*8.13,-2.897]])
    for(const [k,v] of [[5.318,-7.639],[16.937,-7.584]]){
      const u=s*k
      m.at(pose(...on(u,v)),()=>poste(m,k<6))
      city.prop('wall',...p(u,v),a,.199,4.835)
      city.fixture(p(u,v),y+h(u,v)+4.164,k<6?1.194:.787)
    }
  }
  const loseta=q=>camino(q,.411,0xd3b377,M.tactile,.037)
  if(real){
    loseta([[-6.531,-10.407],[-6.531,-6.249],[0,-6.249],[0,-3.228]])
    // La vía ciclista mantiene la pintura roja y sus dos líneas. Apoyar
    // el paso sobre cada margen sin invadir el firme ni el aparcabicis.
    solado([[44.607,-15.249],[46.87,-15.249],[46.986,-40.684],[49.22,-47.193],
      [50.982,-47.12],[50.012,-39.836],[49.981,-11.84],[44.523,-11.84]],0xc8bcac)
    camino([[44.602,-13.451],[48.634,-13.451],[48.634,-40.318]],.121,0xaca393)
  }else{
    loseta([[.199,-25.214],[.035,-6.238],[0,-3.228]])
    solado([[-1.954,-34.899],[43.479,-37.016],[69.25,-44.005],[71.426,-56.986],
      [67.161,-58.162],[65.293,-46.771],[42.497,-40.553],[-1.954,-38.034]],0xc8bcac,2.13)
  }
  for(const z of [-3.653,-4.422,-5.169])camino([[-1.632,z],[1.632,z]],.107,0xa88e6b)
  const x=27.724,v=-8.882
  m.at(pose(...on(x,v),1.267),()=>indicador(m))
  city.prop('wall',...p(x,v),a,.089,2.838)
  for(const lado of [-1,1])city.fixture(p(lado*3.06,-3.931),y+4.352,.654)
}

export function plazaEstacion(world){
  const {city}=world,{x,y,z,point:p,yaw:a,scale:s}=city.station,real=city.survey
  const m=new LandmarkMesh()
  const h=(u,v)=>{
    const base=(city.land.base(...p(u,v))-y)/s
    if(!real)return base-.018
    const acera=smooth(4.052,7.154,-v)*smooth(29.931,20.33,Math.abs(u))
    return base+.016+acera*.115
  }
  const on=(u,v,d=0)=>[u,h(u,v)+d,v]
  m.at(pose(x,y,z,a),()=>plaza({m,real,h,on,city,p,y,a,s}))
  fitMesh(m,x,y,z,s)
  world.attachLandmark(...p(real?9:22,-13),m,real?52:69,238,.061)
}
