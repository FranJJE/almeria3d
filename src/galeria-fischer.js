import { forecourt } from './forecourt.js'
import { frente } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { panel } from './viviendas.js'

const cal=0xfff8ec,piedra=0xe0c7a6,sombra=0xb08a62,base=0xbca482,moldura=0xc39c73
const altura=2.087,ancho=3.12,fondo=3.255

// La balaustrada del mirador forma pequeños abanicos calados. Se dibujan
// las varillas en el plano del peto y sólo los apoyos tienen bulto.
function antepecho(m,x,y,z,w,detalle){
  m.box(x,y+.073,z,w,.146,.204,piedra,M.marble)
  m.box(x,y+.892,z,w,.127,.237,piedra,M.marble)
  const n=Math.max(1,Math.round(w/2.754))
  for(let i=0;i<=n;i++){
    const u=x+w*(i/n-.5)
    m.box(u,y+.441,z,.195,.912,.243,base,M.marble)
    if(detalle)m.box(u,y+.948,z,.267,.095,.284,cal,M.marble)
    if(!i)continue
    const l=w/n-.183,c=u-w/n/2
    if(!detalle){panel(m,c,y+.135,z,l,.704,piedra,M.rail,[0,0,l,1]);continue}
    const k=Math.round(l/.231)
    for(let j=0;j<k;j++){
      const a=c+l*((j+.5)/k-.5),h=c+(a-c)*.612
      m.quad([h-.063,y+.122,z],[h+.063,y+.122,z],[a+.046,y+.84,z],[a-.046,y+.84,z],piedra,M.marble)
    }
  }
}

function roseton(m,x,y,z){
  m.post(x,y-.054,z,.057,.167,sombra,M.marble,8)
  for(let j=0;j<8;j++){
    const a=j*Math.PI/4
    m.at(pose(x,y,z,a),()=>m.box(0,-.026,.251,.086,.041,.219,moldura,M.marble))
  }
}

export function galeria(m,w,detalle){
  const y=altura,z=fondo-.206
  m.box(0,.271,fondo/2,w,3.546,fondo,0xc3ac91,M.ashlar)
  m.box(0,y-.081,fondo/2,w+.17,.164,fondo+.14,piedra,M.marble)
  m.floor(0,y+.004,fondo/2,w-.059,fondo-.046,0xe6c7ae,M.tile)
  m.box(0,5.811,fondo/2,w+.188,.312,fondo+.217,cal)
  m.box(0,5.683,fondo/2,w+.322,.125,fondo+.362,moldura,M.marble)
  m.box(0,6.014,fondo/2,w+.327,.179,fondo+.337,piedra,M.marble)
  for(const s of [-1,1]){
    for(const x of [s*(w*.5-.183),s*2.091]){
      m.box(x,2.553,z,.398,.961,.377,piedra,M.marble)
      m.box(x,3.044,z,.479,.106,.428,moldura,M.marble)
      m.post(x,3.088,z,2.423,.111,piedra,M.marble,detalle?10:6,.089)
      m.box(x,5.538,z,.322,.18,.319,piedra,M.marble)
      if(detalle){
        m.post(x,3.094,z,.143,.177,piedra,M.marble,8,.117)
        m.post(x,5.313,z,.146,.113,sombra,M.marble,8,.195)
        m.box(x,2.574,z+.199,.257,.584,.029,moldura,M.marble)
      }
    }
    const l=w/2-ancho/2-.157,centro=s*(ancho/2+l/2)
    antepecho(m,centro,y,z,l,detalle)
    panel(m,centro,.309,fondo+.025,1.562,.946,0x423b32)
    panel(m,centro,.309,fondo+.041,1.562,.946,0x25231f,M.rail)
    m.at(pose(s*(w/2-.141),0,z/2,Math.PI/2),()=>{
      antepecho(m,0,y,0,z,detalle)
      antepecho(m,0,6.093,0,z,detalle)
    })
  }
  antepecho(m,0,6.093,z+.155,w-.248,detalle)
  if(detalle){
    for(let i=-1;i<=1;i++){
      const x=i*3.94
      m.box(x,5.618,1.609,3.8,.047,2.793,moldura,M.marble)
      m.box(x,5.598,1.609,3.637,.047,2.641,cal)
      roseton(m,x,5.571,1.609)
    }
    for(let i=0;i<36;i++)m.box((i-17.5)*w/36,5.843,fondo+.13,.103,.119,.09,sombra,M.marble)
  }
}

// El suelo del mirador pertenece al edificio. La escalera se replantea
// desde el último peldaño hacia el jardín para absorber su pendiente.
export function escaleraGaleria(world,b){
  const {x,z,yaw,w}=frente(b.points,14)
  const alto=world.city.land.base(b.cx,b.cz)+altura
  forecourt(world,[x,z,yaw],s=>{
    const {m,a,p,y,h,city,rect,soffit,tree,patch}=s
    const nivel=alto-y
    city.addStep(...p(0,fondo/2),w,fondo+.02,a,alto)
    soffit(0,fondo/2,w,fondo,nivel+3.478)
    const fin=8.517,bajo=h(0,fin)-.036,n=Math.ceil((nivel-bajo)/.177)
    const d=(fin-fondo)/n,salto=(nivel-bajo)/n
    for(let i=0;i<n;i++){
      const v=fondo+(i+.5)*d,cota=nivel-salto*(i+1)
      m.box(0,cota-1.544,v,ancho,3.016,d+.002,base,M.ashlar)
      m.box(0,cota-.031,v,ancho+.025,.062,d+.023,piedra,M.marble)
      city.addStep(...p(0,v),ancho,d+.002,a,y+cota)
    }
    const apoyo=(x,v,cota)=>{
      m.box(x,cota+.404,v,.264,.931,.274,piedra,M.marble)
      m.box(x,cota+.908,v,.347,.134,.346,moldura,M.marble)
      m.post(x,cota+.97,v,.198,.081,piedra,M.marble,8,.164)
      m.box(x,cota+1.191,v,.276,.082,.296,piedra,M.marble)
    }
    for(const lado of [-1,1]){
      const x=lado*ancho/2,l=w/2-ancho/2
      rect(lado*(ancho/2+l/2),fondo-.158,l,.351,3.25)
      rect(lado*(w/2-.153),fondo/2,.317,fondo,3.25)
      rect(x,(fin+fondo)/2,.217,fin-fondo+.337,nivel+1)
      for(const i of [0,.5,1])apoyo(x,fondo+(fin-fondo)*i,nivel-(nivel-bajo)*i)
      for(let j=0;j<n;j++){
        const z=fondo+(j+.5)*d,cota=nivel-salto*(j+.5)
        m.box(x,cota-.352,z,.213,.844,d+.021,base,M.marble)
        m.post(x,cota+.053,z,.38,.081,piedra,M.marble,6,.053)
        m.post(x,cota+.427,z,.329,.046,piedra,M.marble,6,.073)
      }
      m.tube([x,nivel+.78,fondo],[x,bajo+.78,fin],.098,.097,piedra,M.marble,8)
      for(const v of [10.929,15.218])tree(lado*5.438,v,'palm',lado<0?9.467:11.386)
      tree(lado*10.622,8.278,'tree',8.449)
      patch(lado*5.596,13.47,5.415,7.931,0x77873e,M.grass,-.042)
    }
    patch(0,13.276,5.751,9.561,0xe7d2af,M.paving,-.048)
  },24,243)
}
