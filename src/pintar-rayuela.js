import { letters } from './lettering.js'
import { M, UP } from './mesh.js'
import { rows, spacing } from './rayuela.js'

// Las dos pistas comparten pisadas y numeración. Cada una conserva
// los colores del patio, la escala y la orientación de la salida.
export const largoRayuela=spacing*(rows.length-.5)

export function pintarRayuela(m,u,v,linea,colores,cielo){
  const sky=v-largoRayuela
  const number=(text,x,z,w,h)=>letters(m,text,[x,.043,z],[1,0],w,h,linea,(a,b)=>[x+a,.043,z-b])
  for(let i=1;i<rows.length;i++){
    const row=rows[i],z=v-i*spacing
    for(const [j,n] of row.entries()){
      const x=u+(j-(row.length-1)/2)*spacing
      m.floor(x,.029,z,spacing-.012,spacing-.012,linea)
      m.floor(x,.035,z,spacing-.094,spacing-.094,colores[(i-1)%colores.length])
      number(String(n),x,z,.57,.54)
    }
  }
  m.floor(u,.032,v-spacing/2,1.81,.062,linea)
  number('SALIDA',u,v+.49,1.39,.347)
  for(const [radius,h,c] of [[.941,.029,linea],[.887,.034,cielo]]){
    const q=i=>[u+radius*Math.cos(i*Math.PI/24),h,sky-radius*Math.sin(i*Math.PI/24)]
    for(let i=0;i<24;i++)m.tri([u,h,sky],q(i),q(i+1),c,M.plain,UP)
  }
  number('CIELO',u,sky-.347,1.17,.352)
}
