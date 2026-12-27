import { M } from './mesh.js'
import { along, offset, pose } from './math.js'
import { contorno, frente, paño, parcela } from './levante-arquitectura.js'
import { forecourt } from './forecourt.js'
import { plant } from './landscape.js'

const salmón=[0xe6a57d,0xdb9876,0xeab392,0xe6a882]
const reja=0x59483c

function hueco(m,x,y,w,h,detalle,ciego){
  paño(m,x,y,.021,w+.153,h+.161,0xb07454)
  paño(m,x,y,.042,w,h,ciego?0xd4b89d:0x49515a,ciego?M.shutter:M.window,[0,0,w,h])
  if(!detalle)return
  paño(m,x,y+h/2-.078,.053,w+.104,.196,0xb49478)
  if(!ciego)m.box(x,y,.063,.029,h,.051,0x76513a,M.metal)
  const n=Math.ceil((h-.206)/.172)
  for(let i=0;i<n;i++)paño(m,x,y-h/2+.088+.167*i,.098,w+.063,.019,reja,M.metal)
  for(const s of [-1,1])paño(m,x+s*(w/2-.056),y,.101,.027,h,reja,M.metal)
}

// Dos plantas, portal retranqueado entre paños lisos, persiana beige y
// reja a ras de la calle. Sobre cada portal hay un pequeño patio abierto.
function vivienda(m,w,i,detalle){
  const signo=i%2?1:-1
  const p=signo*w*.185
  paño(m,0,.048,.014,w-.017,1.094,i%4?0xdbd1be:0xa36147,M.ashlar,[0,0,w/4.55,.411])
  hueco(m,-p,1.596,1.954,1.532,detalle,i%3===0)
  hueco(m,-p,4.234,.986,1.776,detalle,i%3===1)
  paño(m,p,1.281,.049,1.331,2.569,0x443832)
  paño(m,p,1.189,.068,1.112,2.23,i%4?0x694736:0x49534c,M.metal)
  paño(m,p,4.038,.017,1.922,1.87,0x8c5b45)
  paño(m,p,4.113,.037,1.62,1.632,0x544341,M.window)
  m.box(p,3.376,.056,2.118,.857,.162,salmón[(i+2)%4],M.plaster,false)
  m.box(p,3.826,.058,2.161,.049,.186,0xf1dcc2,M.marble,false)
  if(!detalle)return
  for(const y of [2.209,2.418])paño(m,p,y,.084,1.138,.029,reja)
  m.box(p,.133,.141,1.393,.297,.321,0xcdbca8,M.marble,false)
  m.box(p+.321,1.241,.107,.041,.33,.083,0xbaa98c,M.metal)
  m.box(.12,3.178,.169,.689,.47,.322,0xe0d4bc,M.metal,false)
  paño(m,.059,3.184,.338,.468,.376,0x887f73,M.rejilla,[0,0,9,7])
  m.box(w/2-.093,3.109,.061,.061,6.38,.074,0xe7d2bd,M.metal,false)
  paño(m,p-signo*.887,1.484,.068,.282,.197,0xf0dfc9)
}

function recorte(ring,k,t,s){
  const puntos=[]
  let prev=ring.at(-1)
  for(const q of ring){
    const a=s*(prev[k]-t),b=s*(q[k]-t)
    if(a*b<0)puntos.push(along(prev,q,a/(a-b)))
    if(b>=0)puntos.push(q)
    prev=q
  }
  return puntos
}

// Las dos crujías de cada manzana dan a calles de cotas distintas.
// Cortar la planta por medianeras permite escalonar las azoteas sin
// alterar la parcela que usa el motor para los choques.
function manzana(m,b,city,detalle){
  const oeste=b.cx< -310
  const p=contorno(b),este=oeste?3:4,poniente=oeste?9:8
  const {x,z,yaw}=frente(p,este)
  const local=p.map(([u,v])=>offset([0,0],u-x,v-z,-yaw))
  const altura=(u,v)=>city.land.base(...offset([x,z],u,v,yaw))
  m.at(pose(x,0,z,yaw),()=>{
    for(const signo of [-1,1]){
      const f=signo===1?este:poniente,n=signo===1?9:7
      const L=local[f],R=local[f+1]
      const bloque=recorte(local,1,oeste?-7.108:-6.525,signo)
      const borde=([u,v])=>Math.abs((u-L[0])*(R[1]-L[1])/(R[0]-L[0])+L[1]-v)<.007
      const cortes=Array.from({length:n+1},(_,i)=>along(L,R,i/n))
      for(let j=0;j<n;j++){
        const [u,v]=along(cortes[j],cortes[j+1],.5)
        const y=altura(u,v+signo*.61),h=y+6.242
        let poligono=bloque
        if(j)poligono=recorte(poligono,0,cortes[j][0],signo)
        if(j<n-1)poligono=recorte(poligono,0,cortes[j+1][0],-signo)
        m.polygon(poligono,h,0xcab9a4,M.plaster)
        for(let i=0;i<poligono.length;i++){
          const {x,z,yaw,w}=frente(poligono,i)
          if(w<.028)continue
          const a=poligono[i],b=poligono[(i+1)%poligono.length]
          const bajo=Math.min(y,altura(...a),altura(...b))-1.355
          const principal=borde(a)&&borde(b)
          m.at(pose(x,y,z,yaw),()=>{
            paño(m,0,(h+bajo)/2-y,0,w,h-bajo,salmón[j%4])
            if(principal){
              vivienda(m,w,j,detalle)
              m.box(0,6.261,-.103,w,.123,.193,0xf2ddca,M.plaster,false)
            }else if(w>3.1 && Math.abs(a[0]-b[0])<.56 && Math.abs(x)>26.386){
              hueco(m,.036,4.361,1.291,1.214,detalle,false)
              if(x< -26.91 && w>4.1){
                hueco(m,-.151,1.592,1.852,1.347,detalle,false)
                m.box(0,3.126,.243,w*.815,.139,.589,0xe9d0b6,M.marble)
                m.box(0,3.979,.476,w*.815,.078,.147,0xfcf2db,M.marble)
                for(let k=-6;k<=6;k++)m.box(k*w*.0643,3.55,.47,.093,.847,.108,0xf2e5d7,M.plaster,false)
              }
            }
          })
        }
      }
    }
  })
  return true
}

export function caminoSanCristobal(world){
  const {city}=world
  for(const [x,z,n] of [[-317.89,-256.17,16],[-300,-252.91,10]]){
    const b=parcela(city,x,z,'')
    if(b?.points.length===n)b.modelo=manzana
  }
  plant(city,-323.76,-224.2,'tree',9.386)
  plant(city,-309.472,-221.518,'palm',6.118)
  // Tres hileras en el bucle cartografiado. Se dejan libres las
  // curvas, los dos accesos al camino y la senda desde las escaleras.
  forecourt(world,[-315.12,-207.41,-1.09],({p,h,m,patch,bays})=>{
    patch(-1.88,-3.221,14.611,6.302,0xaca394,M.road)
    patch(.047,2.613,13.214,5.975,0xaca394,M.road)
    patch(-3.645,-13.351,15.642,5.55,0xbcb4a7,M.road)
    patch(2.153,12.673,11.081,5.39,0xbcb4a7,M.road)
    bays(-2.706,-3.023,0,4,2.55,.56)
    bays(.446,2.374,Math.PI,4,2.55,.68)
    bays(-3.575,-13.361,Math.PI,6,2.551,.55)
    for(const [u,v] of [[-8.541,-15.733],[-3.13,15.16],[7.09,15.17]]){
      const [x,z]=p(u,v)
      if(!city.collision(x,z,.856) && !city.net.surface(x,z,.891)){
        city.prop('tree',x,z,0,.212,5.301)
        m.box(u,h(u,v)+.085,v,1.223,.281,1.131,0xd1bb9d,M.plaster,false)
      }
    }
  },31,357)
}
