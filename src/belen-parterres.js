import { forecourt } from './forecourt.js'
import { giroRambla, rambla } from './ejes-centro.js'
import { M, UP } from './mesh.js'
import { paving, ribbon, surface } from './suelo.js'
import { along, distance, mix } from './math.js'

const granito=0xc5af98,blanco=0xfff3dd,rojo=0xc72534,hoja=0x45672e
const nivel=.078

function arriate(site,contorno,color){
  paving(site,contorno,color,M.grass,nivel,2.13,[],.933)
  ribbon(site,contorno,.177,granito,M.marble,-.079,true,.251)
  surface(site,contorno,nivel)
}

function flor({m,rng},x,y,z,c,r){
  const a=rng()*Math.PI,dx=r*Math.cos(a),dz=r*Math.sin(a)
  const punto=(u,v,t)=>[x+dx*u-dz*v,y+r*t,z+dz*u+dx*v]
  for(const s of [-1,1]){
    m.quad(punto(.012,0,.032),punto(.3*s,.64*s,.531),punto(s,0,.72),
      punto(.513*s,-.525*s,.456),c,M.plaster,undefined,UP)
    m.tri(punto(.362,s*.172,.12),punto(.042,s,.49),punto(-.399,.366*s,.251),c,M.plaster,UP)
  }
}

// La hilera blanca acompaña el agua. La mancha roja y los macizos
// de ciclámenes cierran la punta mirando hacia La Salle.
function hilera(site,a,b,w,color){
  const {m,h,rng}=site
  const n=Math.ceil(distance(a,b)/.499)
  for(let i=0;i<n;i++){
    const [x,z]=along(a,b,(i+.5)/n)
    const y=h(x,z)+nivel+.062,r=.079+rng()*.06
    m.ellipsoid(x,y,z,w*.545,r,.378+(w-.5)*.17,i%3?hoja:0x547942,M.grass,7,4)
    for(let k=0;k<7;k++){
      const u=x+w*(rng()-.5)*.88,v=z+(rng()-.5)*.588
      flor(site,u,y+r*(.699+rng()*.341),v,k%6?color:0xf5c1a8,.082+.061*rng())
    }
  }
}

function copa(site,x,z,i){
  const {m,h,rng}=site
  const y=h(x,z)+nivel,r=.841+.098*rng()
  m.tube([x,y-.087,z],[x+.04,y+.997,z],.081,.047,0x765844,M.bark,8)
  for(const s of [-1,1])m.tube([x,y+.363,z],[x+.314*s,y+.861,z+.108*s],.042,.024,0x71533d,M.bark,6)
  m.ellipsoid(x,y+1.069,z,r,.672,r,i%2?0x507038:0x486734,M.grass,12,8)
  for(let k=0;k<8;k++){
    const a=2*Math.PI*k/8
    m.ellipsoid(x+Math.cos(a)*r*.744,y+1.032+.064*rng(),z+Math.sin(a)*r*.753,
      .269,.293,.277,k%3?0x567838:0x5c803d,M.grass,6,4)
  }
  site.rect(x,z,.351,.351,1.677)
}

function palmeras(site){
  for(const s of [-1,1]){
    const forma=[[2.669,-10.711],[7.38,-10.711],[7.38,10.719],[2.669,10.719]]
    arriate(site,forma.map(([x,z])=>[s*x,z]),0x719044)
    hilera(site,[s*7.016,-10.371],[s*7.016,10.372],.468,blanco)
    // Se conservan las palmeras georreferenciadas en las dos bandas.
    for(const z of [-8.379,-3.001,2.369,7.731]){
      const x=s>0?4.915:-5.05
      const ring=Array.from({length:11},(_,i)=>[x+.528*Math.sin(i*.5712),z+.528*Math.cos(i*.5712)])
      paving(site,ring,0x68513b,M.dirt,nivel+.02,1.46,[],.671)
      ribbon(site,ring,.058,0x95816f,M.granito,nivel+.043,true)
    }
  }
}

function punta(site){
  // Origen en el centro del estanque bajo. El bordillo no prosigue
  // en ángulo recto al sur, se cierra con la misma flecha que la pila.
  const mitad=[[2.949,14.211],[4.677,14.211],[4.677,-14.213],[7.439,-14.213],[7.439,15.557]]
  const forma=[[0,16.986],...mitad,[0,20.024],...mitad.toReversed().map(([x,z])=>[-x,z])]
  arriate(site,forma,0x5e733f)
  for(const s of [-1,1]){
    hilera(site,[5.017*s,-13.795],[5.017*s,14.583],.576,blanco)
    hilera(site,[6.838*s,-13.766],[6.838*s,15.39],.743,blanco)
    for(const [i,z] of [-10.968,-2.433,6.295,13.417].entries())copa(site,5.965*s,z,i)
    for(let i=0;i<9;i++){
      const x=.367+i*.769,v=19.391-x*.601
      const base=Math.max(14.68,17.549-x*.932)
      const filas=Math.ceil((v-base)/.531)
      for(let k=0;k<=filas;k++){
        const z=mix(base,v,k/filas)
        hilera(site,[x*s,z-.212],[x*s,z+.212],.848,i<=2 && k>=filas-1?rojo:blanco)
      }
    }
  }
}

export function* parterresBelen(world){
  forecourt(world,[...rambla(0,-114),giroRambla],palmeras,15,205)
  yield
  forecourt(world,[...rambla(0,-88),giroRambla],punta,23,201)
  yield
}
