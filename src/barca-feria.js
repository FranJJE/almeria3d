import { M } from './mesh.js'
import { TAU, pose } from './math.js'
import { bulbs } from './portada-luces.js'
import { azul, balaustres, blanco, cartel, cielo, oro, plata, rojo, taquilla, tarima } from './pista-feria.js'

const eje=11.972,radio=10.452,madera=0x9d5033,miel=0xd89252
const quilla=u=>-Math.sqrt(radio**2-u**2)

function estructura(m,w,d){
  tarima(m,w,d,azul,cielo)
  for(const s of [-1,1]){
    for(const j of [-1,1]){
      const x=6.131*j,z=4.477*s
      m.tube([x,.564,z],[0,eje,2.77*s],.329,.223,blanco,M.metal,6)
      m.tube([x,.564,z+s*.317],[0,eje,s*3.026],.095,.079,cielo,M.lamp,5,false)
      m.box(x,.872,z,1.431,.741,1.153,azul,M.metal)
    }
    m.box(0,eje,2.767*s,1.147,.977,.924,rojo,M.metal)
    m.tube([0,eje,3.239*s],[0,eje,3.441*s],.76,.76,oro,M.lamp,11)
    m.tube([0,eje,3.44*s],[0,eje,3.477*s],.58,.58,azul,M.metal,11)
    m.tube([0,eje,3.478*s],[0,eje,3.614*s],.374,.374,rojo,M.lamp,10)
  }
  m.tube([0,eje,-2.445],[0,eje,2.445],.228,.228,plata,M.metal,10)
  for(const s of [-1,1])m.post(s*4.06,.54,6.515,3.21,.084,azul,M.metal,6)
  cartel(m,'BARCA VIKINGA',0,3.907,6.52,10.36,1.219,azul)
}

function detalle(m,w,d){
  balaustres(m,w,d,azul,cielo)
  taquilla(m,9.481,5.359,.16,azul,oro)
  for(const s of [-1,1])for(let i=0;i<5;i++){
    const u=(12-eje*.16-i*1.86)*.527,z=4.427-.266*i
    m.at(pose(s*u,1.75+1.91*i,z,0,0,s*.498),()=>{
      m.box(0,0,0,.485,1.395,.078,azul,M.metal)
      bulbs(m,0,0,.042,.431,1.31,oro)
    })
  }
}

// La envolvente de la quilla es un arco con centro en el eje. Los dos
// extremos pasan sobre la plataforma incluso cuando invierten la marcha.
function casco(m){
  for(let i=-12;i<12;i++){
    const l=i*.616,r=l+.616,perfil=(u,z,h=0)=>[u,quilla(u)+h,z]
    m.quad(perfil(l,-1.02),perfil(l,1.02),perfil(r,1.02),perfil(r,-1.02),madera,M.iroko)
    m.quad(perfil(l,-1.47,.572),perfil(r,-1.47,.572),perfil(r,1.47,.572),perfil(l,1.47,.572),miel,M.iroko)
    for(const s of [-1,1]){
      const z=1.618*s
      m.quad(perfil(l,s),perfil(r,s),perfil(r,z,1.362),perfil(l,z,1.362),i%2?madera:miel,M.iroko)
      m.tube(perfil(l,z,1.348),perfil(r,z,1.348),.061,.061,oro,M.lamp,5,false)
      if(i%2===0){
        const x=l+.348,y=quilla(x)+.821
        m.tube([x,y,s*1.22],[x,y,s*1.55],.478,.466,oro,M.metal,11)
        m.tube([x,y,s*1.561],[x,y,s*1.596],.403,.396,i%4?azul:rojo,M.lamp,11)
        m.tube([x,y,s*1.598],[x,y,s*1.72],.198,.136,plata,M.metal,7)
      }
    }
  }
  for(const s of [-1,1]){
    for(const j of [-1,1]){
      const u=5.918*j
      m.tube([u,quilla(u)+1.217,s*1.44],[0,0,s*1.81],.124,.122,rojo,M.metal,5)
      m.tube([u,quilla(u)+1.217,s*1.588],[0,0,s*1.954],.058,.061,blanco,M.lamp,4,false)
    }
    const a=7.392*s,q=quilla(a)
    m.box(a,q+.911,0,.134,.984,3.074,madera,M.iroko)
    m.tube([a,q+.526,0],[8.49*s,q+2.724,0],.684,.312,rojo,M.metal,6)
    m.tube([8.41*s,q+2.629,0],[7.90*s,q+3.192,0],.429,.297,oro,M.metal,6)
    for(let i=0;i<5;i++){
      const u=(.914+i*1.231)*s,y=quilla(u)
      m.box(u,y+.799,0,.627,.502,2.738,0x382221,M.cloth)
      m.box(u+.252*s,y+1.262,0,.136,.916,2.766,0x72332b,M.cloth)
      m.box(u-.399*s,y+1.327,0,.087,.089,2.824,plata,M.metal)
    }
  }
}

function* moviles(matriz,parte){
  const periodo=TAU*Math.sqrt(9.183/9.81)*(1+1.108**2/16)
  parte(casco,389,t=>matriz(0,eje,0,0,1.108*Math.sin(t*TAU/periodo-.754)))
  yield
}

export const barca={ancho:24.34,fondo:14.01,alto:18.273,alcance:389,estructura,detalle,moviles}
