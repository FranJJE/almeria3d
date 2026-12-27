import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { terminal } from './tiendas.js'
import { cristalera, ventana } from './ventanas.js'

const rosa=0xd1977d,barro=0xbf806a,cal=0xfaf5e9,azul=0x143682,perfil=0x665144,metal=0xa59486

function letrero(m,x,y,w){
  m.box(x,y,.173,w,.436,.179,cal,M.porcelain)
  const u=x+w*.347
  letters(m,'Deutsche Bank',[x-w*.084,y,.271],[1,0],Math.min(1.644,w*.651),.194,azul)
  paño(m,u,y,.272,.261,.261,azul,M.metal)
  paño(m,u,y,.276,.196,.196,cal,M.metal)
  m.quad([u-.082,y-.08,.28],[u-.027,y-.08,.28],[u+.082,y+.08,.28],[u+.027,y+.08,.28],azul,M.metal)
}

// El cajero asoma por la luna de la izquierda. La puerta, enmarcada
// en blanco, queda al otro extremo del revestimiento de piedra rojiza.
export function banco52(m,t,w,h,detalle){
  const altura=h-.747
  paño(m,0,h*.5-.244,.017,w,h+.488,rosa,M.marble,[0,0,w/2.57,h/2.57])
  const izquierda=-w*.196,d=w*.456,derecha=w*.329
  paño(m,izquierda,altura*.5,.047,d,altura-.179,cal,M.metal)
  paño(m,izquierda,altura*.5,.067,d-.094,altura-.259,0x596668,M.glass)
  paño(m,derecha,altura*.5,.038,w*.287,altura+.06,cal)
  paño(m,derecha-.213,altura/2-.121,.057,w*.202,altura-.334,0x556365,M.glass)
  if(detalle){
    paño(m,derecha-.221,altura/2-.121,.079,.081,altura-.334,cal)
    paño(m,derecha-.218,altura-.536,.081,w*.205,.081,cal)
    m.box(derecha-.107,1.116,.122,.043,.487,.069,metal,M.chrome)
  }
  letrero(m,izquierda,h-.437,d)
  letrero(m,derecha,h-.437,w*.281)
  const x=izquierda-d*.278
  paño(m,x,1.235,.085,.975,2.218,0xe3e0d2,M.metal)
  if(!detalle)return true
  terminal(m,x)
  // Una hoja informativa suspendida al otro lado de la cristalera.
  paño(m,izquierda+.613,1.624,.091,.561,.938,azul,M.plain)
  for(let i=0;i<5;i++)paño(m,izquierda+.613,1.891-.069*i,.101,i===4?.238:.419,.017,cal,M.plain)
  m.box(derecha,.031,.128,w*.298,.117,.361,0xc0bdb4,M.marble)
  m.box(-w/2+.189,2.267,.073,.301,.238,.082,perfil,M.metal)
  letters(m,'52',[-w/2+.189,2.267,.122],[1,0],.236,.167,cal)
  return true
}

export function portal52(m,t,w,h,detalle){
  paño(m,0,h/2-.229,.02,w,h+.458,0xad8e7d,M.marble)
  cristalera(m,0,.026,w-.227,h-.311,perfil,0x282e31,detalle)
  if(detalle){
    paño(m,0,h-.388,.169,w-.239,.439,perfil,M.metal)
    letters(m,'52',[0,h-.388,.184],[1,0],.438,.28,cal)
    m.box(w/2-.23,1.285,.197,.211,.456,.089,metal,M.metal)
  }
  return true
}

function antepecho(m,x,y,z,w,detalle){
  m.box(x,y+.724,z,w,1.448,.187,rosa,M.marble)
  m.box(x,y+1.452,z+.01,w,.081,.235,perfil,M.metal)
  if(!detalle)return
  const partes=Math.round(w/1.968)
  for(let j=0;j<=partes;j++){
    const u=x+w*(j/partes-.5)
    m.box(u,y+.713,z+.086,.139,1.392,.163,barro,M.marble)
  }
}

function galeria(m,x,y,z,w,h,abierta,detalle,j){
  if(abierta){
    paño(m,x,y+h*.5,.087,w,h,0x8e665c,M.brick)
    ventana(m,x,y+h*.496,.127,w*.743,h*.801,perfil,0x45464b,detalle,4)
  }else{
    const c=j%3===0?cal:metal
    ventana(m,x,y+(h+1.44)/2,z,w,h-1.446,c,j%4?0x546375:0x9d8b7b,detalle,Math.ceil(w/1.456))
    if(detalle && j%2){
      const d=(h-1.59)*(j%3===2?.482:.836)
      paño(m,x,y+h-.107-d*.5,z+.105,w-.193,d,j%3?0xb9a191:cal,M.shutter,[0,0,w*.7,d])
    }
  }
  antepecho(m,x,y,z+.04,w,detalle)
}

export function torre52({m,i,w,y,nivel,top,plantas,detalle}){
  if(i===2 || i===3){
    // Dos tramos de la medianera se ven por encima del 54. La rotulación
    // queda sobre el más cercano al Paseo, por debajo de la azotea.
    paño(m,0,(y+top)/2,.002,w,top-y,0xe0c2a8,M.plaster,[0,0,w/6,(top-y)/6])
    if(i===3){
      const ancho=Math.min(8.239,w)
      for(const [j,l] of ['EDIFICIO','CATALANA','OCCIDENTE'].entries())
        letters(m,l,[(w-ancho)/2-.136,top-5.643-j*.928,.062],[1,0],ancho*(j?.819:.493),j?.795:.421,0x756858)
    }
    return
  }
  paño(m,0,(y+top)/2,0,w,top-y,barro,M.brick,[0,0,w/4.83,(top-y)/4.83])
  const h=(top-nivel-.33)/(plantas-1),c=-w*.083,vuelo=1.173
  m.box(0,nivel-.137,vuelo*.51,w,.272,vuelo+.219,0xbcae9e,M.marble)
  for(let j=0;j<plantas-1;j++){
    const a=nivel+j*h,d=j===0?.146:vuelo,abierta=j===1 || j===3 || j===4 || j===7
    galeria(m,(c-w/2)/2,a,.158,w/2+c-.353,h,false,detalle,j)
    galeria(m,(c+w/2)/2,a,d,w/2-c-.25,h,abierta,detalle,j+2)
    if(!j)continue
    m.box((c+w/2)/2,a,d/2,w/2-c+.097,.169,d+.202,0xdec8b6,M.marble)
    for(const x of [c+.044,w/2-.109])m.at(pose(x,a,d*.5,x>0?Math.PI/2:-Math.PI/2),()=>{
      paño(m,0,h*.5,0,d,h,barro,M.brick)
      if(!abierta)paño(m,0,(h+1.438)/2,.016,d-.189,h-1.54,0x6a7377,M.window)
    })
  }
  m.box(0,top-.187,vuelo*.51,w+.083,.375,vuelo+.26,perfil,M.marble)
}
