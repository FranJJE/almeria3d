import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { M } from './mesh.js'

export const direccion='Plaza de San Sebastián'
const cal=0xfff9ef,plata=0xded7c8,gris=0x465057,cristal=0x64757c

// El dintel se mide desde el mismo plano que los demás paños de la
// finca. En un volumen sobre zócalo sólo se diseñan las plantas altas.
export function alzado(city,b,i,fn,h){
  ;(b.frentesCentro??=[])[i]=fn
  if(h)(b.dintelesCentro??=[])[i]=city.land.base(b.cx,b.cz)+h
}

export function porteria(m,t,w,h,detalle){
  const fondo=0x483e38,d=Math.min(w-.296,1.63),alto=h-.416
  paño(m,0,h/2-.173,.046,w,h+.346,0xcbbb9e,M.granito)
  paño(m,0,alto/2,.067,d,alto,fondo,M.metal)
  for(const s of [-1,1]){
    const x=s*d*.251
    paño(m,x,alto*.553,.086,d*.5-.128,alto-.613,0x354347,M.window)
    if(detalle)m.box(s*.114,1.216,.143,.044,.369,.086,plata,M.chrome)
  }
  m.box(0,alto-.421,.128,d,.066,.094,fondo,M.metal)
  if(detalle){
    m.box(w/2-.136,1.494,.084,.173,.317,.082,gris,M.metal)
    for(let i=0;i<5;i++)paño(m,w/2-.135,1.409+i*.046,.136,.128,.021,plata)
  }
  m.box(0,h-.201,.084,.421,.353,.128,fondo,M.metal)
  letters(m,t.number,[0,h-.194,.162],[1,0],.339,.281,cal)
  return true
}

export function cristalera(m,x,y,w,h,detalle,marco=gris,textura=M.services,fila=3){
  const a=fila/4
  paño(m,x,y+h/2,.044,w,h,marco,M.metal)
  paño(m,x,y+h/2,.074,w-.184,h-.197,0xf6efea,textura,[.018,a+.004,.982,a+.245])
  if(!detalle)return
  const n=Math.max(2,Math.round(w/1.316))
  for(let i=1;i<n;i++)m.box(x+w*(i/n-.5),y+h/2,.107,.068,h,.093,marco,M.metal)
  paño(m,x,y+h-.324,.112,w,.059,marco,M.metal)
  m.box(x,y+.094,.09,w,.17,.178,marco,M.metal)
}

export function ventana(m,x,y,w,h,semilla,detalle,perfil=plata,fondo=cristal){
  paño(m,x,y+h/2,.034,w+.143,h+.132,perfil,M.marble)
  paño(m,x,y+h/2,.058,w,h,fondo,M.window)
  if(detalle){
    paño(m,x,y+h/2,.081,.074,h,perfil,M.metal)
    m.box(x,y-.07,.072,w+.209,.131,.217,perfil,M.marble)
  }
  const alto=(semilla%11)*h/11
  if(alto>.373)paño(m,x,y+h-alto/2,.109,w,alto,semilla%3?0xe9e0ca:0xd9cdb5,M.shutter,[0,0,w,alto])
}

export function balcon(m,x,y,w,d,detalle,color=0x416057,claro=cal){
  m.box(x,y-.111,d/2,w,.201,d+.097,claro,M.marble)
  paño(m,x,y+.447,d,w,.884,color,M.rail,[0,0,w,1])
  m.box(x,y+.886,d,w,.068,.066,color,M.metal)
  if(!detalle)return
  for(const s of [-1,1]){
    const u=x+s*(w/2-.036)
    m.box(u,y+.451,d,.065,.892,.058,color,M.metal)
    m.box(u,y+.885,d/2,.061,.059,d,color,M.metal)
    m.quad([u,y,0],[u,y,d],[u,y+.887,d],[u,y+.887,0],color,M.rail,[0,0,d,1])
  }
  for(const t of [.124,.625])paño(m,x,y+t,d+.036,w,.044,color,M.metal)
}
