import { fitMesh } from './architecture.js'
import { places } from './almeria.js'
import { platform } from './anden.js'
import { dial, hierro, oscuro, radius } from './estacion-forja.js'
import { ala, back, end, front, half, tower } from './estacion-pabellones.js'
import { bay, beam, cristales, glassHall, libre, marquesina, rise, vuelo } from './estacion-vidriera.js'
import { vestibule } from './vestibulo.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'
import { entrance, fitPlot } from './plots.js'

// Los dos testeros dejan ver el volumen del vestíbulo. Las cerchas y los
// tirantes discurren de uno al otro por detrás del arco de fundición.
function cubierta(m){
  for(const s of [-1,1]){
    const p=(u,v)=>[s*u,beam+rise*(1-u/bay),v]
    m.quad(p(bay,-front),p(bay,back),p(0,back),p(0,-front),0x897865,M.metal,
      [0,0,4,4],[s*.523,.852,0])
    for(let i=0;i<8;i++){
      const u=i*bay/8
      m.box(s*u,beam+rise*(1-u/bay)-.077,(back-front)/2,.115,.199,back+front,oscuro,M.metal)
    }
    for(const z of [-.227,2.067,4.355]){
      const q=t=>[s*t*bay,beam-.211+rise*(1-t),z]
      m.tube(q(0),q(1),.093,.093,hierro,M.metal,5,false)
      m.box(s*bay/2,beam-.286,z,bay,.158,.185,hierro,M.metal)
      for(let i=0;i<7;i++){
        const a=i/7,b=(i+1)/7
        m.tube(q(a),[s*bay*b,beam-.302,z],.05,.05,hierro,M.metal,4,false)
        if(i)m.tube(q(a),[s*bay*a,beam-.302,z],.044,.044,hierro,M.metal,4,false)
      }
    }
    // Cierre de la nave por encima de la azotea de cada ala.
    m.box(s*(bay-.132),10.524,(back-front)/2,.264,1.746,back+front,0xbe7048,M.buffBrick)
    for(const z of [-.551,4.703]){
      m.post(s*4.194,7.356,z,3.669,.024,hierro,M.metal,5)
      m.post(s*4.194,7.303,z,.202,.351,hierro,M.metal,10,.126)
      m.ellipsoid(s*4.194,7.263,z,.239,.186,.239,0xffdb94,M.lamp,8,4)
    }
  }
}

export function* station(world){
  const {city}=world,site=fitPlot(city,704,612,87,16,-.371,/estaci[oó]n|ferrocarril/i)
  if(!site)return
  const [x,z,scale,a]=site,y=city.land.base(x,z)-.132
  entrance(city,8,[704,612,-.371],site)
  // El recinto reservado incluye los vuelos. Las dos torres avanzan
  // hasta la plaza y dejan la parte central libre para la marquesina.
  let s=Math.min(1,scale*84/54)
  if(!city.site(x,z,54*s,13.89*s,a,0))s=scale
  const point=(u,v)=>offset([x,z],u*s,v*s,a)
  const origin=pose(x,y,z,a),cuerpo=new LandmarkMesh(),detalle=new LandmarkMesh()
  const adjuntar=(m,alcance,luz,cristal=false)=>{
    fitMesh(m,x,y,z,s)
    world.attachLandmark(x,z,m,36,alcance,luz,true,cristal)
  }
  for(const side of [-1,1]){
    city.solid(...point(side*(half+end)/2,(back-tower)/2),(half-end)*s,(back+tower)*s,a,11.02*s)
    city.solid(...point(side*(end+bay)/2,(back-front)/2),(end-bay)*s,(back+front)*s,a,11.02*s)
    // Los sillares resaltan en la vuelta del pabellón. La cámara debe
    // acortarse antes de alcanzar la pilastra al caminar hacia los taxis.
    for(const u of [end+.168,half-.168])
      city.solid(...point(side*u,-tower+.168),.934*s,.934*s,a,9.45*s)
    cuerpo.at(origin,()=>ala(cuerpo,side,false))
    yield
    detalle.at(origin,()=>ala(detalle,side,true))
    yield
  }
  city.solid(...point(0,(back-front)/2),2*bay*s,(back+front)*s,a,(beam+rise)*s)
  adjuntar(cuerpo,1268,.34)
  adjuntar(detalle,229,.34)
  yield
  const nave=new LandmarkMesh(),vidrio=new LandmarkMesh()
  nave.at(origin,()=>cubierta(nave))
  for(const side of [-1,1]){
    const v=side<0?-front:back,turn=side<0?Math.PI:0,frame=pose(0,0,v,turn)
    nave.at(origin,()=>nave.at(frame,()=>{
      glassHall(nave)
      if(side<0)marquesina(nave)
    }))
    vidrio.at(origin,()=>vidrio.at(frame,()=>cristales(vidrio)))
    const [u,w]=point(0,v)
    world.clock(u,y+dial*s,w,.464*s,a+turn,radius*s)
    yield
  }
  adjuntar(nave,1268,.39)
  adjuntar(vidrio,1268,0,true)
  city.addCeiling(...point(0,-front-vuelo/2),2*bay*s,vuelo*s,a,y+libre*s)
  city.station={x,y,z,point,yaw:a,scale:s,front,back}
  if(!city.survey && city.map.source!=='local')return
  yield
  const entry=city.entrances.get(8)||{...places[8]}
  entry.views={Reloj:{description:'Reloj de la estación',access:point(-6.204,-11.682),face:point(.327,-front),pitch:-.489}}
  if(platform(world,city.station)){
    entry.views.Anden={description:'Pasear por el andén',access:point(-21.754,10.622),face:point(5.41,9.247),pitch:-.061}
    vestibule(city,city.station,{glassHall,bay,dial,radius,beam,rise})
  }
  city.entrances.set(8,entry)
}
