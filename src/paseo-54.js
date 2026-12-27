import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { placaCalle } from './mendez-nunez.js'
import { M } from './mesh.js'
import { ventana } from './ventanas.js'

const piedra=0xefe3d5,canto=0xe0cdb7,cal=0xf8f2e7,hierro=0x303131,negro=0x262727

export function acceso54(m,t,w,h,detalle){
  const casa=t.number==='2',borde=casa?0x665442:0x968b81
  paño(m,0,h/2-.224,.027,w,h+.453,borde,M.marble,[0,0,w/2.5,h/2])
  paño(m,0,1.411,.05,w-.213,2.947,casa?0x443930:0x506365,casa?M.iroko:M.glass)
  if(!detalle)return true
  paño(m,0,2.37,.081,w-.172,.059,borde,M.metal)
  paño(m,0,1.174,.094,.069,2.366,borde,M.metal)
  for(const s of [-1,1]){
    if(casa)paño(m,s*w*.232,1.61,.067,w*.377,1.289,0x354349,M.glass)
    m.box(s*.131,1.125,.129,.031,.51,.077,0xb7af97,M.chrome)
  }
  paño(m,0,3.126,.057,.331,.257,negro,M.metal)
  letters(m,t.number,[0,3.127,.074],[1,0],casa?.146:.269,.19,cal)
  return true
}

function luna(m,x,y,w,alto,anuncio,detalle){
  const h=alto-y-.384
  paño(m,x,y+h*.5+.231,.029,w,h,0xa29990,M.marble)
  paño(m,x,y+h*.5+.231,.054,w-.114,h-.118,0x99a9a7,M.glass)
  m.box(x,y+.236,.05,w+.103,.118,.185,0xb4a59b,M.marble)
  if(!detalle)return
  for(let i=1,n=Math.ceil(w/2.6);i<n;i++)paño(m,x+w*(i/n-.5),y+h*.5+.231,.068,.025,h,0x8c9393,M.metal)
  if(!anuncio)return
  // Cartel visto durante el festival. Mantenerlo sin teléfonos.
  const ancho=Math.min(3.127,w-.245)
  paño(m,x,y+1.431,.085,ancho,.865,negro,M.plain)
  paño(m,x-ancho*.232,y+1.43,.094,ancho*.459,.558,cal,M.plain)
  letters(m,'Localiza',[x-ancho*.232,y+1.437,.106],[1,0],ancho*.395,.269,negro)
  letters(m,'ALQUILA',[x+ancho*.229,y+1.437,.106],[1,0],ancho*.396,.284,cal)
}

// La barandilla se abre al pie y vuelve a cerrarse en el pasamanos.
// Usar tres bandas de forja en lugar de un cilindro por barrote.
function canasto(m,x,y,w,d,detalle){
  m.box(x,y-.067,d*.5,w+.128,.127,d+.115,canto,M.marble)
  const tramo=(u,h,z)=>[x+u*w*.5,y+h,z]
  const curva=[[0,d-.062],[.253,d+.109],[.753,d],[.908,d]]
  for(let k=1;k<curva.length;k++){
    const [a,p]=curva[k-1],[b,q]=curva[k]
    m.quad(tramo(-1,a,p),tramo(1,a,p),tramo(1,b,q),tramo(-1,b,q),hierro,M.rail,[0,a,w,b])
    if(detalle)for(const s of [-1,1])
      m.quad(tramo(s,a,.075),tramo(s,a,p),tramo(s,b,q),tramo(s,b,.075),hierro,M.rail,[0,a,d,b])
  }
  m.box(x,y+.911,d,w+.059,.063,.062,hierro,M.metal)
  if(detalle)for(const s of [-1,1])m.box(x+s*w/2,y+.91,d/2,.055,.057,d,hierro,M.metal)
}

export function esquina54({m,i,w,y,nivel,top,cota,detalle}){
  const poeta=i!==0,n=poeta?6:3,d=(w-.633)/n,piso=(top-nivel-.519)/3
  paño(m,0,(y+nivel)*.5,0,w,nivel-y,0xe3d6c9,M.marble,[0,0,w/3,(nivel-y)/3])
  paño(m,0,(nivel+top)*.5,0,w,top-nivel,piedra,M.plaster,[0,0,w/3,(top-nivel)/3])
  const vidrio=(l,r,anuncio=false)=>{
    const x=(l+r-w)/2
    luna(m,x,cota(x),r-l,nivel-.654,anuncio,detalle)
  }
  if(poeta){
    vidrio(w-6.426,w-.834,true)
    if(detalle){
      placaCalle(m,w/2-.791,nivel-.389,'POETA VILLAESPESA')
      const a=3.276-w/2
      paño(m,a,cota(a)+1.751,.054,.825,1.478,0xcac1b2,M.metal)
      m.box(a+.139,cota(a)+1.618,.099,.069,.112,.066,hierro,M.metal)
    }
  }else{
    vidrio(.736,w-5.62,true)
    vidrio(w-5.308,w-3.792)
    vidrio(w-1.189,w-.142)
  }
  m.box(0,nivel-.116,.141,w+.112,.237,.367,canto,M.marble)
  for(let j=0;j<3;j++){
    const a=nivel+j*piso
    if(j)m.box(0,a-.118,.098,w+.105,.195,.303,canto,M.marble)
    for(let k=0;k<n;k++){
      const x=d*(k+.5-n/2),z=piso*(j===1?.715:.65),ancho=j===1?1.347:1.291
      const cerrado=(k+2*j)%5,alto=Math.min(z-.078,cerrado*.51+(poeta?.267:.39))
      ventana(m,x,a+.13+z/2,.053,ancho,z,0x8e7961,0x484644,detalle,2,true)
      paño(m,x,a+z+.078-alto/2,.164,ancho-.152,alto,0xb1a692,M.shutter,[0,0,1.2,alto])
      canasto(m,x,a+.116,j===1?2.16:1.775,j===1?.635:.376,detalle)
      if(!detalle)continue
      m.box(x,a+z+.217,.112,ancho+.469,.166,.326,cal,M.marble)
      if(j===0){
        m.box(x,a+z+.326,.103,.341,.269,.287,canto,M.marble)
        for(const s of [-1,1])m.box(x+s*.785,a+.075+z/2,.092,.183,z+.038,.198,cal,M.marble)
      }
    }
  }
  const alto=top-nivel-.452
  for(const s of [-1,1]){
    const x=s*(w/2-.227)
    m.box(x,nivel+alto/2,.088,.48,alto,.203,canto,M.marble)
    if(!detalle)continue
    for(let j=0;j<8;j++)m.box(x,nivel+piso*(j+.5)/8,.187,.736,piso/8-.039,.141,piedra,M.marble)
    m.box(x,nivel+piso*2,.183,.196,piso*2-.48,.16,cal,M.marble)
  }
  m.box(0,top-.513,.154,w+.364,.256,.43,canto,M.marble)
  m.box(0,top-.288,.24,w+.532,.208,.578,cal,M.marble)
  m.box(0,top-.087,.079,w+.139,.215,.249,canto,M.marble)
}
