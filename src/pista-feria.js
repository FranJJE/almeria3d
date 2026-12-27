import { LandmarkMesh } from './landmark-mesh.js'
import { letters } from './lettering.js'
import { M, Mesh } from './mesh.js'
import { offset, pose } from './math.js'
import { bulbs } from './portada-luces.js'

export const plata=0xd0d8dd,oro=0xffd25c,blanco=0xfff8e4,cielo=0x6adbff,azul=0x1961bd
export const rojo=0xd8223f,noche=0x1a1935,verde=0x41fb92,rosa=0xff559e

// Las lonas y los rótulos van en la malla fija. Sólo los mecanismos se
// suben al arrancar. Cada copia reconstruye su matriz a partir del tiempo.
export function* atraccion(world,solid,tipo,x,z,a){
  const {ancho:w,fondo:d,alto:h,estructura,detalle,moviles,alcance}=tipo
  if(!solid(x,z,w,d,a,h))return
  const {city}=world
  const y=city.land.platform(x,z,w/2+.033,d/2+.033,a,2.52)
  const p=(u,v)=>offset([x,z],u,v,a)
  const matriz=(u,b,v,angulo=0,giro=0)=>{
    const [ex,ez]=p(u,v)
    return pose(ex,y+b,ez,a+angulo,0,giro)
  }
  const radio=Math.hypot(w/2,d/2,h/2)+3.6
  const fijo=(dibujar,rango)=>{
    const m=new LandmarkMesh()
    m.at(matriz(0,0,0),()=>dibujar(m,w,d))
    world.attachLandmark(x,z,m,radio,rango,.46)
  }
  const parte=(dibuja,lejos,...movimientos)=>{
    const m=new Mesh(512)
    dibuja(m)
    world.movingPart(m,x,z,lejos,...movimientos)
  }
  fijo(estructura,alcance)
  yield
  fijo(detalle,141)
  for(const s of [-1,1])city.fixture(p(s*w*.394,d*.48),y+3.46,.762)
  yield
  yield* moviles(matriz,parte)
  return true
}

// Tarima de chapa, dos líneas de lámparas y cerramiento sobre el borde.
// Las vallas cortas se repiten con el mismo paso en las cuatro fachadas.
export function tarima(m,w,d,c,luz){
  m.box(0,-.041,0,w-.072,1.116,d-.072,c,M.metal)
  m.box(0,.542,0,w,.079,d,plata,M.metal,false)
  m.floor(0,.586,0,w-.211,d-.211,plata,M.diamond,[0,0,w*.857,d*.857])
  for(const s of [-1,1]){
    m.box(0,.348,(d/2-.038)*s,w,.156,.036,luz,M.lamp)
    m.box(s*(w/2-.038),.348,0,.036,.156,d,luz,M.lamp)
  }
}

export function balaustres(m,w,d,c,luz){
  const lado=(l,v)=>{
    const n=Math.ceil((l-.5)/2.46),paso=(l-.5)/n
    for(let i=0;i<=n;i++){
      const u=(i-n/2)*paso
      m.post(u,.561,v,1.138,.047,c,M.metal,5)
      if(i===n)continue
      const x=u+paso*.5
      m.box(x,1.645,v,paso,.091,.088,plata,M.metal)
      m.box(x,.811,v,paso,.201,.068,c,M.metal)
      m.box(x,1.556,v,paso-.085,.046,.048,luz,M.lamp)
      for(let j=1;j<=6;j++)m.box(u+paso*j/7,1.231,v,.031,.684,.033,plata,M.metal)
    }
  }
  for(const s of [0,Math.PI]){
    m.at(pose(0,0,0,s),()=>lado(w,d/2-.25))
    m.at(pose(0,0,0,s+Math.PI/2),()=>lado(d,w/2-.25))
  }
}

export function cartel(m,nombre,x,y,z,w,h,color,iluminado=blanco){
  m.box(x,y,z,w,h,.14,color,M.metal)
  for(const s of [-1,1]){
    for(const dy of [-1,1])bulbs(m,x,y+dy*h*.424,z+.082*s,w,.114,iluminado,.109)
    letters(m,nombre,[x,y,z+.089*s],[s,0],w-.39,h*.983,iluminado,null,M.backlit)
  }
}

export function taquilla(m,x,z,a,color,luz){
  m.at(pose(x,.592,z,a),()=>{
    m.box(0,1.147,0,1.913,2.294,1.79,color,M.metal)
    m.box(0,1.52,.905,1.575,1.034,.046,0x334362,M.glass)
    m.box(0,1.019,.977,1.867,.109,.424,plata,M.metal)
    m.box(0,2.244,0,2.067,.181,1.982,luz,M.lamp)
    for(const s of [-1,1]){
      m.box(s*.871,1.52,.931,.07,1.213,.062,plata,M.metal)
      m.box(s*.961,1.566,0,.03,.919,1.433,0x364166,M.glass)
    }
    cartel(m,'FICHAS',0,2.654,.802,2.155,.737,noche,luz)
    for(let i=-1;i<=1;i++)bulbs(m,i*.523,.495,.918,.366,.596,luz)
  })
}
