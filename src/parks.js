import { M, tint } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { pose, random, TAU, mix } from './math.js'
import { letters } from './lettering.js'
import { playPark } from './familias.js'
import { andarax } from './andarax.js'

const ivory=0xf5ebca,wood=0x925c39,teak=0xc58951
const steel=0x93a2a3

export function slide(m,x,y,z,len,direction,paint){
  const n=20
  m.at(pose(x,0,z,direction),()=>{
    const p=(u,t,v=0)=>[u,.398+(y-.398)*(.5+.5*Math.cos(t*Math.PI))+v,t*len]
    for(let i=0;i<n;i++){
      const a=i/n,b=(i+1)/n
      m.quad(p(-.61,a),p(.61,a),p(.61,b),p(-.61,b),0xc4cccc,M.chrome)
      for(const s of [-1,1]){
        m.quad(p(s*.62,a),p(s*.62,b),p(s*.676,b,.39),p(s*.676,a,.39),paint,M.metal)
        m.tube(p(s*.672,a,.388),p(s*.676,b,.388),.064,.064,ivory,M.metal,5,false)
      }
    }
    for(const t of [.2,.45,.73,.96]){
      const [u,h,v]=p(0,t)
      m.post(u,-.19,v,h+.19,.093,steel,M.metal,6)
    }
  })
}
function sign(city,m,x,z,yaw,text){
  const y=city.land.base(x,z)
  m.at(pose(x,y,z,yaw),()=>{
    m.box(0,1.917,0,8.13,1.86,.241,0x2a7664,M.metal)
    for(const s of [-1,1]) {
      m.post(3.82*s,-.292,0,3.35,.127,teak,M.plaster)
      letters(m,text,[0,1.924,.144*s],[s,0],7.28,1.069,ivory)
    }
  })
  city.solid(x,z,8.16,.41,yaw,2.88)
}

function waterBird(m,x,z,yaw,white) {
  m.at(pose(x,0,z,yaw),()=>{
    const body=white?0xe5e6db:0x806048,head=white?ivory:0x24594b
    m.ellipsoid(0,.134,0,.24,.187,.412,body,M.cloth,9,5)
    for(const dir of [-1,1])m.ellipsoid(dir*.17,.209,-.054,.103,.08,.28,tint(body,.81),M.cloth,7,5)
    m.tube([0,.197,.26],[0,white?.542:.341,.398],.132,.081,head,M.cloth,7)
    m.ellipsoid(0,white?.569:.376,.4,.121,.126,.157,head,M.cloth)
    m.ellipsoid(0,white?.561:.356,.563,.084,.032,.136,0xe3932f,M.plaster,6,4)
  })
}

function lake(world) {
  const {city}=world, m=new LandmarkMesh(),rng=random(542)
  const x=3058,z=1640,y=city.land.base(x,z),water=y-.099
  const p=(a,k,h)=>[x+Math.cos(a)*52.01*k,water+h,z+Math.sin(a)*46.48*k]
  for(let i=0;i<92;i++){
    const a=TAU*i/92,b=TAU*(i+1)/92
    m.tri([x,water,z],p(a,1,0),p(b,1,0),0x4ea2a1,M.water)
    if(i%46===0 || i%46===45)continue
    for(let j=0;j<2;j++){
      const [u,h,v]=p(mix(a,b,(j+.26)*.5),1.01,0)
      const r=.69+rng()*.66
      m.ellipsoid(u,h-.136,v,r,.29+rng()*.53,r*1.05,0xb7ae94,M.rock,6,3)
    }
  }
  for(let i=0;i<114;i++){
    m.box(x+(i-56.5),y-.058,z,.977,.109,4.52,i%3?teak:0xad6e44,M.cloth)
  }
  for(const s of [-1,1]){
    city.solid(x,z+s*2.174,114.2,.149,0,1.254)
    for(let i=-19;i<=19;i++){
      const u=x+i*3,v=z+s*2.174
      m.post(u,y-.466,v,1.722,.102,wood,M.plaster,6)
      if(i===19)continue
      for(const h of [.428,.77,1.172])m.box(u+1.5,y+h,v,3.019,.13,.124,h>1?teak:wood,M.plaster)
      for(let j=0;j<4;j++)m.post(u+.3+j*.8,y-.12,v,1.284,.034,wood,M.plaster,4)
    }
  }
  for(let i=0;i<56;i++){
    const a=i/56*TAU
    const base=1.228*rng()
    const q=t=>[x+Math.cos(a)*(.53+t*(.37+base)),water+(.66+t*.38)*t*(1-t)*46*(.63+.37*Math.sin(i*3)),
      z-19+Math.sin(a)*(.53+t*(.37+base))]
    for(let j=0;j<13;j++){
      const r=.071+rng()*.028
      m.tube(q(j/13),q((j+1)/13),r,r+.037,0x93dbe5,M.jet,5,false)
    }
  }
  m.at(pose(x,water,z),()=>{
    for(let i=0;i<18;i++)waterBird(m,(rng()-.5)*68,(i%2?1:-1)*(3.1+rng()*19.88),rng()*TAU,i%4===0)
  })
  for(let i=0;i<56;i++){
    const [u,h,v]=p(i*TAU/56,1.18,.12)
    if(!city.net.surface(u,v,1.83)&&!city.collision(u,v,3.16))
      city.prop(i%5?'tree':'palm',u,v,0,.25,6.17+rng()*3.14)
  }
  sign(city,m,3026,1996,.1,'PARQUE DEL ANDARAX')
  world.attachLandmark(x,z,m,407,962,.114)
}

export function* parks(world){
  if(!world.city.survey && world.city.map.source!=='local')return
  yield* playPark(world,slide)
  if(world.city.survey)yield* andarax(world,waterBird)
  else lake(world)
}
