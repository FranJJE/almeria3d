import { M } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { pose, TAU } from './math.js'
import { fit, fitMesh } from './architecture.js'
import { fortin } from './san-telmo-fortin.js'

const white=0xf5f4ed, iron=0x595852, rusty=0xab392b

function lantern(m,h,r,c,light) {
  m.post(0,h,0,.33,r*1.72,c,M.metal,24,r*1.78)
  m.post(0,h+.282,0,.29,r*1.22,c,M.metal,20,r*1.14)
  m.post(0,h+.558,0,1.37,r,0xe75a49,light,20)
  m.post(0,h+1.91,0,.18,r*1.238,c,M.metal,20)
  m.post(0,h+2.063,0,.363,r*1.224,c,M.metal,20,r*.74)
  m.post(0,h+2.42,0,.228,r*.74,c,M.metal,20,r*.27)
  m.post(0,h+2.6,0,.872,.044,iron,M.metal,7,.029)
  const p=(a,y,s)=>[r*s*Math.cos(a),y+h,r*s*Math.sin(a)]
  for(let i=0;i<16;i++){
    const a=TAU*i/16,b=TAU*(i+1)/16
    if(i%2===0)m.tube(p(a,.55,1.03),p(a,1.93,1.03),.045,.044,c,M.metal,5)
    m.tube(p(a,.34,1.68),p(a,1.39,1.68),.031,.03,c,M.metal,5)
    for(const y of [.72,1.36])m.tube(p(a,y,1.68),p(b,y,1.68),.036,.036,c,M.metal,6,false)
  }
}
export function lighthouse(world) {
  const {city}=world
  fortin(world)
  // The separate, cylindrical red-topped port light is on the outer breakwater.
  const quay=fit(city,-12,1562,7.5,7.5)
  if(!quay)return
  const [x,z,s]=quay,m=new LandmarkMesh(),y=city.land.base(x,z)
  m.at(pose(x,y,z),()=>{
    m.post(0,-2,0,3.41,3.74,0xc3bdb3,M.plaster,18,3.52)
    m.post(0,1.27,0,12,2.66,white,M.plaster,26,1.9)
    for(const t of [2.41,8.38,12.188,13.07])m.post(0,t,0,.27,2.948-t*.06,white,M.plaster,26)
    for(let i=0;i<3;i++)m.at(pose(0,0,0,i*TAU/3+.61),()=>{
      for(const t of [3.87,6.75,9.91])m.box(0,t,2.788-t*.066,.65,1.45,.117,0x32424a,M.glass)
    })
    m.post(0,13.3,0,.55,2.45,rusty,M.metal,26)
    lantern(m,13.72,1.23,rusty,M.lamp)
  })
  fitMesh(m,x,y,z,s)
  city.solid(x,z,6.4*s,6.4*s,0,15*s)
  world.attachLandmark(x,z,m,32,3980,.39)
}
