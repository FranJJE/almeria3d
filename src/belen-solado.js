import { M, UP } from './mesh.js'
import { lateral, losaRambla, tramo } from './ejes-centro.js'
import { paving } from './suelo.js'

const crema=0xf0e9da,gris=0xa39e94,grafito=0x7d7772,miel=0xc6b7a9
const paleta=[crema,gris,crema,miel,grafito]
const ancho=4.047,modulos=18,final=-146+modulos*ancho

// Alrededor de Paco Aquino la acera llega hasta el andén. Hacer que
// el carril siga por encima del adoquín en ambos giros sin desplazar
// el eje ni levantar los puntos compartidos con la calzada.
export function curvasBelen(net){
  for(const e of net.grid.scan(492,-166,518,-124)){
    if(e.road.hw!=='cycleway')continue
    for(const n of [e.from,e.to]){
      if(n.bikeY==null || n.edges.some(t=>!t.road.foot))continue
      const u=lateral(...n.p),v=tramo(...n.p)
      if(v< -149 && v> -157.5 && u>1 && u<11 || v< -171 && v> -179 && Math.abs(u)<8)
        n.bikeY=.139
    }
  }
}

// Sobre las dos rampas el damero va enmarcado en cuadros concéntricos.
// Los paños se construyen lado a lado, nunca uno encima de otro. Así
// siguen la pendiente sobre los saltos de la cascada y no parpadean.
function corredor({m,on},s,medio){
  const perfil=[0,.254,.548,1.116,1.559,ancho-1.559,ancho-1.116,ancho-.548,ancho-.254,ancho]
  const punto=(x,z)=>on(s*(7.689+x),z-medio,losaRambla)
  for(let n=0;n<modulos;n++){
    const v=-146+n*ancho
    const matriz=perfil.map(z=>perfil.map(x=>punto(x,v+z)))
    for(let i=0;i<9;i++)for(let j=0;j<9;j++){
      const k=Math.min(i,j,8-i,8-j)
      const u=matriz[i],b=matriz[i+1]
      m.quad(u[j],b[j],b[j+1],u[j+1],paleta[k],k===1 || k===4?M.marble:M.tile,
        [perfil[i]/2.512,perfil[j]/2.512,perfil[i+1]/2.512,perfil[j+1]/2.512],UP)
    }
  }
}

function desague(site,x,z){
  const {m,on}=site
  const tira=(a,b,c,h)=>m.quad(on(x-.486,b,h),on(x+.486,b,h),on(x+.486,a,h),on(x-.486,a,h),c,M.metal)
  tira(z-.172,z+.172,0x3b4142,losaRambla+.016)
  for(let i=-3;i<=3;i++)tira(z+i*.047-.009,z+i*.047+.009,0x726f67,losaRambla+.03)
}

// En la punta de la fuente las cenefas giran hacia el eje. Un único
// despiece elimina el solape entre la pieza diagonal y la recta.
function rombos({m,on},medio){
  const x=i=>i*12.036/16,z=j=>final+(-64-final)*j/12
  const p=(u,v)=>on(x(u),z(v)-medio,losaRambla)
  const tono=(u,v)=>{
    const d=Math.max(Math.abs((u+v+44)%8-4),Math.abs((u-v+44)%8-4))
    return d<1?gris:d<2?crema:d<3?miel:crema
  }
  for(let i=-16;i<16;i++)for(let j=0;j<12;j++){
    const c=p(i+.5,j+.5)
    const puntos=[p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j)]
    for(const [k,[u,v]] of [[.25,.5],[.5,.75],[.75,.5],[.5,.25]].entries())
      m.tri(puntos[k],puntos[(k+1)%4],c,tono(i+u,j+v),M.marble,UP)
  }
}

export function andenesBelen(site,medio){
  const faja=(a,b,desde,hasta,c)=>paving(site,[[a,desde-medio],[a,hasta-medio],[b,hasta-medio],[b,desde-medio]],
    c,M.tile,losaRambla,2.77,[],1.539)
  for(const s of [-1,1]){
    corredor(site,s,medio)
    faja(s*(7.689+ancho),s*12.26,-146,final,gris)
    faja(s*12.036,s*12.26,final,-64,gris)
    for(const z of [-133.511,-107.213,-84.33])desague(site,s*8.199,z-medio)
  }
  faja(-7.689,7.689,-146,final,crema)
  rombos(site,medio)
}
