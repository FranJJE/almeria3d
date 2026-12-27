import { forecourt } from './forecourt.js'
import { ejeHoya, enHoya } from './hoya-plan.js'
import { panel } from './levante-jardin.js'
import { letters } from './lettering.js'
import { M, tint } from './mesh.js'
import { esparto } from './levante-cite.js'
import { paving, ribbon } from './suelo.js'

const caliza=0xebd2ae,marfil=0xffedd1,acero=0x5d493a,albero=0xeed29d
const giro=Math.PI/2

function baliza({city,p,y,h,m,prop},x,z){
  const t=h(x,z)
  m.box(x,t+.294,z,.114,.749,.162,acero,M.metal)
  m.box(x,t+.668,z,.098,.126,.148,0xffdb94,M.lamp)
  m.box(x,t+.744,z,.121,.043,.173,acero,M.metal)
  prop(x,z,.083,.792)
  city.fixture(p(x,z),y+t+.599,.195)
}

// El paseo se asoma al valle desde el borde del dique. Unos tramos
// tienen banco y otros una baranda ligera, con huecos para las rampas.
function pretil(s,x,a,b){
  const {m,h,rect}=s,n=Math.ceil((b-a)/1.812),d=(b-a)/n
  for(let i=0;i<n;i++){
    const v=a+(i+.5)*d,y=h(x,v)
    m.box(x,y-.371,v,.493,1.121,d+.009,caliza,M.ashlar)
    m.box(x,y+.195,v,.566,.103,d+.009,marfil,M.marble)
    rect(x,v,.483,d,1.071)
  }
  for(const t of [.487,1.03])
    m.tube([x,h(x,a)+t,a],[x,h(x,b)+t,b],.029,.029,acero,M.metal,6)
  for(let i=0;i<=n;i++){
    const z=a+d*i
    m.post(x,h(x,z)+.133,z,.908,.027,acero,M.metal,6)
  }
}

function rotulo({at,m,rect}){
  // Cara de la calle y cara del balcón, sobre el mismo murete.
  for(const d of [-1,1])at(9.052,21.633,d*giro,()=>{
    if(d===1){
      m.box(0,.363,0,5.183,2.053,.438,caliza,M.ashlar)
      m.box(0,1.405,0,5.222,.081,.485,marfil,M.marble)
    }
    const linea=(texto,h,w,size)=>letters(m,texto,[0,h,.224],[1,0],w,size,acero)
    if(d===-1){
      linea('JARDINES MEDITERRÁNEOS',1.091,4.637,.264)
      linea('DE LA HOYA',.612,2.771,.346)
    }else{
      linea('BALCÓN DE LA HOYA',1.041,4.411,.295)
      linea('CALLE LUNA',.586,2.349,.274)
    }
  })
  rect(9.052,21.633,5.183,.438,1.46,giro)
}

// El cero local corresponde al mirador. Los cortes transversales
// siguen la pendiente de la calle, sin tapar la calzada de Luna.
function dique(s){
  const {m,tree,city,p,h,rng}=s
  const borde=[[-5.398,-43.274],[6.316,-43.274],[6.316,23.874],[20.031,24.126],
    [20.031,29.904],[6.316,29.904],[6.316,34.315],[-5.398,34.315]]
  paving(s,borde,caliza,M.ashlar,-.029,4.104,[],1.318)
  for(let i=0;i<7;i++){
    const z=-38+i*10.353,ext=i%2?1.26:-1.26
    const a=ext-3.056,b=ext+3.066
    paving(s,[[a,z-3.837],[b,z-3.837],[b,z+3.837],[a,z+3.837]],albero,M.dirt,.009,3.586,[],1.65)
    const v=z+4.602
    ribbon(s,[[-5.194,v],[6.181,v]],.238,marfil,M.marble,.011)
    for(const x of [-4.47,5.31]){
      if(z>22 && z<32 || x<0 && z> -8 && z<2)continue
      baliza(s,x,z+.471)
    }
  }
  for(const [a,b] of [[-33.72,-24.731],[-18.841,-8.367],[2.717,12.722],[16.866,23.794]])pretil(s,-5.24,a,b)
  for(const v of [-29.741,-13.804,7.928,20.18])tree(-2.914,v,'bench',.94,-giro)
  for(const [u,v] of [[-7.811,-42.126],[-4.438,-41.946],[.134,-42.04],[4.312,-40.87],
    [4.614,-36.8],[5.117,31.681],[-6.482,31.061],[-10.017,32.372]])tree(u,v,'tree',4.1+rng()*1.962)
  ribbon(s,[[5.481,27],[20.693,27]],3.907,albero,M.dirt,.013)
  for(const v of [24.485,29.652])for(const x of [8.463,13.418,17.92]){
    if(!city.collision(...p(x,v),.286))baliza(s,x,v)
  }
  rotulo(s)
  panel(s,3.967,-2.817,giro,'LAS PARATAS','ALBERCAS Y RIEGO')
  // Apoyos de los antiguos emparrados recuperados en los jardines.
  for(let i=0;i<2;i++)for(let j=0;j<7;j++){
    const u=-16.416-1.998*j,v=-43.765-2.009*i,y=h(u,v)
    if(city.collision(...p(u,v),.62))continue
    m.post(u,y-.203,v,.629,.34,tint(0xb7af95,.877+rng()*.213),M.stone,4,.216)
    m.post(u,y+.426,v,.014,.075,0x6f5844,M.metal,6)
    s.prop(u,v,.241,.453)
  }
}

function talud(s){
  const {m,h,rng,tree}=s
  for(let j=0;j<55;j++){
    const u=(rng()-.5)*8.252,z=rng()*76.23-38.613
    if(Math.abs(z+3.81-.52*u)<3.269 || z< -36.271 || z>25.489)continue
    const y=h(u,z)
    m.ellipsoid(u,y+.151,z,.877,.529,.775,tint(0x697044,.695+rng()*.498),M.grass,6,3)
    esparto(m,u+.578,h(u+.578,z)-.06,z,.607+rng()*.73,rng)
  }
  for(const [u,v] of [[-1.834,-33.818],[2.15,-29.616],[.628,-20.71],[1.742,14.321],[-4.16,19.571]])
    tree(u,v,'tree',3.611+rng()*.893)
}

function gacelas(s){
  const {m,h,rng,tree,p,city}=s
  for(let i=0;i<20;i++){
    const u=-75.863+i*7.61,v=6.126+u*.049
    const q=city.net.surface(...p(u,v),1.318)
    if(q || city.collision(...p(u,v),1.116))continue
    if(i%3===0)tree(u,v,'tree',3.575+1.092*rng())
    else if(i%2===0)baliza(s,u,v-.618)
    for(let j=0;j<4;j++){
      const x=u+1.655*rng(),z=v+.713*rng()
      esparto(m,x,h(x,z)-.086,z,.652+rng()*.488,rng)
    }
  }
  for(const x of [-12.512,15.863,41.211,64.923])tree(x,4.354+x*.048,'bench',.937,.053)
  panel(s,-69.035,2.245,Math.PI,'PASEO DE LAS GACELAS','MURALLA DE JAYRÁN')
}

export function* diqueHoya(world){
  const sitio=(u,v,f,r)=>forecourt(world,[...enHoya(u,v),ejeHoya[2]],f,r,379)
  sitio(185,-21,dique,58)
  yield
  sitio(174.411,-21,talud,42)
  sitio(103,1.35,gacelas,83)
}
