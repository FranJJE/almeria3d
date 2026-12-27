import { M } from './mesh.js'
import { pose } from './math.js'

// Soportes vacíos. No alteran el orden de las bicicletas prestadas en la partida.
export function horquillas({m,h,rect},inicio,cantidad,v,nivel){
  const metal=0xbcbbb6
  for(let i=0;i<cantidad;i++){
    const u=inicio+i*.922
    rect(u,v,.056,1.047,.852)
    m.at(pose(u,h(u,v)+nivel,v),()=>{
      for(const s of [-1,1]){
        m.post(0,-.013,s*.49,.023,.054,metal,M.metal,9)
        m.post(0,0,s*.49,.735,.022,metal,M.metal,8)
        let a=[0,.735,s*.49]
        for(let j=1;j<=4;j++){
          const t=j*Math.PI/8,b=[0,.735+.122*Math.sin(t),s*(.368+.122*Math.cos(t))]
          m.tube(a,b,.022,.022,metal,M.metal,7,false)
          a=b
        }
      }
      m.tube([0,.857,-.368],[0,.857,.368],.022,.022,metal,M.metal,8,false)
    })
  }
}
