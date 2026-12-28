import { arranque, casilla, columna, fila } from './damas-reglas.js'
import { opciones } from './damas.js'
import { letters } from './lettering.js'
import { along, offset, pose, smooth, TAU } from './math.js'
import { M, Mesh, UP } from './mesh.js'

const paso=.094,alto=.762,marfil=0xffefd2,tinta=0x20343b,laton=0xd69338
const inicial=arranque()
const centro=i=>[(columna(i)-3.5)*paso,(fila(i)-3.5)*paso]

// Las casillas y las fichas comparten el origen y la cota del tablero.
export function damero(m){
  m.box(0,.744,0,.849,.032,.849,0x795238,M.iroko)
  for(const d of [-.38,.38]){
    m.floor(d,alto,0,.003,.763,laton,M.metal)
    m.floor(0,alto,d,.763,.003,laton,M.metal)
  }
  for(let i=0;i<64;i++){
    const [x,z]=centro(i)
    m.floor(x,alto,z,paso,paso,(columna(i)+fila(i))%2?0x307268:0xebd2a2,M.plain)
  }
  m.at(pose(0,alto,0,0,-Math.PI/2),()=>{
    for(let i=0;i<8;i++){
      const u=(i-3.5)*paso
      letters(m,'ABCDEFGH'[i],[u,-.401,0],[1,0],.028,.031,marfil)
      letters(m,String(i+1),[-.401,u,0],[1,0],.028,.031,marfil)
    }
  })
}

function aro(m,y,r,d,color,mat=M.metal){
  const p=(a,r)=>[r*Math.sin(a),y,r*Math.cos(a)]
  for(let i=0;i<24;i++){
    const a=TAU*i/24,b=TAU*(i+1)/24
    m.quad(p(a,r),p(b,r),p(b,r-d),p(a,r-d),color,mat,undefined,UP)
  }
}

function ficha(color,detalle,dama){
  const m=new Mesh(),y=dama?.042:.023
  m.post(0,0,0,.004,.037,0x162322,M.plain,24)
  m.post(0,.004,0,y-.007,.037,color,M.plain,24)
  m.post(0,y-.003,0,.005,.037,color,M.plain,24,.033)
  aro(m,y+.0025,.031,.003,detalle)
  m.post(0,y+.0025,0,.002,.025,color,M.plain,24,.022)
  if(dama){
    m.post(0,.018,0,.004,.038,laton,M.metal,24)
    // Estrella dorada, visible desde ambos lados del tablero.
    for(let i=0;i<10;i++){
      const p=k=>[Math.sin(k*TAU/10)*(k%2?.009:.021),y+.003,-Math.cos(k*TAU/10)*(k%2?.009:.021)]
      m.tri(p(i),[0,y+.007,0],p(i+1),0xffb936,M.light,UP)
    }
  }
  return m
}

function marca(color,cuadro=false){
  const m=new Mesh()
  if(cuadro)for(const d of [-.043,.043]){
    m.floor(d,.001,0,.006,.092,color,M.light)
    m.floor(0,.001,d,.081,.006,color,M.light)
  }
  else aro(m,.001,.044,.006,color,M.light)
  return m
}

export function prepararMesa(world,site,u,v){
  const {p,y,a,h,m}=site,[x,z]=p(u,v)
  world.city.mesaDamas={x,z,y:y+h(u,v)+alto,yaw:a,access:p(u,v+1.282)}
  const luz=h(u,v)+2.761
  m.post(u,luz,v,.098,.184,0x243e3f,M.metal,16,.059)
  m.post(u,luz-.032,v,.03,.146,0xffedc9,M.lamp,16)
  m.post(u,luz+.096,v,.198,.016,0x243e3f,M.metal)
  world.city.fixture([x,z],y+luz-.051,.377)
  // Las mismas cuatro mallas sirven para cualquier posición y turno.
  world.damasMeshes=[ficha(marfil,0xbc7343,false),ficha(tinta,0x76a5a9,false),
    ficha(marfil,0xbc7343,true),ficha(tinta,0x76a5a9,true),
    marca(0xffb72a),marca(0xfff9d5,true),marca(0x59d9cc,true),marca(0xda7752,true)]
    .map(m=>world.renderer.upload(m))
}

// El botón táctil abarca el damero, sin contar el marco de madera.
// Una ligera inclinación conserva el relieve sin ocultar las casillas.
export function altoDamero(aspect,alto=Infinity){
  const corto=aspect>=1.62 && alto<=740
  const margen=aspect<=1 && alto>520?228:aspect*alto<=600?194:174
  const limite=corto?(aspect*alto<=600?.693:.745):Math.max(.43,(1-margen/alto)/1.2)
  return Math.min(.838*aspect,.745,limite)
}
const distancia=1.162,inclinacion=.249
// Deshacer la perspectiva al tocar el tablero. El área táctil cubre
// también los vértices próximos, que se proyectan más separados.
export const cobertura=1.106
export function casillaTactil(u,v){
  const escala=paso*8*cobertura,sen=Math.sin(inclinacion)
  const z=v*escala/(Math.cos(inclinacion)+v*escala*sen/distancia)
  const x=u*escala*(1-z*sen/distancia)
  return casilla(Math.floor(4+x/paso),Math.floor(4+z/paso))
}
export function vistaDamas({x,y,z,yaw},s,hour,aspect,height){
  const [u,v]=offset([x,z],0,distancia*Math.sin(inclinacion),yaw)
  return {hour,eye:[u,y+distancia*Math.cos(inclinacion),v],target:[x,y,z],
    yaw,hideActor:true,damas:s,fov:2*Math.atan(4*paso/(distancia*altoDamero(aspect,height)))}
}

export function dibujarDamas(world,list,camera){
  const {x,y,z,yaw}=world.city.mesaDamas
  if((x-camera.eye[0])**2+(z-camera.eye[2])**2>18**2)return
  const s=camera.damas||camera.partidaMesa,t=s?.tablero||inicial
  const poner=(id,[u,v],dy=0)=>{
    const [a,b]=offset([x,z],u,v,yaw)
    list.push({mesh:world.damasMeshes[id],model:pose(a,y+.001+dy,b,yaw),cast:id<4})
  }
  const pieza=v=>(v<0?1:0)+(Math.abs(v)===2?2:0)
  const enCurso=s && (s.vuelo || s.saltos)?s.lista[0]:null
  for(let i=0;i<64;i++){
    if(!t[i] || i===enCurso?.desde)continue
    // Las capturas siguen bloqueando la diagonal hasta el último salto.
    if(camera.damas && enCurso?.pasos.some((p,j)=>j<s.saltos && p.captura===i))poner(7,centro(i))
    poner(pieza(t[i]),centro(i))
  }
  if(enCurso){
    const v=s.vuelo,id=pieza(t[enCurso.desde])
    // Si se sale a mitad de salto, apoyar la ficha en la última casilla
    // mientras se ve la mesa desde la plaza. No avanzar la partida.
    if(v && camera.damas){
      const f=smooth(0,v.duracion,v.t)
      poner(id,along(centro(v.de),centro(v.a),f),.271*f*(1-f))
    }else poner(id,centro(s.origen))
  }
  if(!camera.damas || s.fin || s.vuelo)return
  if(s.ultimo && s.turno>0 && !s.saltos)poner(7,centro(s.ultimo.pasos.at(-1).a))
  if(s.turno<0)return
  if(s.origen!==-1)poner(6,centro(s.origen))
  for(const a of opciones(s))poner(4,centro(a))
  poner(5,centro(s.cursor),.001)
}
