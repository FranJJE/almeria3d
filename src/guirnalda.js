import { M } from './mesh.js'
import { TAU } from './math.js'

// Tres paños sobre el paseo de las atracciones. Los dos laterales llevan
// volutas y rosetas. El motivo central y las dos espirales se leen en los
// dos sentidos, con bombillas pequeñas en el arco y luz continua en el borde.
const oro=0xffd66e,blanco=0xfff4c9,bronce=0x5c4235

function cinta(m,curva,n,w,color,z=0,mat=M.lamp){
  const par=i=>{
    const a=curva((i-.016)/n),b=curva((i+.016)/n),p=curva(i/n)
    const u=b[0]-a[0],v=b[1]-a[1],t=w*.5/Math.hypot(u,v)
    return [[p[0]-v*t,p[1]+u*t,z],[p[0]+v*t,p[1]-u*t,z]]
  }
  let [a,b]=par(0)
  for(let i=1;i<=n;i++){
    const [c,d]=par(i)
    const k=mat===M.bulbs?Math.max(1,Math.round(Math.hypot(c[0]-a[0],c[1]-a[1])/w)):1
    m.quad(a,b,d,c,color,mat,[0,0,1,k])
    a=c;b=d
  }
}

export function guirnalda(m,grupo){
  const aro=(x,y,r,w,color,z=0,n=22)=>cinta(m,t=>[x+r*Math.cos(t*TAU),y+r*Math.sin(t*TAU)],n,w,color,z)
  const centro=grupo?0xff5846:0x47ddb9
  for(const s of [-1,1]){
    const x=6.461*s
    m.post(x,-1.57,0,9.898,.084,bronce,M.metal,6)
    m.post(x,8.255,0,.24,.148,blanco,M.lamp,6)
    for(const y of [5.065,8.06]){
      m.tube([x,y,0],[4.32*s,5.755,0],.013,.013,bronce,M.metal,4,false)
      m.tube([x,y,0],[0,y>7?7.8:5.54,0],.015,.015,bronce,M.metal,4,false)
    }
    const voluta=t=>{
      const a=t*TAU*1.155-.74,r=1.216-.957*t
      return [s*(2.747-r*Math.cos(a)),6.188+r*Math.sin(a)]
    }
    cinta(m,voluta,39,.134,oro,0,M.bulbs)
    const [u,v]=voluta(1)
    aro(u,v,.153,.071,blanco,.021,12)
    aro(4.055*s,5.844,.535,.074,blanco,0,18)
    aro(4.055*s,5.844,.326,.092,oro,.035,16)
    aro(1.386*s,5.807,.362,.069,oro,0,14)
    cinta(m,t=>[s*(.667+3.085*t),6.307+.93*Math.sin(t*2.844)+.518*t],18,.053,blanco,.012)
    for(const d of [1,-1])cinta(m,t=>[s*(.498+3.39*t),5.749+.112*d-.506*Math.sin(t*2.963)],
      21,.052,d===1?oro:blanco,d*.042)
  }
  aro(0,6.707,1.119,.09,oro,0,30)
  aro(0,6.707,.991,.055,blanco,.015,30)
  aro(0,6.707,.427,.186,centro,0,20)
  for(let i=0;i<12;i++){
    const a=TAU*i/12
    cinta(m,t=>{
      const r=.524+.377*Math.sin(t*Math.PI)
      return [Math.sin(a+t*TAU/12)*r,6.707+Math.cos(a+t*TAU/12)*r]
    },6,.058,i%2?oro:blanco,.03)
  }
}
