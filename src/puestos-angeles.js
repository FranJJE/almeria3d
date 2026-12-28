import { fruitStall } from './fruteria.js'
import { letters } from './lettering.js'
import { offset, pose, random } from './math.js'
import { M, tint } from './mesh.js'
import { islaMercado, jamones } from './puestos-mercado.js'

const hielo=0xe0f3f5,acero=0xb9c6c8,blanco=0xf6f5ee,tinta=0x20363d

function pescado(m,x,y,z,k){
  m.at(pose(x,y,z,.16*Math.sin(k*7)),()=>{
    const azul=k%5?0x7294a0:0xc27263
    m.ellipsoid(0,0,0,.089,.057,.237,0xbcc9c8,M.metal,6,3)
    m.ellipsoid(0,.026,-.009,.078,.045,.214,azul,M.metal,6,3)
    m.tri([0,.045,-.145],[.095,.019,-.3],[-.095,.019,-.3],azul,M.metal)
    m.ellipsoid(0,.051,.151,.018,.014,.017,0x243239,M.rubber,4,2)
  })
}

// Dos mostradores de acero con un pasillo de servicio entre ambos.
// La mercancía queda por debajo de la vista, como en la nave reformada.
function bancada(m,nombre,n){
  const curados=nombre==='Charcutería'
  for(const s of [-1,1])m.at(pose(0,0,0,s===1?0:Math.PI),()=>{
    m.box(0,.417,1.116,5.992,.811,.873,0x364346,M.metal)
    m.box(0,.896,1.127,6.044,.194,.967,acero,M.metal)
    for(let i=0;i<4;i++){
      const u=(i-1.5)*1.473
      m.box(u,.537,1.558,1.462,.596,.039,0x979fa1,M.metal)
      m.box(u,1.028,1.148,1.432,.087,.842,curados?0xf9d9cf:hielo,M.marble)
      for(let j=0;j<6;j++){
        const x=u+(j-2.5)*.216
        if(curados){
          m.ellipsoid(x,1.138,1.152,.096,.078,.294,tint(0xbf5142,.84+.051*j),M.plaster,6,3)
          m.ellipsoid(x,1.138,1.398,.076,.064,.021,0xe29d88,M.plaster,6,3)
        }else pescado(m,x,1.112,1.13,i*6+j+n)
      }
      m.box(u,1.164,.773,.063,.272,.052,acero,M.metal)
      m.box(u,1.314,.788,.362,.196,.035,tinta,M.metal)
      letters(m,String(3+(n+i)%8)+',50',[u,1.319,.809],[1,0],.316,.133,blanco)
      m.box(u,.697,1.589,.184,.037,.036,tinta,M.metal)
    }
    const l=n+(s>0?0:1)
    letters(m,String(l),[2.251,.486,1.582],[1,0],.398,.247,0x323937)
    m.box(-2.968,.487,0,.152,1.019,1.481,acero,M.metal)
    m.box(2.608,1.292,.689,.048,2.573,.048,acero,M.metal)
    m.box(1.71,2.374,.699,1.937,.432,.076,curados?0x9c4340:0x26657b,M.metal)
    for(const lado of [-1,1])letters(m,nombre,[1.706,2.379,.699+lado*.042],[lado,0],1.741,.233,blanco)
  })
  if(curados)jamones(m,6,-.166,2.477,.178)
  else{
    m.box(0,.762,0,1.391,1.535,.453,blanco,M.tile)
    m.box(0,1.574,0,1.479,.091,.561,acero,M.metal)
    m.post(.545,1.61,0,.373,.046,acero,M.metal,7)
    m.tube([.545,1.961,0],[.342,1.963,.067],.038,.033,acero,M.metal,6)
  }
}

function comerciante(city,{p,y,a},u,v,giro,i){
  const q=offset([u,v],-1.485,.026,giro),[x,z]=p(...q)
  city.vendors.push({x,y,z,yaw:a+giro+Math.PI,style:1+i%7,phase:i*2.038,gait:0,speed:0})
}

export function* puestosAngeles(city,sala,parte){
  const {p,real,a,y}=sala,rng=random(718)
  // Los vendedores son actores del tráfico. Solo se dan de alta una
  // vez, aunque se vuelva a construir la malla al acercarse a la plaza.
  const filas=real?[
    [[-9.835,24],[0,'Pescadería'],[9.835,30]],
    [[-9.835,'Pescadería'],[0,'Charcutería'],[9.835,'Pescadería']],
    [[-9.835,31],[0,27],[9.835,29]]
  ]:[]
  function isla(m,x,z,giro,tipo,i){
    m.at(pose(x,0,z,giro),()=>{
      if(typeof tipo==='string')bancada(m,tipo,16+2*i)
      else islaMercado(m,tipo,rng)
    })
    city.solid(...p(x,z),typeof tipo==='string'?6.107:5.614,3.257,a+giro,1.321)
    comerciante(city,sala,x,z,giro,i)
  }
  for(const [j,fila] of filas.entries()){
    const z=[-8.115,-20.718,-31.864][j]
    parte(94,m=>{
      for(const [k,[x,tipo]] of fila.entries())isla(m,x,z,0,tipo,j*3+k)
    })
    yield
  }
  if(!real){
    parte(86,m=>{
      isla(m,-3.47,-7.631,-Math.PI/2,'Pescadería',2)
      isla(m,3.47,-7.631,Math.PI/2,24,3)
    })
    yield
  }
  parte(91,m=>{
    const v=real?-38.196:-17.875,x=real?4.514:0
    const point=(u,t)=>p(u,v+t)
    m.at(pose(0,0,v),()=>{
      fruitStall({m,city,level:()=>0,point,yaw:a,base:y},x,sala)
    })
    comerciante(city,sala,x,v-.387,0,7)
  })
}
