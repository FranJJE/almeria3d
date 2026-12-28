import { masonry } from './architecture.js'
import { forecourt } from './forecourt.js'
import { maceta } from './levante-arquitectura.js'
import { letters } from './lettering.js'
import { pose } from './math.js'
import { M, tint } from './mesh.js'

// El mismo vano para el paso, los sillares de las jambas y el intradós.
// El extradós gana más altura que el intradós sobre la clave.
const vano=1.86, arranque=4.364, fondo=.484
const hierro=0x323535, mortero=0xded1b7, piedra=0xc6ab88
const cima=t=>5.591-.439*t*t
const curva=(t,z)=>[vano*t,arranque+.194*(1-t*t),z]
const lomo=(t,z)=>[2.767*t,cima(t),z]

function arco(m,rng){
  const n=11
  for(let i=0;i<n;i++){
    const l=i*2/n-1,r=(i+1)*2/n-1
    const c=tint(piedra,.936+rng()*.138)
    for(const s of [-1,1]){
      const z=s*fondo
      m.quad(curva(l,z),curva(r,z),lomo(r,z),lomo(l,z),c,M.plaster,[0,0,.563,1],[0,0,s])
      const a=l+.005,b=s*(fondo+.006)
      m.quad(curva(l,b),curva(a,b),lomo(a,b),lomo(l,b),mortero,M.plaster)
      const borde=t=>[2.767*t,cima(t)-.069,b]
      m.quad(borde(l),borde(r),lomo(r,b),lomo(l,b),mortero,M.plaster)
    }
    m.quad(curva(l,-fondo),curva(r,-fondo),curva(r,fondo),curva(l,fondo),tint(c,.87),M.plaster)
    m.quad(lomo(l,fondo),lomo(r,fondo),lomo(r,-fondo),lomo(l,-fondo),mortero,M.plaster)
  }
}

function jamba(m,rng,s,ancho,alto){
  const fin=2.767, eje=(vano+fin)*.5
  const w=fin-vano
  m.box(s*eje,1.875,0,w-.016,5.04,.91,mortero,M.plaster)
  const juntas=[-.512,.506,1.083,1.784,2.536,3.072,3.746,arranque]
  for(let i=1;i<juntas.length;i++){
    const y=juntas[i-1],h=juntas[i]-y,x=w+(rng()-.5)*.045
    m.box(s*(vano+x*.5),y+h/2,0,x,h-.019,.976+rng()*.021,
      tint(piedra,(i<3?.847:.964)+rng()*.144),M.plaster)
  }
  // Las enjutas llegan a la tapia en una curva cóncava.
  const a=s*fin,b=s*ancho
  const h=t=>alto+(cima(1)-alto)*(1-t)**2
  masonry(m,(a+b)*.5,-.553,0,ancho-fin,alto+.55,.867,0xd4b79a,M.stone,4.87)
  for(const z of [-.459,.459]){
    const base=arranque-.031
    m.tri([s*vano,base,z],[a,base,z],lomo(s,z),piedra,M.plaster,[0,0,Math.sign(z)])
  }
  for(let j=0;j<7;j++){
    const p=j/7,q=(j+1)/7
    const top=(t,z)=>[a+(b-a)*t,h(t),z]
    for(const z of [-.425,.425]){
      m.quad([a+(b-a)*p,alto-.026,z],[a+(b-a)*q,alto-.026,z],top(q,z),top(p,z),
        0xd7bba2,M.stone,[p*.462,0,q*.462,1-(p+q)*.5],[0,0,Math.sign(z)])
    }
    m.quad(top(p,-.45),top(p,.45),top(q,.45),top(q,-.45),mortero,M.plaster)
    m.tube(top(p,.438),top(q,.438),.041,.041,mortero,M.plaster,5)
  }
}

function azulejo(m){
  const tinta=0x183f69
  m.box(0,0,0,.746,.431,.046,tinta,M.marble)
  m.box(0,0,.018,.717,.405,.027,0xfffcf4,M.marble)
  letters(m,'PLAZA',[.061,.124,.039],[1,0],.527,.125,tinta)
  letters(m,'DEL',[.061,.037,.039],[1,0],.497,.084,tinta)
  letters(m,'DIEZMO',[0,-.093,.039],[1,0],.668,.201,tinta)
  m.box(-.25,.085,.039,.096,.112,.006,0xa35649,M.plaster)
  m.box(-.25,.085,.046,.017,.106,.007,0xf6eae2,M.plaster)
  m.box(-.25,.085,.047,.09,.019,.007,0xf6eae2,M.plaster)
}

function farol({city,p,y,m}){
  const z=-.137
  m.post(0,4.242,z,.341,.015,hierro,M.metal)
  m.post(0,4.265,z,.148,.26,hierro,M.metal,6,.067)
  m.post(0,3.938,z,.339,.126,0xffdea5,M.lamp,6,.219)
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3,c=Math.cos(a),s=Math.sin(a)
    m.tube([.147*c,3.911,z+.147*s],[.25*c,4.272,z+.25*s],.017,.017,hierro,M.metal,4)
  }
  m.post(0,3.88,z,.058,.061,hierro,M.metal,6,.177)
  m.post(0,4.229,z,.042,.261,hierro,M.metal,6)
  city.fixture(p(0,z),y+4.09,1.124)
  for(const s of [-1,1]){
    for(const i of [0,1]){
      const ini=[2.728*s,5.038+i*.12,.415]
      const fin=[s*4.202,4.106+i*.067,-1.232]
      const medio=[s*3.49,4.33+i*.123,-.373]
      m.tube(ini,medio,.015,.015,hierro,M.rubber,4)
      m.tube(medio,fin,.015,.015,hierro,M.rubber,4)
    }
  }
}

export function portadaDiezmo(world,origen){
  forecourt(world,origen,site=>{
    const {m,rect,soffit,at,prop,rng,city}=site
    const real=city.survey
    for(const s of [-1,1]){
      const ancho=real?(s<0?5.779:4.513):4.021
      rect(s*(ancho+vano)/2,0,ancho-vano,.979,5.12)
      jamba(m,rng,s,ancho,real?3.523:4.199)
    }
    soffit(0,0,2*vano,.974,arranque)
    soffit(0,-.14,.47,.47,3.878)
    arco(m,rng)
    farol(site)
    m.at(pose(2.347,3.084,.514),()=>azulejo(m))
    for(const [u,v,r] of [[2.841,.858,.254],[-2.542,.776,.217],[2.233,-.888,.208],[-2.448,-1.155,.171]]){
      prop(u,v,r,r*2)
      at(u,v,0,()=>{
        maceta(m,0,.037,0,r,0xba2445)
        if(u>0 && v>0){
          m.post(0,-.059,0,.428,.234,0x236eab,M.metal,13,.28)
          m.post(0,.35,0,.047,.275,0x5291b4,M.metal,13)
          m.post(0,.387,0,.624,.038,0x79533c,M.bark)
          for(let j=0;j<9;j++){
            const t=j*2.39
            m.ellipsoid(.153*Math.cos(t),.714+j*.057,.142*Math.sin(t),.188,.255,.226,j%2?0x5d7937:0x728a47,M.grass,6,3)
          }
        }
      })
    }
  },10,438)
}
