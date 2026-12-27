import { villa } from './cortijo.js'
import { casaMariposas } from './casa-mariposas.js'
import { M, tint } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { fitPlot,entrance } from './plots.js'
import { fitMesh } from './architecture.js'
import { pose, TAU, offset } from './math.js'
import { laConstitucion } from './plaza-vieja.js'

const ivory=0xffeed3,stone=0xe6c39c,warm=0xefd5b2,slate=0x3c545a,black=0x273337
const facades=(m,span,depth,h,bays)=>{
  for(let i=0;i<4;i++)m.at(pose(0,0,0,i*Math.PI/2),()=>{
    const w=i%2?depth:span,z=(i%2?span:depth)*.5
    const n=Math.max(2,Math.round(w/(span/bays)))
    m.quad([-w/2,-.44,z],[w/2,-.44,z],[w/2,h,z],[-w/2,h,z],0xfdf6ee,M.purchena,[0,.002,n/4,.998],[0,0,1],[.78,.78,1,1])
    for(const f of [.249,.493,.736,.986]){
      m.box(0,h*f,z,w+.34,.202,.444,f>.9?ivory:warm,M.plaster,false)
      m.box(0,h*f-.13,z,w+.21,.093,.26,stone,M.plaster,false)
    }
    for(let j=0;j<n;j++){
      const u=w*((j+.5)/n-.5)
      const width=w*.76/n
      for(const f of [.254,.493,.735]){
        m.box(u,h*f,z+.288,width,.123,.61,ivory,M.plaster)
        m.box(u,h*f+.796,z+.554,width,.052,.054,black,M.metal)
        m.box(u,h*f+.176,z+.554,width,.039,.037,black,M.metal)
        for(let l=0;l<=10;l++){
          const x=u+width*(l/10-.5)
          m.quad([x-.015,h*f+.04,z+.548],[x+.015,h*f+.04,z+.548],[x+.015,h*f+.8,z+.548],[x-.015,h*f+.8,z+.548],black,M.metal)
        }
      }
    }
  })
}
function ribbedDome(m,x,y,z,r,h,c){
  const pt=(i,j)=>{
    const a=TAU*i/18,t=j*Math.PI/18
    return [x+r*Math.cos(t)*Math.cos(a),y+h*Math.sin(t),z+r*Math.cos(t)*Math.sin(a)]
  }
  for(let i=0;i<18;i++)for(let j=0;j<9;j++){
    m.quad(pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1),i%2?c:tint(c,.86),M.metal)
    if(i%2===0)m.tube(pt(i,j),pt(i,j+1),.065,.058,0x82948b,M.metal,4,false)
  }
  m.post(x,y+h-.17,z,.27,r*.12,slate,M.metal,12,.17)
  m.post(x,y+h,z,1.66,.067,0x8c784e,M.metal,6,.043)
  m.ellipsoid(x,y+h+.43,z,.242,.28,.242,0xb78a41,M.metal,10,6)
}
function castillete(m,h){
  for(let i=0;i<2;i++){
    const r=i===0?3.5:2.86,t=h+.18+i*3.13
    m.post(0,t,0,3.2,r*.849,0x39464c,M.glass,14)
    m.post(0,t,0,.37,r+.13,stone,M.plaster,24)
    m.post(0,t+2.96,0,.41,r+.245,ivory,M.plaster,24)
    m.post(0,t+3.32,0,.13,r+.46,stone,M.plaster,24)
    for(let j=0;j<12;j++)m.at(pose(0,t,0,j*TAU/12),()=>{
      m.post(0,.29,r-.235,2.77,.146,ivory,M.plaster,9,.121)
      m.box(0,.43,r-.235,.48,.41,.49,0xefe1c4,M.plaster)
      m.box(0,2.847,r-.235,.46,.32,.5,ivory,M.plaster)
      if(!i){
        for(const s of [-1,1]){
          const q=(u,v)=>[u*s,1.93+v,r-.016]
          m.tri(q(0,0),q(.303,.488),q(.552,.353),0xd79347,M.metal)
          m.tri(q(0,0),q(.552,.353),q(.416,.052),0xf3bd59,M.metal)
          m.tri(q(0,0),q(.275,-.309),q(.4,.055),0x6ab2c0,M.metal)
          m.tube(q(0,.154),q(.157,.426),.021,.009,black,M.metal,4,false)
        }
        m.post(0,1.714,r,.546,.064,black,M.metal,6)
      }
    })
  }
  ribbedDome(m,0,h+6.84,0,3.077,3.695,0x566868)
}
function butterflies(world) {
  const {city}=world,local=city.map.source==='local'
  if(city.survey && casaMariposas(city,castillete))return
  const site=local?city.site(8,-223,24,26,0,23):fitPlot(city,8,-223,24,26,0,/mariposas|rapallo/i)
  if(!site)return
  const [x,z,s=1,yaw=0]=site,m=new LandmarkMesh(),y=city.land.base(x,z)-.23
  if(!local)entrance(city,2,[8,-223,0],site)
  if(city.survey)Object.assign(city.entrances.get(2),{access:[6.72,-190.16],
    face:offset([x,z],-6.99*s,8.05*s,yaw),pitch:-.191})
  const [a,b]=offset([x,z],0,-2.5,yaw)
  city.solid(...offset([x,z],0,-2.5*s,yaw),23.64*s,20.87*s,yaw,18*s)
  city.prop('wall',...offset([x,z],-6.99*s,8.05*s,yaw),0,4.35*s,25*s)
  m.at(pose(a,y,b,yaw),()=>{
    const h=17.63
    facades(m,23.64,20.87,h,6)
    for(const [w,d,y0,thick,c] of [[24.33,21.64,h,.43,ivory],[24.91,22.17,h+.21,.168,stone],
      [22.9,19.65,h+.54,.801,warm]])m.box(0,y0,0,w,thick,d,c,M.plaster)
    m.at(pose(-6.99,0,10.55),()=>{
      // A circular corner bay with two open lantern tiers above the eaves.
      // Doce paños planos. La apotema del núcleo debe quedar detrás de
      // los huecos incluso en el centro de cada balcón.
      m.at(pose(0,0,0,Math.PI/12),()=>m.post(0,-.8,0,h+.89,4.278,0xf2d6ad,M.plaster,12))
      for(let j=0;j<12;j++){
        m.at(pose(0,0,0,j*TAU/12),()=>{
          m.quad([-1.12,-.32,4.18],[1.12,-.32,4.18],[1.12,h,4.18],[-1.12,h,4.18],ivory,M.purchena,[0,.004,.25,.996])
          m.post(-1.098,-.22,4.21,h+.37,.11,ivory,M.plaster,5,.086)
          for(let k=0;k<4;k++){
            const y=k*h/4
            m.box(0,y+3.871,4.217,1.88,.117,.235,ivory,M.plaster)
            for(const s of [-1,1])m.box(.865*s,y+1.93,4.214,.073,3.719,.113,stone,M.plaster)
            if(k){
              m.box(0,y+.142,4.241,1.94,.127,.218,warm,M.plaster)
              m.box(0,y+3.985,4.244,.263,.375,.327,ivory,M.plaster)
            }
          }
        })
      }
      for(let f=1;f<=4;f++){
        const py=f*h/4
        m.post(0,py-.22,0,.29,4.65,ivory,M.plaster,32)
        m.post(0,py-.32,0,.115,4.48,stone,M.plaster,32)
        if(f===4)continue
        const v=(a,h)=>[4.59*Math.cos(a),py+h,4.59*Math.sin(a)]
        for(let i=0;i<48;i++){
          const a=i*TAU/48,b=(i+1)*TAU/48
          m.tube(v(a,.858),v(b,.858),.037,.037,black,M.metal,4,false)
          m.tube(v(a,0),v(a,.858),.024,.024,black,M.metal,4,false)
        }
      }
      castillete(m,h)
    })
  })
  fitMesh(m,x,y,z,s)
  if(!city.survey)canillo(city,m)
  world.attachLandmark(x,z,m,56,1310)
}
function canillo(city,m){
  const spout=city.site(-13,-195,1.2,1.4,0,7)
  if(spout){
    const [u,v]=spout
    m.at(pose(u,city.land.base(u,v),v),()=>{
      m.post(0,-.14,0,.52,.618,stone,M.stone,12,.48)
      m.post(0,.281,0,1.01,.231,slate,M.metal,14,.18)
      m.post(0,.92,0,.179,.479,black,M.metal,16,.514)
      m.tube([0,1.28,0],[0,1.31,.353],.049,.048,0x986346,M.metal,7)
    })
    city.prop('wall',u,v,0,.44,1.42)
  }
}

export function* heritage(world) {
  butterflies(world)
  yield
  yield* laConstitucion(world)
  yield* villa(world)
}
