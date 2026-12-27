import { arcadeTop } from './architecture.js'
import { letters } from './lettering.js'
import { arco, paño } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M, tint } from './mesh.js'

const piedra=0xdeb98e,labra=0xf2d6ad,rosa=0xd4ac94,barro=0xd0967a
const hierro=0x383c3e,acero=0x9ca5a5,vidrio=0x354550
const pi=Math.PI

export function copa(m,x,y,z,grande=false){
  const k=grande?1.31:.887
  m.box(x,y+.159,z,.71*k,.318,.71*k,piedra,M.ashlar)
  m.box(x,y+.33,z,.765*k,.087,.765*k,labra,M.marble)
  m.at(pose(x,y+.371,z),()=>{
    m.loft([[0,.19],[.075,.222],[.186,.104],[.25,.148],[.591,.317],[.732,.267],[.77,.342],[.853,.342]]
      .map(([h,r])=>[h*k,r*k,r*k]),labra,M.plaster,10)
    if(!grande)return
    m.ellipsoid(0,.852*k,0,.309,.216,.309,piedra,M.plaster,8,4)
    for(const s of [-1,1]){
      m.tube([s*.264,.514,0],[s*.498,.843,0],.053,.066,piedra,M.plaster,5)
      m.ellipsoid(s*.47,.864,0,.124,.139,.125,labra,M.plaster,6,3)
    }
  })
}

function fronton(m,ancho,y,alto,z,d){
  const a=[-ancho,y,z],b=[ancho,y,z],c=[0,y+alto,z]
  m.tri(a,b,c,piedra,M.plaster)
  m.tri([ancho,y,z-d],[-ancho,y,z-d],[0,y+alto,z-d],piedra,M.plaster)
  const k=ancho>2?1:.56
  for(const s of [-1,1]){
    const x=ancho*s
    m.quad([x,y,z],[0,y+alto,z],[0,y+alto,z-d],[x,y,z-d],piedra,M.marble)
    for(const [h,r,t] of [[0,.178,.133],[.166,.088,.081],[-.313,.082,.062]]){
      const v=z+t*k,u=y+h*k
      m.tube([x,u,v],[0,u+alto,v],r*k,r*k,h?labra:piedra,M.marble,6)
    }
  }
}

// Rejilla de ventilación del semisótano, con dintel rebajado.
export function rejaMercado(m,x,z,w){
  paño(m,x,.344,z,w,.655,0x242729,M.metal)
  for(let i=0;i<8;i++){
    const p=j=>[x+(j/8-.5)*w,.659+.228*Math.sin(j*pi/8),z]
    m.tri([x,.32,z],p(i+1),p(i),hierro,M.metal)
    m.tube(p(i),p(i+1),.056,.056,rosa,M.ashlar,4,false)
    const v=p(i+.5)
    m.box(v[0],v[1]/2,z+.031,.038,v[1],.049,0x595c5c,M.metal)
  }
  m.box(x,.359,z+.038,w,.06,.052,hierro,M.metal)
}

export function vanoPortada(m,w){
  const r=Math.min(w*.304,1.129)
  m.box(0,3.911,-.502,w,8.782,1,barro,M.brick)
  m.box(0,.441,.051,w,1.931,.267,rosa,M.ashlar)
  for(const [h,altura,d] of [[1.394,.123,.36],[7.141,.249,.473],[7.377,.119,.527],[8.161,.264,.654],[8.333,.131,.772]])
    m.box(0,h,.045,w,altura,d,piedra,M.ashlar)
  rejaMercado(m,0,.197,r*2.166)
  m.box(0,3.708,.079,2*r,3.966,.208,hierro,M.metal)
  for(const s of [-1,1]){
    m.box(s*(w/2-.222),4.346,.057,.424,5.878,.346,piedra,M.ashlar)
    m.box(s*r*.485,3.583,.194,r*.88,3.335,.066,vidrio,M.glass)
    m.box(s*r*.485,5.416,.201,r*.88,.182,.087,acero,M.window)
    m.box(s*(r+.166),3.794,.214,.307,4.157,.316,piedra,M.marble)
    for(const h of [1.777,5.293,5.617])m.box(s*(r+.166),h,.259,.452,.157,.451,labra,M.marble)
    m.box(s*(w/2-.223),7.691,.179,.269,.473,.346,labra,M.marble)
  }
  m.box(0,1.737,.223,2*r+.824,.197,.463,labra,M.marble)
  for(let i=-6;i<=6;i++)m.box(i*r/6,2.351,.328,.04,1.047,.048,hierro,M.metal)
  for(const h of [1.909,2.666,2.832])m.box(0,h,.328,2*r+.126,.073,.105,hierro,M.metal)
  for(let j=0;j<9;j++){
    const t=j/9
    m.box(0,5.627+t*r,.195,2*r*Math.sqrt(1-t*t),r/9+.008,.069,j%2?0x686966:0x434d54,M.metal)
  }
  arco(m,0,5.637,.307,r,.267,piedra,15)
  fronton(m,r+.575,5.876,r*.979,.351,.32)
}

function alas(m){
  for(const s of [-1,1]){
    for(const x of [7.373,13.145])m.at(pose(s*x,0,.791),()=>vanoPortada(m,5.772))
    m.box(s*10.258,4.268,.963,2.238,5.591,.232,0xf2e5d6,M.plaster)
    for(const x of [4.951,12.531,15.688])copa(m,x*s,8.394,.66)
  }
}

// Abanico y cenefa de la reja original. La hoja corredera deja libre
// el paso bajo el letrero y la marquesina de lamas metálicas.
function cancela(m){
  const y=7.216,r=3.011
  const p=(a,d,z)=>[d*Math.cos(a),y+d*Math.sin(a),z]
  const barra=(a,b,t=.028)=>m.tube(a,b,t,t,hierro,M.metal,4,false)
  for(let i=0;i<30;i++){
    const a=pi*i/30,b=pi*(i+1)/30
    m.tri([0,y,.251],p(a,r,.251),p(b,r,.251),0x6a6862,M.window)
    for(const d of [.582,2.325,2.653,2.96])barra(p(a,d,.371),p(b,d,.371))
    if(i%2)continue
    barra(p(a,.568,.399),p(a,2.697,.399),.021)
    barra(p(a,2.941,.398),p(b,2.628,.398))
    barra(p(b,2.628,.398),p(b+pi/30,2.941,.398))
    m.ellipsoid(...p(b,2.477,.426),.094,.088,.027,acero,M.metal,6,3)
  }
  m.box(0,5.704,.195,6.033,3.109,.26,0x928779,M.metal)
  for(const h of [7.23,7.103,6.824])m.box(0,h,.399,6.04,.061,.099,hierro,M.metal)
  for(let i=-7;i<=7;i++){
    const x=i*.378
    barra([x-.19,6.817,.418],[x+.19,7.106,.418],.019)
    barra([x+.19,6.817,.418],[x-.19,7.106,.418],.019)
  }
  for(const s of [-1,1]){
    m.box(s*2.847,3.472,-.183,.383,6.857,.158,hierro,M.glass)
    for(const u of [2.713,2.87,3.035])m.box(u*s,3.483,.125,.043,6.888,.563,hierro,M.metal)
    for(let i=0;i<8;i++)for(const d of [-1,1])
      barra([s*2.873+d*.145,.767+i*.8,.422],[s*2.873-d*.145,1.439+i*.8,.422],.019)
    for(const x of [2.536,2.918])m.box(x*s,2.418,-.472,.075,3.824,.092,acero,M.metal)
    m.box(2.726*s,2.411,-.494,.321,3.782,.045,0x34414b,M.glass)
    barra([s*2.921,5.039,.396],[s*2.958,4.025,2.341],.031)
  }
  letters(m,'MERCADO CENTRAL',[.035,4.846,.342],[1,0],5.143,.758,0x544235)
  letters(m,'MERCADO CENTRAL',[0,4.884,.359],[1,0],5.143,.758,0x211e1d)
  for(let j=-10;j<=10;j++){
    const x=j*.289
    m.tube([x,4.492,.328],[x,4.083,2.388],.048,.048,acero,M.metal,4)
  }
  for(let i=1;i<=5;i++)m.box(0,4.492-.068*i,.328+.343*i,6.012,.059,.066,acero,M.metal)
  m.box(0,4.064,2.388,6.083,.112,.129,acero,M.metal)
  m.box(0,4.383,.397,5.915,.095,.134,0xffeed9,M.lamp)
  m.box(0,4.188,-.291,6.019,.151,.504,hierro,M.metal)
}

export function portadaMercado(m){
  alas(m)
  cancela(m)
  arcadeTop(m,0,7.216,.79,3.013,10.971,1.453,.411,piedra,labra,28)
  fronton(m,3.069,10.953,1.885,.918,1.877)
  for(const s of [-1,1]){
    const x=s*3.771
    m.box(x,5.223,.012,1.527,11.488,1.823,piedra,M.ashlar)
    for(let i=0;i<8;i++){
      const h=1.168+i*.739
      m.box(x,h,.941,1.468,.705,.352,tint(piedra,i%2?1:.965),M.ashlar)
    }
    m.box(x,.379,.956,1.489,.919,.346,rosa,M.marble)
    m.box(x,1.523,1.147,.294,.424,.04,0xfff6de,M.plaster)
    m.box(x,1.488,1.179,.243,.107,.041,0xc05845,M.plaster)
    m.box(x,6.21,1.144,.497,.766,.168,labra,M.marble)
    m.box(x,6.185,1.235,.397,.578,.045,piedra,M.ashlar)
    for(const h of [5.899,6.514])m.box(x,h,1.242,.532,.078,.164,labra,M.marble)
    m.box(x,8.897,.927,1.161,2.897,.184,barro,M.brick)
    for(const k of [-1,1]){
      const u=x+k*.517
      m.box(u,8.865,.963,.321,2.986,.389,piedra,M.marble)
      m.box(u,10.193,1.005,.412,.397,.443,labra,M.marble)
      m.tube([u,10.197,1.236],[u,10.197,1.335],.174,.158,rosa,M.ashlar,10)
      m.tube([u,10.197,1.339],[u,10.197,1.386],.097,.084,labra,M.marble,8)
      m.box(u,7.618,1.175,.372,.128,.087,labra,M.marble)
    }
    for(let i=-1;i<=1;i++)m.ellipsoid(x+i*.199,10.251,1.136,.09,.175,.094,labra,M.marble,6,3)
    for(const h of [5.671,7.074,7.306,10.411,10.671,10.965])
      m.box(x,h,.284,h<6?1.533:1.824,h===10.671?.287:.169,1.982,h===10.671?piedra:labra,M.marble)
    copa(m,x,11.034,.456,true)
  }
  m.box(0,12.946,0,1.407,.311,1.839,piedra,M.marble)
}
