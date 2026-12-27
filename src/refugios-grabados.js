import { M } from './mesh.js'

// Grabados sobre chapa o cristal. Las cintas quedan en el mismo plano
// que el frente, sin añadir tubos volumétricos a las líneas delgadas.
function trazo(m,z,grosor,color,puntos){
  let [x,y]=puntos
  for(let i=2;i<puntos.length;i+=2){
    const u=puntos[i],v=puntos[i+1],f=grosor/(2*Math.hypot(u-x,v-y))
    const dx=(v-y)*f,dy=(x-u)*f
    m.quad([x+dx,y+dy,z],[u+dx,v+dy,z],[u-dx,v-dy,z],[x-dx,y-dy,z],color,M.plain)
    x=u
    y=v
  }
}

// Letras caladas, muy bajas, como las que bordean la acera de Tiendas.
const letras=[
  [0,0,0,1,.9,1,1,.91,1,.59,.9,.51,0,.51,.19,.51,1,0],
  [1,0,0,0,0,1,1,1],[0,0,0,1,1,1],
  [0,1,0,.126,.133,0,.867,0,1,.126,1,1],
  [1,.887,.876,1,.13,1,0,.866,0,.122,.127,0,.863,0,1,.128,1,.473,.527,.473],
  [.5,0,.5,1],
  [0,.126,.133,0,.867,0,1,.126,1,.87,.864,1,.127,1,0,.87,0,.121],
  [1,.894,.866,1,.124,1,0,.866,0,.637,.133,.501,.872,.501,1,.37,1,.124,.882,0,.126,0,0,.124]
]
export function nombreCalado(m,x,y,z,w,h,color){
  const paso=w/7.833
  for(let i=0;i<letras.length;i++){
    const u=x+(i-(i>5?.512:i===5?.256:0))*paso
    const linea=puntos=>trazo(m,z,.019,color,puntos.map((v,k)=>k%2?y+v*h:u+v*paso*.698))
    linea(letras[i])
    if(i===1||i===2)linea([0,.516,.881,.516])
  }
}

// Evocación de la red bajo el centro. El eje con sus cruces y los
// pequeños recodos se fragmentan sobre los distintos paños de vidrio.
const dibujo=[
  [-.469,.23,-.33,.23,-.33,.165,-.271,.165,-.271,.076,-.084,.076,-.084,.007,.12,.007,.12,-.077,.421,-.077],
  [-.277,.392,-.277,.269,-.21,.269,-.21,.167,-.121,.167,-.121,-.038,-.163,-.038,-.163,-.424],
  [.04,.473,.04,.183,.098,.183,.098,.071,.139,.071,.139,-.403,.212,-.403,.212,-.487],
  [-.391,-.271,-.266,-.271,-.266,-.206,-.163,-.206,-.163,-.136,-.039,-.136,-.039,-.099,.028,-.099],
  [.235,.209,.299,.209,.299,.076,.387,.076,.387,.113,.429,.113],
  [.257,-.22,.433,-.22,.433,-.31],
  [-.41,-.112,-.339,-.112,-.339,-.033]
]
export function redGrabada(m,x,y,z,escala,angulo,color,grosor=.016){
  const c=Math.cos(angulo)*escala,s=Math.sin(angulo)*escala
  for(const linea of dibujo){
    const pts=[]
    for(let i=0;i<linea.length;i+=2){
      const u=linea[i],v=linea[i+1]
      pts.push(x+u*c-v*s,y+u*s+v*c)
    }
    trazo(m,z,grosor,color,pts)
  }
  for(const [u,v] of [[-.277,.392],[.04,.473],[-.339,-.033],[.433,-.31],[.429,.113],[-.163,-.424]]){
    const a=x+u*c-v*s,b=y+u*s+v*c,r=.022*escala
    trazo(m,z,grosor,color,[a-r,b-r,a+r,b-r,a+r,b+r,a-r,b+r,a-r,b-r])
  }
}

export function bancoLima(m,x,y,z,w=1.472){
  const lima=0xb6ca42
  m.box(x,y+.427,z,w,.049,.427,lima,M.metal)
  for(const s of [-1,1])m.box(x+s*(w/2-.022),y+.206,z,.045,.425,.427,lima,M.metal)
}
