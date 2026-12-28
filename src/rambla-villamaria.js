import { forecourt } from './forecourt.js'
import { along, distance, inside, offset } from './math.js'
import { M, UP } from './mesh.js'
import { agave } from './nature.js'
import { ribbon } from './suelo.js'

const piedra=0xc4aa89,arena=0xe0cdb2,hierro=0x486367

// Los muros acompañan la pendiente de las dos orillas, con un pretil
// más bajo y baranda de tubo al pasar junto al puente de Sierra de Gredos.
function borde(site,camino,baranda=false){
  const {m,h,on,rect}=site
  for(let i=1;i<camino.length;i++){
    const a=camino[i-1],b=camino[i],n=Math.ceil(distance(a,b)/(baranda?1.91:3.164))
    const giro=Math.atan2(b[1]-a[1],b[0]-a[0])
    const alto=baranda?.322:.807
    for(let j=0;j<n;j++){
      const l=along(a,b,j/n),r=along(a,b,(j+1)/n)
      const p=(u,v,t)=>on(...offset(u,0,v,giro),t)
      for(const s of [-1,1]){
        const v=s*.156
        m.quad(p(l,v,-.304),p(r,v,-.304),p(r,v,alto),p(l,v,alto),piedra,M.ashlar)
      }
      m.quad(p(l,.156,alto),p(r,.156,alto),p(r,-.156,alto),p(l,-.156,alto),arena,M.marble,undefined,UP)
      if(!baranda)continue
      for(const u of j?[r]:[l,r])m.post(u[0],h(...u)+.308,u[1],.774,.052,hierro,M.metal,6)
      for(const y of [.507,.741,1.077])m.tube(on(...l,y),on(...r,y),.038,.038,hierro,M.metal,6,false)
    }
    rect(...along(a,b,.5),distance(a,b),.314,baranda?1.112:alto,giro)
  }
}

function canal(site,puntos){
  const {x,z}=site
  const p=puntos.map(([u,v])=>[u-x,v-z])
  const este=p.slice(1,8),oeste=[p[0],...p.slice(8).reverse()]
  // El agua de lluvia discurre por una cuneta más clara en el eje.
  const eje=[[867.78,-1734.84],[854.72,-1750.658],[837.73,-1770.36],[823,-1786.09],
    [805.26,-1802.747],[782.04,-1820.1],[762.52,-1830.2]].map(([u,v])=>[u-x,v-z])
  ribbon(site,eje,7.597,0xbeb3a4,M.plaster,-.058)
  ribbon(site,eje,1.491,0xdbcdb6,M.ashlar,-.019)
  borde(site,este)
  borde(site,oeste)
  borde(site,[p[0],p[1]],true)
}

function cauce(site,puntos){
  const {m,city,h,rng,x,z,tree}=site
  const orilla=puntos.slice(7,12).map(([u,v])=>[u-x,v-z])
  borde(site,orilla.slice(0,2),true)
  borde(site,orilla.slice(1))
  const fondo=[[876.776,-1708.589],[882.619,-1695.782],[896.562,-1672.211],[901.461,-1655.84]]
  ribbon(site,fondo.map(([u,v])=>[u-x,v-z]),2.493,0xc0ad8e,M.dirt,-.048)
  // La hilera de sombra sigue la margen de Virgen de Siracusa.
  for(let i=0;i<10;i++){
    const [u,v]=along([892.39,-1717.206],[911.431,-1661.047],i/9)
    tree(u-x+.951*Math.sin(2.4*i),v-z,'tree',6.689+1.462*Math.cos(i*1.891))
  }
  for(let i=0;i<111;i++){
    const u=850+rng()*62,v=-1723+rng()*70
    if(!inside(u,v,puntos) || city.collision(u,v,.556) || city.net.surface(u,v,.867))continue
    const a=u-x,b=v-z,y=h(a,b)
    if(i%3)agave(m,a,y-.113,b,.448+.375*rng(),rng,false)
    else m.ellipsoid(a,y-.135,b,.782,.224,.419,i%2?0xa5917c:0xc2b39e,M.rock,6,3)
  }
}

export function* ramblaVillamaria(world){
  for(const area of world.city.land.ramblasGredos){
    const p=area.points
    if(p.length===15)forecourt(world,[817,-1785,0],site=>canal(site,p),85,284)
    else forecourt(world,[884,-1686,0],site=>cauce(site,p),52,243)
    yield
  }
}
