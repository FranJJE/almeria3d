import { masonry } from './architecture.js'
import { mix, pose } from './math.js'
import { M } from './mesh.js'

const caliza=0xebd4b1,arena=0xd1ae87,teja=0x9a4333,sombra=0x652f28

function arco(m,{p,w},a,b){
  const n=19
  const get=(k,s,r,top=false)=>{
    const t=k*Math.PI/n,d=mix(a,b,.5-.5*Math.cos(t))
    return p(d,s*(w-.414+(r?.042:0)),top?-.483:-4.68+3.26*Math.sin(t)+r)
  }
  for(let i=0;i<n;i++){
    for(const s of [-1,1]){
      m.quad(get(i,s,0),get(i+1,s,0),get(i+1,s,0,true),get(i,s,0,true),
        caliza,M.ashlar,[i*.33,0,(i+1)*.33,.79])
      m.quad(get(i,s,.012),get(i+1,s,.012),get(i+1,s,.532),get(i,s,.532),i%3?caliza:arena,M.plaster)
      m.quad(get(i,s,.571),get(i+.054,s,.571),get(i+.054,s,.013),get(i,s,.013),0x87674e,M.plaster)
    }
    m.quad(get(i,-1,0),get(i+1,-1,0),get(i+1,1,0),get(i,1,0),0xc0ad8e,M.ashlar)
  }
}

function pila(city,m,t,d,ancho,fondo){
  const {p,theta}=t,[x,y,z]=p(d,0),pie=city.land.base(x,z),alto=y-pie
  m.at(pose(x,y,z,theta),()=>{
    masonry(m,0,-alto-.87,0,ancho,alto+.222,fondo,caliza,M.ashlar,3.575)
    m.box(0,-.791,0,ancho+.473,.484,fondo+.583,arena,M.ashlar)
    m.box(0,-.535,0,ancho+.585,.114,fondo+.594,caliza,M.plaster)
    for(const s of [-1,1]){
      // Las cadenas de las aristas alternan sillarejos salientes.
      for(let j=0;j<Math.ceil((alto-1.6)/1.103);j++)for(const r of [-1,1]){
        const u=(ancho/2-.224)*r
        m.box(u,-1.47-j*1.103,s*(fondo/2-.212),.567,.548,.526,arena,M.ashlar,false)
      }
      m.box(0,.348,s*(t.w-.107),ancho-.114,1.416,.416,caliza,M.ashlar)
      m.box(0,1.077,s*(t.w-.107),ancho+.079,.151,.559,arena,M.marble)
    }
  })
  city.solid(x,z,ancho,fondo,theta,alto-.538)
}

// En la curva las diagonales forman torres independientes. La viga
// metálica sigue sin interrupción por encima del paseo de palmeras.
function cartelas(m,cerca,a,b,theta){
  const n=Math.max(1,Math.round((a.cabeza[1]-a.pie[1]-2.38)/4.482))
  const punto=({pie,cabeza},i)=>{
    const t=i/n
    return [mix(pie[0],cabeza[0],t),mix(pie[1]+2.387,cabeza[1]-.19,t),mix(pie[2],cabeza[2],t)]
  }
  for(let i=0;i<n;i++){
    const p=punto(a,i),q=punto(b,i),u=punto(a,i+1),v=punto(b,i+1)
    m.tube(p,q,.111,.111,sombra,M.metal,4,false)
    m.tube(p,v,.133,.133,teja,M.metal,4,false)
    m.tube(q,u,.135,.135,teja,M.metal,4,false)
    const centro=p.map((t,j)=>(t+v[j]+q[j]+u[j])*.25)
    cerca.at(pose(...centro,theta),()=>{
      cerca.box(0,0,0,.68,.656,.137,teja,M.metal)
      for(const s of [-1,1])cerca.box(s*.157,.105,0,.068,.066,.235,sombra,M.metal)
    })
  }
}

function torre(city,m,cerca,{theta,p,at,w},d){
  const pies=[]
  for(const s of [-1,1])for(const u of [-1,1]){
    const cabeza=p(d+u*3.068,s*w*.847,-1.782)
    const [x,,z]=at(d+u*3.617,0,s*(w+.027)),agua=city.land.water(x,z)
    if(city.net.surface(x,z,.853) || !agua && city.collision(x,z,.568))return
    const h=agua?.213:city.land.base(x,z)
    pies.push({pie:[x,h+.513,z],cabeza,agua})
  }
  for(const {pie,cabeza,agua} of pies){
    const [x,h,z]=pie
    m.at(pose(...pie,theta),()=>{
      m.box(0,-.596,0,.922,1.091,.936,0xa39a8b,M.ashlar)
      m.box(0,-.036,0,.83,.163,.822,sombra,M.metal)
    })
    m.at(pose(...cabeza,theta),()=>m.box(0,-.137,0,.865,.473,.834,teja,M.metal))
    m.tube(pie,cabeza,.302,.272,sombra,M.metal,4,false)
    for(const s of [-1,1]){
      const desplaza=([a,b,c])=>[a+.235*s*Math.cos(theta),b,c+.235*s*Math.sin(theta)]
      cerca.tube(desplaza(pie),desplaza(cabeza),.071,.071,teja,M.metal,4,false)
    }
    if(!agua)city.prop('wall',x,z,0,.46,cabeza[1]-h+.513)
  }
  // Las cruces empiezan encima del paso bajo el puente.
  for(let i=0;i<2;i++){
    cartelas(m,cerca,pies[2*i],pies[2*i+1],theta)
    cartelas(m,cerca,pies[i],pies[i+2],theta+Math.PI*.5)
  }
}

// La antigua traza forma tres tipos de vanos. Se comprueba cada apoyo
// contra las calzadas antes de registrar su huella en el plano de suelo.
export function apoyos(city,m,cerca,t,i){
  const {len,w,theta,p,at}=t
  const n=Math.ceil(len/13.82)
  const libre=d=>{
    const [x,,z]=p(d,0)
    return !city.net.surface(x,z,w+1.86)
  }
  if(i===1){
    if(city.survey){
      for(const d of [3.15,27.32,48.91,67.17,83.8]){
        const [x,,z]=p(d,0)
        if(city.site(x,z,1.476,w*1.933,theta,0))pila(city,m,t,d,1.476,w*1.919)
      }
    }else{
      for(const s of [-1,1])m.quad(at(0,-.344,w*s),at(len,-.344,w*s),p(len,w*s,-.376),p(0,w*s,-.376),
        caliza,M.ashlar,[0,0,len*.223,1])
    }
  }
  const torres=[[],[],[],[52.61],city.survey?[4.24,27.56,52.447]:[4.18,42.343],
    city.survey?[29.613,54.32]:[6.224,29.613,54.32],[15.125,32.02]]
  for(const d of torres[i])torre(city,m,cerca,t,d)
  for(let j=0;j<n;j++){
    const a=j*len/n,b=(j+1)*len/n,canteria=i===2 || i===3 && j<=2
    if(i===1 && !city.survey){
      const [x,y,z]=p((a+b)/2,0)
      if(city.site(x,z,b-a,w*2,theta,0))city.solid(x,z,b-a,w*2,theta,y-1.024)
      continue
    }
    let piedra=false
    if(i!==1 && libre(a)){
      if(canteria || i===3 && j===3){
        pila(city,m,t,a,2.284,2*w-.384)
        piedra=canteria && libre(b)
        if(piedra)arco(m,t,a+1.083,b-1.083)
      }
    }
    for(const s of [-1,1]){
      const v=s*(w-.111),y=piedra?-.654:i===1?-.986:-1.779
      m.tube(p(a,v,y),p(b,v,y),.163,.163,piedra?arena:sombra,piedra?M.ashlar:M.metal,4,false)
      if(piedra)continue
      if(i>2 && !canteria){
        m.quad(p(a,v,y),p(b,v,y),p(b,v,-.432),p(a,v,-.432),teja,M.metal)
        for(let k=0;k<4;k++){
          const d=mix(a,b,k/4),u=v+s*.037
          cerca.quad(p(d,u,y),p(d+.074,u,y),p(d+.074,u,-.437),p(d,u,-.437),sombra,M.metal)
        }
        continue
      }
      const lados=i===1?5:4
      for(let k=0;k<lados;k++){
        const d=mix(a,b,k/lados),f=mix(a,b,(k+1)/lados)
        m.tube(p(d,v,y),p(f,v,-.438),.079,.079,teja,M.metal,4,false)
        m.tube(p(d,v,-.439),p(f,v,y),.075,.075,sombra,M.metal,4,false)
        m.tube(p(d,v,-.425),p(d,v,y),.087,.087,teja,M.metal,4,false)
      }
    }
    if(!piedra)m.tube(p(a,w,-.713),p(a,-w,-.713),.177,.177,sombra,M.metal,4,false)
  }
}
