import { M, tint } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { distance, mix, offset, pose, random, TAU } from './math.js'

const interpola=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))

// La película rodea un espacio abierto. Se puede pasar bajo la vuelta
// alta y acercarse a los fotogramas desde el interior de la espiral.
function pelicula(city,m,x,z,a){
  const plata=0xd6d9d4
  const p=(u,v)=>offset([x,z],u,v,a)
  const y=city.land.base(x,z)
  const colores=[0xf1ba34,0x33bab4,0x254368,0xbd2159,0x2a88c3]
  const curva=[]
  const cinta=(u,h,v,giro=0)=>curva.push([u,h,v,giro])
  for(let i=0;i<9;i++){
    const t=i/9
    cinta(-10.72+10.72*t,.173+1.316*t*t,6.727-2.923*t,1.499*(1-t*t))
  }
  for(let i=0;i<=26;i++){
    const t=i/26,b=TAU*t
    cinta(7.435*Math.sin(b),1.489+t*2.589,3.804*Math.cos(b))
  }
  for(let i=1;i<=11;i++){
    const t=i/11
    cinta(11.522*t,4.078-3.937*(.5-.5*Math.cos(Math.PI*t)),3.804-.978*t,1.533*t*t)
  }
  const punto=(i,v)=>{
    const [u,h,w,giro]=curva[i]
    const before=curva[Math.max(i-1,0)],after=curva[Math.min(i+1,curva.length-1)]
    const ang=Math.atan2(after[2]-before[2],after[0]-before[0])
    const [s,t]=offset([u,w],0,v*Math.sin(giro),ang)
    return [s,h+v*Math.cos(giro),t]
  }
  m.at(pose(x,y,z,a),()=>{
    for(let i=0;i<curva.length-1;i++){
      const pt=(t,v)=>interpola(punto(i,v),punto(i+1,v),t)
      const chapa=(t,b,l,r,c=plata)=>m.quad(pt(t,l),pt(b,l),pt(b,r),pt(t,r),c,M.metal)
      chapa(0,1,-.619,-.409)
      chapa(0,1,.409,.619)
      chapa(0,.162,-.41,.41)
      chapa(.838,1,-.41,.41)
      if(i%3!==0)chapa(.162,.838,-.41,.41,colores[i%5])
      for(const s of [-1,1])m.tube(pt(0,s*.608),pt(1,s*.608),.045,.045,0xf5f2ea,M.metal,6,false)
      const [u,h,v]=curva[i]
      if(i%3===0 && h>.9){
        const [b,k,d]=pt(0,-.619)
        m.post(b,-.062,d,k+.087,.059,0x929996,M.metal,6)
        city.prop('wall',...p(b,d),0,.062,k)
      }
      if(Math.min(pt(0,-.62)[1],pt(1,-.62)[1])<1.896){
        const [u1,,v1]=curva[i+1],w=distance([u,v],[u1,v1])
        const [b,k,d]=pt(.5,0)
        city.solid(...p(b,d),w,.16+Math.abs(Math.sin(curva[i][3]))*1.066,
          a+Math.atan2(v1-v,v1-u),k+.612)
      }
    }
  })
}

function pared(city,m,x,z,a){
  const p=(u,v)=>offset([x,z],u,v,a)
  const y=city.land.base(x,z),r=random(3174)
  m.at(pose(x,y,z,a),()=>{
    // Dos cuerpos quebrados con un paso central, bajo la arista más alta.
    for(const s of [-1,1]){
      const base=[[.986,-3.39],[4.304,-3.098],[5.363,.257],[4.617,3.132],[.986,3.617]]
      const media=[[.986,-3.059],[4.146,-2.564],[5.371,.03],[4.142,3.254],[.986,3.082]]
      const alto=[[.986,-2.381],[3.432,-1.826],[4.26,.981],[3.34,2.24],[.986,2.309]]
      const altura=s===1?4.738:4.372
      const pt=(i,l=0)=>{
        const [u,v]=[base,media,alto][l][i]
        return [s*u,[0,2.49+.298*Math.cos(i),altura-.514*Math.sin(i)][l],s*v]
      }
      for(let i=0;i<5;i++){
        const j=(i+1)%5
        for(let l=0;l<=1;l++){
          const b=pt(i,l),c=pt(j,l),d=pt(j,l+1),e=pt(i,l+1)
          const clay=0xc65e45
          m.tri(b,c,d,tint(clay,.82+r()*.238),M.plaster)
          m.tri(b,d,e,tint(clay,.82+r()*.238),M.plaster)
          if(i===4)continue
          for(let k=0;k<(l===0?11:5);k++){
            const t=r(),u=.075+r()*.821
            const [dx,h,dz]=interpola(interpola(b,c,t),interpola(e,d,t),u)
            m.ellipsoid(dx,h,dz,.11,.081,.109,tint(clay,.58+r()*.536),M.rock,5,3)
          }
        }
        m.tri(pt(i,2),pt(j,2),[2.62*s,altura+.483,0],0xce674b,M.plaster)
      }
      city.solidShape(base.map(([u,v])=>p(s*u,s*v)),altura)
    }
    m.box(0,3.636,0,2.357,1.681,4.094,0xb14f3d,M.plaster)
    city.addCeiling(x,z,1.963,4.094,a,y+2.795)
  })
}

export function* parqueCine(world){
  const {city}=world,local=!city.survey,m=new LandmarkMesh()
  const bobina=local?[1691,1133,Math.PI+.22]:[1731.861,979.242,-.14]
  const roca=local?[1751,1138,.142]:[1730.672,959.3,-.148]
  for(const [i,[x,z]] of [bobina,roca].entries()){
    const y=city.land.base(x,z),r=i?12.133:19.071
    m.post(x,y-.446,z,i?.461:.472,r,i?0xdfd5c9:0xe6bc8a,i?M.sand:M.rubber,56)
    city.addStep(x,z,r*2,r*2,0,y+(i?.015:.026),(u,v)=>Math.hypot(u,v)<r?0:null)
  }
  pelicula(city,m,...bobina)
  yield
  pared(city,m,...roca)
  world.attachLandmark(...(local?[1721,1136]:[1732,970]),m,local?52:32,357,.24)
}
