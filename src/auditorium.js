import { southernFountains } from './fuentes-sur.js'
import { registerRoom } from './rooms.js'
import { padillaHall } from './butacas.js'
import { M } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { fitPlot,entrance } from './plots.js'
import { fitMesh,masonry } from './architecture.js'
import { pose, TAU, random, offset } from './math.js'
import { portadaPadilla } from './maestro-padilla.js'

const brick=0xfff9eb, limestone=0xe6d6c1, steel=0x30414d,glass=0x3f6273
const block=(m,u,y,v,w,h,d,c=brick)=>masonry(m,u,y,v,w,h,d,c,M.brick,2.4)
// Facing the Plaza de Alfredo Kraus. The higher rear volume is the fly tower.
function facade(m,access) {
  block(m,0,-1.7,-2.5,46,12.7,57)
  block(m,0,9,-3,31.8,8.34,46)
  block(m,0,-1.7,-24.39,30.1,26.8,17.92,0xfffaeb)
  block(m,0,8.28,18.05,29.9,6.41,12.51)
  for(const s of [-1,1]){
    for(let i=0;i<9;i++){
      const v=-24.87+i*4.98
      block(m,s*22.94,-1,v,1.79,12.34,.742)
      m.box(s*22.88,11.36,v,1.96,.147,.862,limestone,M.marble)
      const side=s*23.055
      m.box(side,3.7,v+2.49,.18,4.91,3.61,glass,M.glass)
      m.box(side+s*.12,3.71,v+2.49,.17,.143,3.62,steel,M.metal)
      m.box(side+s*.12,3.71,v+2.49,.17,4.86,.11,steel,M.metal)
      // Tapered brick partitions separating the roof terraces.
      const p=(u,y,d)=>[s*u,y,v+d]
      for(const d of [-.23,.23])
        m.quad(p(15.85,10.68,d),p(23.62,10.68,d),p(23.62,11.33,d),p(15.85,16.56,d),
          brick,M.brick,[0,0,3.23,2.47])
      m.quad(p(15.82,16.61,-.3),p(23.7,11.4,-.3),p(23.7,11.4,.3),p(15.82,16.61,.3),limestone,M.marble)
      m.box(s*15.95,14,v+2.49,.19,2.93,2.73,glass,M.glass)
    }
  }
  m.box(0,17.4,-2,32.28,.177,46.21,limestone,M.marble)
  m.box(0,25.17,-24.39,30.55,.18,18.21,limestone,M.marble)
  m.box(0,14.76,18,30.31,.15,12.94,limestone,M.marble)
  portadaPadilla(m,access)
  // Rear opening of the stage, seen from the north side.
  m.box(0,7.01,-33.39,18.7,15.42,.23,0x413f3b,M.metal)
  for(let i=-8;i<=8;i++)m.box(i*1.061,7.29,-33.51,.977,14.41,.2,0x886553,M.metal)
  block(m,0,14.55,-33.43,20.71,1,.97)
  for(let i=-5;i<=5;i++)m.box(i*2.39,21.23,-33.44,.37,4.6,.31,0x684d40,M.plaster)
}
function* fountains(world){
  const city=world.city,x=1699,z=1853
  if(city.survey)return yield* southernFountains(world)
  const site=city.site(x,z,24,24,0,3)
  if(!site)return
  const [a,b]=site
  const y=city.land.base(a,b),m=new LandmarkMesh()
  m.post(a,y-.36,b,.96,10.6,limestone,M.marble,48)
  m.post(a,y+.61,b,.029,10.04,0x358db1,M.water,48)
  city.prop('wall',a,b,0,10.52,.68)
  for(let i=0;i<32;i++){
    const t=i*TAU/32,c=Math.cos(t),s=Math.sin(t)
    const p=q=>[a+c*(9.77-5.77*q),y+.54+q*(1-q)*6.31,b+s*(9.77-5.77*q)]
    for(let j=0;j<12;j++)m.tube(p(j/12),p((j+1)/12),.046,.05,0xb7eaff,M.jet,5,false)
    if(i%2==0){
      const x=a+c*3.94,z=b+s*3.94
      m.post(x,y+.67,z,3.8+1.12*(i%4),.132,0x8bcfea,M.jet,8,.029)
      m.post(x,y+.63,z,.06,.231,0xc0e9fa,M.lamp,8)
    }
  }
  world.attachLandmark(a,b,m,18,520,.31)
}
export function* auditorium(world){
  const city=world.city
  const site=fitPlot(city,1769,1778,48,68,.204,/padilla|auditorio/i)
  yield* fountains(world)
  yield
  if(!site)return
  const [x,z,scale,yaw]=site,y=city.land.base(x,z),m=new LandmarkMesh()
  registerRoom(city,15,site,y,padillaHall)
  entrance(city,15,[1769,1778,.204],site)
  const point=(u,v)=>offset([x,z],u*scale,v*scale,yaw)
  const solid=(u,v,w,d,h)=>city.solid(...point(u,v),w*scale,d*scale,yaw,h*scale)
  solid(0,-2.5,46.6,57.84,16.9)
  solid(0,-24.39,30.23,17.92,25.24)
  for(const s of [-1,1]){
    solid(s*19.06,24.3,9.24,13.63,23.42)
  }
  const access=city.land.base(...point(0,27))-.057
  city.addCeiling(...point(0,29.2),28.9*scale,6.134*scale,yaw,access+3.387*scale)
  m.at(pose(x,y,z,yaw),()=>facade(m,(access-y)/scale))
  fitMesh(m,x,y,z,scale)
  const rng=random(82642)
  for(const s of [-1,1])for(let i=0;i<4;i++){
    const u=(12.61+i*4.09)*s,v=38.66+i*2.7
    const [a,b]=point(u,v)
    if(!city.site(a,b,1.56,1.56,0,0) || city.objectAt(a,b,1.6))continue
    city.prop(i%2?'lamp':'palm',a,b,yaw,i%2?.14:.24,i%2?5.67:10.4+rng()*2)
  }
  world.attachLandmark(x,z,m,76,1270,.54)
}
