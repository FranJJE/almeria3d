import { M } from './mesh.js'
import { letters } from './lettering.js'
import { mappedBlock } from './parcelas.js'
import { forecourt } from './forecourt.js'
import { panel } from './viviendas.js'
import { paving, ribbon, surface } from './suelo.js'

const cal=0xf7f5ea,verde=0x18543d,gris=0xa9abb1,oscuro=0x454239
const nombre='Asociación de Mayores Santa Isabel - Los Pinares'

function sede({m,w,level,height,yaw}){
  const y=level(0),sur=Math.cos(yaw)>.86
  m.box(0,height+.027,.014,w+.087,.124,.222,cal,M.plaster)
  if(sur){
    // Acceso desde el parque, a la vuelta de la tapia.
    m.box(-2.51,y+1.23,.049,9.703,2.638,.114,0x514138,M.plaster)
    for(let i=0;i<6;i++){
      const x=-6.358+i*1.52
      panel(m,x,y-.154,.115,1.416,2.546,i%3?0x405655:0x34433d,M.window)
      m.box(x-.746,y+1.087,.151,.078,2.563,.119,gris,M.metal)
      m.box(x,y+1.02,.16,1.461,.058,.099,gris,M.metal)
    }
    for(const x of [-7.769,2.674]){
      m.box(x,1.238,.154,.678,3.719,.458,cal,M.buffBrick)
    }
    m.box(-2.502,y+2.538,.453,10.725,.147,.941,cal,M.plaster)
    m.box(-2.503,y+3.066,.099,10.837,.832,.131,verde,M.metal)
    letters(m,'CENTRO MUNICIPAL DE MAYORES',[-2.503,y+3.215,.174],[1,0],9.727,.397,cal)
    letters(m,'SANTA ISABEL · LOS PINARES',[-2.503,y+2.897,.174],[1,0],9.835,.351,cal)
    return
  }
  if(Math.sin(yaw)<-.83){
    for(let i=0;i<4;i++){
      const x=(i-1.5)*1.413
      if(!i){
        panel(m,x,y+1.522,.02,.959,.795,oscuro,M.metal)
        for(let j=0;j<5;j++)panel(m,x,y+1.546+j*.154,.034,.96,.035,gris)
      }else{
        panel(m,x,y-.454,.022,1.156,2.737,0x5d4942,M.metal)
        panel(m,x,y+.184,.035,1.078,1.984,0x453731,M.metal)
        for(let j=0;j<6;j++)panel(m,x,y+1.639+j*.071,.046,.846,.037,oscuro)
      }
    }
  }
  if(w>12)for(let i=0;i<4;i++)panel(m,(i-1.5)*3.897,y+1.383,.038,2.327,.863,0x39464c,M.window)
}

function anexo({m,w,yaw,height,level}){
  m.box(0,height+.027,.021,w+.191,.157,.298,0xb87357,M.plaster)
  if(Math.cos(yaw)>.91){
    for(let j=0;j<7;j++){
      const x=(j-3)*3.133,y=level(x)
      m.box(x-1.476,y+1.317,.086,.205,3.951,.226,cal)
      panel(m,x,y+1.703,.036,2.084,.672,oscuro,M.window)
      for(let i=0;i<4;i++)panel(m,x,y+1.716+i*.162,.055,2.149,.058,gris,M.metal)
    }
  }
}

// Este saliente de la tapia tiene su propia huella. Frente a la
// avenida se ven tres armarios de chapa y, al girar, una rejilla alta.
function armarios({m,w,yaw,height,level}){
  m.box(0,height+.059,.021,w+.061,.128,.145,cal,M.plaster)
  const y=level(0)
  if(Math.sin(yaw)<-.83){
    for(const x of [-1.004,0,1.004]){
      panel(m,x,y-.234,.018,.985,2.369,0x493733,M.metal)
      panel(m,x,y-.177,.026,.914,2.246,0x785046,M.metal)
      for(let i=0;i<7;i++)panel(m,x,y+1.661+i*.048,.033,.653,.022,oscuro)
      m.box(x-.312,y+1.136,.055,.048,.133,.041,gris,M.chrome)
    }
    m.box(0,y+2.206,.107,3.062,.129,.333,cal)
  }else if(Math.cos(yaw)>.87){
    panel(m,-.48,y+1.137,.017,.813,1.05,oscuro)
    for(let i=0;i<8;i++)panel(m,-.48,y+1.154+i*.135,.031,.825,.038,gris,M.metal)
  }
}

function parque(site){
  const {m,p,tree,city}=site
  const jardin=[[-59.74,-38.818],[-40.286,-38.818],[-40.171,-14.629],
    [-38.851,-12.095],[-38.821,4.761],[-31.673,5.406],[-30.043,8.143],
    [-30.072,12.445],[-58.122,6.182]]
  const patio=[[-39.11,-9.498],[-48.475,-7.683],[-51.55,-4.384],[-51.647,5.21],
    [-40.254,7.452],[-39.119,4.452]]
  const albero=[[-57.671,-34.65],[-47.366,-34.65],[-47.253,-10.768],[-57.671,-10.768]]
  paving(site,jardin,0xc0bcb1,M.granito,.025,1.13,[],1.614)
  surface(site,jardin,.025)
  paving(site,patio,0x7d8585,M.granito,.052,1.03,[],1.133)
  ribbon(site,patio,.208,cal,M.granito,.062,true)
  paving(site,albero,0xb69b77,M.dirt,.058,1.218,[],1.28)
  ribbon(site,albero,.206,0xd1bb93,M.granito,.07,true)
  for(const z of [-32,-26,-20,-14])tree(-55.718,z,'tree',7.165)
  tree(-35.773,12.373,'tree',10.137)
  tree(-26.658,14.578,'tree',8.973)
  for(const [x,z,a] of [[-47.053,-.36,Math.PI],[-46.728,-6.836,0],[-50.621,-31.768,-Math.PI/2],
    [-50.621,-19.633,-Math.PI/2],[-57.339,-5.511,-Math.PI/2]])tree(x,z,'bench',.85,a)
  for(const [x,z] of [[-54.35,-31.451],[-54.272,-9.1],[-45.511,5.696]])tree(x,z,'lamp',4.419)
  // Barandilla ondulada que rodea la antesala exterior del centro.
  for(const [x,z,tramos] of [[-50.947,-4.108,4],[-49.669,4.151,4]]){
    const ang=x< -50?Math.PI/2:.179
    site.at(x,z,ang,()=>{
      const u=i=>(i-tramos/2)*1.172
      for(let i=0;i<=tramos;i++)m.post(u(i),-.191,0,1.158,.032,oscuro,M.metal,6)
      for(let j=0;j<3;j++){
        const pt=(i,t)=>[u(i)+t*1.172,.271+j*.254+.086*Math.sin(Math.PI*t),0]
        for(let i=0;i<tramos;i++)for(let k=0;k<4;k++)m.tube(pt(i,k/4),pt(i,(k+1)/4),.026,.026,oscuro,M.metal,5,false)
      }
    })
    city.solid(...p(x,z),tramos*1.172,.089,site.a+ang,1.033)
  }
  // Soporte de información junto al arbolado de la avenida.
  const x=-36.231,z=10.488
  site.at(x,z,.22,()=>{
    m.box(0,1.336,0,1.341,2.943,.41,0x3c4740,M.metal)
    panel(m,0,.692,.216,1.203,1.911,0xe8dfce)
    panel(m,0,1.454,.223,1.196,1.149,verde)
    letters(m,'SANTA',[0,2.312,.234],[1,0],1.067,.364,cal)
    letters(m,'ISABEL',[0,1.856,.234],[1,0],1.044,.355,cal)
    for(const [i,t] of ['CENTRO DE','MAYORES'].entries())
      letters(m,t,[0,1.242-i*.307,.234],[1,0],1.062,.236,oscuro)
  })
  site.rect(x,z,1.355,.411,2.832,.22)
}

export function losPinares(world,origen){
  mappedBlock(world,736.31,-692.15,nombre,{height:3.721,color:cal,roof:0xb8b3a5,material:M.buffBrick},sede)
  mappedBlock(world,713.03,-696.39,'',{height:3.584,color:0xdfd5c3,roof:0xbc8062},anexo)
  mappedBlock(world,748.9,-694.3,'',{height:3.125,color:cal,roof:0xc9c3aa},armarios)
  forecourt(world,origen,parque,81,368)
}
