import { linen } from './brisa.js'
import { edificio } from './fincas.js'
import { letters } from './lettering.js'
import { contorno, frente, maceta, volumen } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { M, tint } from './mesh.js'
import { compressor, coolingShade, panel, windowFrame } from './viviendas.js'

const cal=0xfffaeb,crema=0xe6d7b6,gris=0xa79993,negro=0x323434
const tela=[0x658654,0xfffcf4,0x366396,0xb04637,0xf5c779,0x557c7b]

export function portal(m,x,y,n,detalle,c=negro,moldura=crema){
  panel(m,x,y-.227,.019,1.591,2.658,moldura,M.plaster)
  panel(m,x,y-.158,.042,1.32,2.453,c,M.metal)
  if(!detalle)return
  for(const s of [-1,1]){
    panel(m,x+s*.313,y+.128,.063,.527,2.061,0x243038,M.window)
    panel(m,x+s*.313,y+.149,.074,.531,2.025,gris,M.rail,[0,0,.517,1])
    panel(m,x+s*.063,y+.814,.095,.028,.329,cal,M.chrome)
  }
  panel(m,x,y+1.052,.089,1.312,.076,c,M.metal)
  m.box(x,y+.031,.069,1.51,.131,.173,crema,M.marble)
  if(n){
    panel(m,x+.767,y+2.361,.042,.297,.219,0x233d55,M.porcelain)
    letters(m,String(n),[x+.767,y+2.468,.066],[1,0],.238,.207,cal)
  }
}

export function hueco(m,x,y,v,w,k,detalle,reja=false,h=1.263){
  if(!detalle){
    panel(m,x,y,v+.032,w,h,k%4===0?crema:0x505b64,k%4===0?M.shutter:M.window)
    return
  }
  windowFrame(m,x,y,v+.033,w,h,k)
  if(reja){
    panel(m,x,y-.036,v+.173,w+.092,h+.082,k%3?negro:cal,M.rail,[0,0,w,1])
    for(const dy of [.014,.78*h,h])panel(m,x,y+dy,v+.179,w+.119,.037,gris,M.metal)
  }
}

function tendedero(m,x,y,k){
  for(const s of [-1,1])m.tube([x+s*.734,y,.056],[x+s*.734,y,.594],.02,.024,gris,M.metal,4,false)
  m.box(x,y,.574,1.481,.018,.018,gris,M.metal)
  for(const s of [-1,1])linen(m,[x+s*.344-.318,y+.015,.574],[x+s*.344+.318,y+.015,.574],
    .416+s*.146,tela[(k+s+1)%6])
}

// Dos cuerpos vuelan sobre la planta baja. El tendedero del descansillo
// queda entre ambos. Hay terrazas abiertas y otras cerradas con aluminio.
function galeria(m,x,y,v,w,c,k,detalle){
  const cerrada=k%3===0
  hueco(m,x,y+.154,0,w-.282,k,detalle,false,2.203)
  for(const s of [-1,1]){
    m.box(x+s*(w/2-.078),y+1.481,v/2,.156,2.988,v,c,M.plaster)
    m.box(x,y+1.481+s*1.485,v/2,w,.124,v,c,M.plaster)
  }
  m.box(x,y+.312,v-.043,w,.721,.089,c,M.plaster,false)
  if(!detalle)return
  for(const i of [-1,0,1])panel(m,x+i*w*.236,y+.275,v+.019,w*.121,.081,negro,M.metal)
  panel(m,x,y+.648,v+.026,w-.159,.394,negro,M.rail,[0,0,w,1])
  m.box(x,y+1.057,v,w-.124,.056,.046,negro,M.metal)
  if(cerrada)windowFrame(m,x,y+1.073,v-.11,w-.297,1.589,k,false)
  else if(k%4===1)coolingShade(m,x,y+2.51,v-.037,w-.183,tela[k%6],.884)
}

function fachada(m,w,base,techo,color,n,detalle){
  const inicio=3.649,piso=(techo-inicio-.324)/3
  const ancho=w/2-1.071,terraza=ancho*.501,v=.535
  portal(m,0,base,n,detalle,negro,color)
  for(let j=0;j<3;j++){
    const y=inicio+j*piso
    for(const s of [-1,1])for(let i=0;i<5;i++)
      panel(m,s*.678,y+.159+i*.186,.027,.419,.148,0x605850,M.metal)
  }
  for(const s of [-1,1]){
    const x=s*(w/2-ancho/2),interior=x-s*(ancho-terraza)/2,exterior=x+s*terraza/2
    for(const u of [interior,exterior])hueco(m,u,base+1.242,0,1.75,n+s,detalle,true,1.516)
    if(detalle && n===6 && s>0)maceta(m,interior-.184,base+1.266,.193,.137)
    // El paño del dormitorio es ciego entre las ventanas.
    m.box(exterior,(inicio+techo)/2,v/2,ancho-terraza,techo-inicio,v,color,M.plaster,false)
    for(let j=0;j<3;j++){
      const y=inicio+j*piso,k=n+9*j+s
      galeria(m,interior,y,v,terraza,color,k,detalle)
      hueco(m,exterior,y+.844,v,1.739,k,detalle)
      if(detalle && k%4===1)compressor(m,exterior+s*.909,y+.412,v,k)
    }
    m.box(x,techo-.192,v*.49,ancho,.373,v,color,M.plaster)
    m.box(x,inicio-.043,v*.5,ancho,.122,v+.061,tint(color,.719),M.plaster)
  }
}

function bloque(n,color){
  return (m,b,city,detalle)=>volumen(m,b,city,color,({i,w,low,base,wall})=>{
    if((i===1 && n!==2) || (i===3 && n!==10))return wall()
    const bajo=n===6?0x818b5d:n===10?0xf8ecd6:cal
    wall(-w/2,w/2,low,3.627,bajo)
    wall(-w/2,w/2,3.627,b.height)
    panel(m,0,low,.011,w,base+1.029-low,n===10?0x977562:gris,n===10?M.granito:M.plaster,[0,0,w/4.2,.764])
    panel(m,0,base+1.021,.021,w,.038,0x89726a)
    if(i===0)return fachada(m,w,base,b.height,color,n,detalle)
    const testero=i!==2,ejes=testero?2:6
    for(let j=0;j<4;j++)for(let k=0;k<ejes;k++){
      const x=w*((k+.5)/ejes-.5),y=j?3.628+(j-1)*3.018+.863:base+1.21
      const t=n+3*j+k
      hueco(m,x,y,0,testero?.797:1.55,t,detalle,j===0)
      if(!testero && detalle && j>0 && t%5===1)tendedero(m,x,y,t)
    }
    if(i===1 && detalle){
      m.box(-w/2+.427,3.439,.042,.651,.406,.089,0x283e51,M.porcelain)
      for(const [j,l] of ['CALLE','REMO'].entries())
        letters(m,l,[-w/2+.427,3.511-.153*j,.102],[1,0],.515,.156,cal)
    }
  })
}

export function bergantin(city){
  for(const [x,z,n,color] of [[-1209.71,89.55,10,0xeee2be],[-1193.22,95.2,6,0xaab484],[-1177.29,100.66,2,0xdf765a]]){
    const b=edificio(city,{nombre:'',real:[x,z,0],dibuja:bloque(n,color),portalPropio:true})
    if(!b)continue
    const centro=frente(contorno(b),0).w/2
    alta(city,b,0,centro-.701,centro+.701,'door','',String(n),null,'Calle Bergantín')
  }
}
