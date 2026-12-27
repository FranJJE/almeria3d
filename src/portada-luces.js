import { M } from './mesh.js'

// La noria, las casetas y el escenario comparten esta trama. El material
// conserva el brillo medio al alejarse y evita una malla por bombilla.
export function bulbs(m,x,y,z,w,h,color=0xffebc3,pitch=.073){
  const u=w*.5,v=h*.5
  m.quad([x-u,y-v,z],[x+u,y-v,z],[x+u,y+v,z],[x-u,y+v,z],color,M.bulbs,
    [0,0,Math.max(1,Math.round(w/pitch)),Math.max(1,Math.round(h/pitch))])
}

export const oro=0xffec9e,crema=0xffe6aa,cal=0xfffcf4,sombra=0xba8b51
export const hierro=0x291e1a,madera=0x542a22,cristal=0xb2d9ed,blanco=0xeaf7ff

// Las hileras de la portada perfilan las molduras. Los rectángulos
// blancos continuos se reservan para el contorno interior del vidrio.
export function fila(m,x,y,z,w,h=.115){
  bulbs(m,x,y,z,w,h,oro,.142)
}

export function marco(m,x,y,z,w,h,pie=true){
  for(const s of [-1,1])fila(m,x+s*w/2,y,z,.115,h)
  fila(m,x,y+h/2,z,w)
  if(pie)fila(m,x,y-h/2,z,w)
}

// Pletinas y adornos planos recortados sobre el frente del balcón.
export function cinta(m,x,y,z,u,v,d,color=hierro,mat=M.metal){
  const w=Math.hypot(u-x,v-y),a=(u-x)*d/(2*w),b=(v-y)*d/(2*w)
  m.quad([x+b,y-a,z],[u+b,v-a,z],[u-b,v+a,z],[x-b,y+a,z],color,mat,
    [0,0,mat===M.bulbs?Math.round(w/.142):1,1])
}
