import { clamp, mix, offset, smooth, TAU } from './math.js'

// Cuatro pasadas por la parcela. Las horquillas interiores ocupan un
// carril a cada lado. La curva de la estación abraza la horquilla oeste.
export function circuito(ancho,alto){
  const radio=2.16,iz=-ancho/2+8.78,de=ancho/2-3.987
  const muestras=[],suelo=1.419
  const punto=(x,y,z,vel)=>muestras.push({x,y,z,vel})
  const recta=(j,x1,x2,v,perfil)=>{
    const n=Math.ceil(Math.abs(x2-x1)/.905)
    for(let i=0;i<n;i++){
      const f=i/n
      punto(mix(x1,x2,f),perfil(f),(2*j-3)*radio,2.38+v*Math.sin(f*Math.PI)**2)
    }
  }
  const curva=(x,y,z,s,r=radio)=>{
    const n=Math.ceil(Math.PI*r/.677)
    for(let i=0;i<n;i++){
      const a=i*Math.PI/n
      punto(x+s*r*Math.sin(a),y,z-s*r*Math.cos(a),2.38)
    }
  }
  // Tramo de cadena, con transiciones suaves en el pie y en la cima.
  recta(0,iz,de,.12,t=>mix(suelo,alto,t-.6*Math.sin(TAU*t)/TAU))
  curva(de,alto,-2*radio,1)
  for(const [j,l,b,h0,h1,h2] of [[1,de,iz+.811,alto,alto*.379,alto*.738],
    [2,iz+.811,de,alto*.738,alto*.235,alto*.506]]){
    const c=j===1?.537:.434
    recta(j,l,b,j===1?8.21:6.714,t=>t<c?mix(h0,h1,smooth(.024,c,t)):mix(h1,h2,smooth(c,.969,t)))
    curva(b,h2,j===1?0:2*radio,j===1?-1:1)
  }
  recta(3,de,iz,3.126,t=>mix(alto*.506,suelo,smooth(.02,.606,t)))
  curva(iz,suelo,0,-1,radio*3)

  // El paso por el freno ocurre antes de entrar en cada curva. Integrar
  // la velocidad entre dos traviesas una sola vez. Así los vagones
  // comparten vía y reloj, también al cambiar de cámara y pausar.
  const n=muestras.length
  let tiempo=0
  for(let i=0;i<n;i++){
    const a=muestras[(i+n-1)%n],b=muestras[i],c=muestras[(i+1)%n]
    const yaw=Math.atan2(c.z-a.z,c.x-a.x)
    const giro=Math.atan2(c.y-a.y,Math.hypot(c.x-a.x,c.z-a.z))
    const local=(u,h,v)=>{
      const [x,z]=offset([b.x,b.z],u,v,yaw)
      return [x,b.y+h,z]
    }
    Object.assign(b,{yaw,giro,local,tiempo})
    tiempo+=2*Math.hypot(c.x-b.x,c.y-b.y,c.z-b.z)/(b.vel+c.vel)
  }
  function carro(t){
    const ahora=(t%tiempo+tiempo)%tiempo
    let i=0,j=n
    while(j-i>1){
      const k=(i+j)>>1
      if(muestras[k].tiempo<ahora)i=k
      else j=k
    }
    const a=muestras[i],b=muestras[j%n]
    const f=clamp((ahora-a.tiempo)/((j===n?tiempo:b.tiempo)-a.tiempo),0,1)
    const delta=b.yaw-a.yaw
    return [mix(a.x,b.x,f),mix(a.y,b.y,f),mix(a.z,b.z,f),
      a.yaw+Math.atan2(Math.sin(delta),Math.cos(delta))*f,mix(a.giro,b.giro,f)]
  }
  return {muestras,tiempo,carro}
}
