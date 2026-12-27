import { M } from './mesh.js'
import { along, distance, offset, pose } from './math.js'

// Coordenadas en el plano de cada puerta. El eje z sale hacia la plaza.
// Los huecos atraviesan la chapa y el falso techo, incluso a contraluz.
const blanco=0xf5f2e7,acero=0xc4c7c8,perfil=0x9e9c94
export const puertaPlaza=[22.914,-57.198,2.246,14.369]
export const puertaSur=[11.616,35.583,1.235,15.419]
const plaza={
  puerta:puertaPlaza,
  borde:[[22.79,25.99],[-7.52,36.23],[-14.29,10.99],[-13.69,-10.83],[1.06,-16.55],[9.86,1.33]],
  ojos:[[6.42,12.9,3.148],[3.61,1.19,2.071]],
  pies:[[-5.32,27.51],[12.91,14.82],[-7.66,11.94]],
  cota:z=>16.53+.00218*(z-4.1)**2
}
const sur={
  puerta:puertaSur,
  borde:[[-15.46,30.85],[-13.7,-1.23],[-6.122,-6.14],[8.52,-5.75],[10.61,31.43]],
  ojos:[[-1.85,13.43,3.73]],
  pies:[[-10.86,24.53],[5.28,24.92]],
  cota:z=>16.49+.00314*(z-3.78)**2
}

function cubierta(m,{borde,ojos,cota}){
  // La pendiente solo cambia en el sentido de salida. Cortar por cada junta
  // y por los vértices de las claraboyas mantiene los cantos en el mismo plano.
  const punto=([x,z],h=0)=>[x,cota(z)+h,z]
  const cortes=new Set(),juntas=new Set(),aristas=[]
  const exterior=[]
  for(let i=0;i<borde.length;i++){
    const a=borde[i],b=borde[(i+1)%borde.length],n=Math.ceil(distance(a,b)/2.8)
    for(let j=0;j<n;j++)exterior.push(along(a,b,j/n))
  }
  const circulos=ojos.map(([x,z,r])=>Array.from({length:40},(_,i)=>{
    const a=Math.PI*i/20
    return [x+r*Math.cos(a),Math.round((z+r*Math.sin(a))*1e5)/1e5]
  }))
  const grosor=.74
  for(const anillo of [exterior,...circulos]){
    for(let i=0;i<anillo.length;i++){
      const a=anillo[i],b=anillo[(i+1)%anillo.length]
      cortes.add(a[1])
      if(Math.abs(b[1]-a[1])>1e-6)aristas.push([a,b])
      m.quad(punto(a),punto(b),punto(b,grosor),punto(a,grosor),blanco,M.plaster)
      m.tube(punto(a,-.008),punto(b,-.008),.058,.058,0xffefcf,M.lamp,5,false)
      if(anillo===exterior)m.tube(punto(a,.616),punto(b,.616),.043,.043,acero,M.metal,5,false)
    }
  }
  const desde=Math.min(...cortes),hasta=Math.max(...cortes)
  for(let z=desde+2.227;z<hasta;z+=2.227){cortes.add(z);juntas.add(z)}
  const filas=[...cortes].sort((a,b)=>a-b)
  for(let j=1;j<filas.length;j++){
    const z=filas[j-1],v=filas[j],medio=(z+v)/2
    if(v-z<1e-6)continue
    const tramos=[]
    for(const [[a,b],[x,y]] of aristas){
      if((medio>b)===(medio>y))continue
      const u=t=>a+(x-a)*(t-b)/(y-b)
      tramos.push([[u(z),z],[u(v),v]])
    }
    tramos.sort((a,b)=>a[0][0]+a[1][0]-b[0][0]-b[1][0])
    for(let k=1;k<tramos.length;k+=2){
      const [a,d]=tramos[k-1],[b,c]=tramos[k]
      const normal=[0,-1,(cota(v)-cota(z))/(v-z)]
      m.quad(punto(a),punto(b),punto(c),punto(d),blanco,M.plaster,undefined,normal)
      m.quad(punto(d,grosor),punto(c,grosor),punto(b,grosor),punto(a,grosor),0xd7d8d2,M.metal,undefined,[0,1,-normal[2]])
      if(juntas.has(z))m.tube(punto(a),punto(b),.021,.021,perfil,M.metal,4,false)
    }
  }
}

function marquesina(site,modelo){
  const {m,h,prop,soffit}=site
  const {puerta:[x,z,a],cota,pies}=modelo
  const p=(u,v)=>offset([x,z],u,v,a)
  m.at(pose(x,0,z,a),()=>{
    cubierta(m,modelo)
    for(const [u,v] of pies){
      const base=h(...p(u,v)),y=cota(v),bif=y-5.461
      m.post(u,base-.29,v,bif-base+.51,.165,blanco,M.metal,10,.126)
      m.post(u,base-.18,v,.671,.409,acero,M.metal,12)
      m.post(u,base+.467,v,.074,.361,0xffebce,M.lamp,10)
      for(const s of [-1,1]){
        const d=s*2.828
        m.tube([u,bif,v],[u+d,cota(v+d)+.062,v+d],.139,.093,blanco,M.metal,8,false)
      }
      prop(...p(u,v),.396,bif-base)
    }
  })
  soffit(...p(0,14.061),25.193,32.619,16.414,a)
}

export function marquesinas(site){
  marquesina(site,plaza)
  marquesina(site,sur)
}

// El plano aproximado reúne las puertas en una sola fachada. Aquí la
// cubierta se curva de un extremo al otro, con las ramas sobre la acera.
export function marquesinaLocal(m,city,x,y,z){
  const cota=u=>14.85+.00238*u*u
  m.at(pose(0,0,50.9,Math.PI/2),()=>cubierta(m,{
    borde:[[-11,-32],[8.8,-35],[11.3,0],[8.8,35],[-11,32]],
    ojos:[[2.83,-7.76,3.669],[2.83,7.76,3.669],[-4.12,0,2.437]],cota
  }))
  for(const s of [-1,1]){
    const u=s*20,v=54,h=city.land.base(x+u,z+v)-y
    m.post(u,h-.294,v,11.347-h,.217,blanco,M.metal,10,.151)
    m.post(u,h-.056,v,.581,.488,acero,M.metal,12)
    for(const delta of [-4.726,4.726])
      m.tube([u,10.784,v],[u+delta,cota(u+delta)+.084,56],.184,.113,blanco,M.metal,8,false)
    city.solid(x+u,z+v,.92,.92,0,11)
  }
  city.addCeiling(x,z+51,65.3,20,0,y+cota(0))
}
