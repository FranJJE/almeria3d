import { comedorCueva } from './cueva-heredia.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { vitrina } from './purchena-vanos.js'
import { terminal } from './tiendas.js'
import { ventana } from './ventanas.js'

const cal=0xfff8ea,arena=0xd9cbb9,cuero=0x875b3b,granate=0x85352e
const carbon=0x302a29,laton=0xd2a55d,vidrio=0x425658,aluminio=0xd7d5ca,verde=0x00654f
const rosa=0xdeaca1,marfil=0xf5ebd7

// Los huecos se abren en el muro para dar fondo a los escaparates sin
// adelantar un mostrador o los peldaños a la franja de paso.
export function revestir({m,w,y,top,filas=[],cota},color){
  let x=-w/2
  for(const t of filas){
    const l=t.l-w/2,r=t.r-w/2,u=(l+r)/2
    const base=cota(u)+2.752
    paño(m,(l+x)/2,(y+top)/2,0,l-x,top-y,color,M.marble)
    paño(m,u,(base+top)/2,0,r-l,top-base,color,M.marble)
    x=r
  }
  paño(m,(w/2+x)/2,(y+top)/2,0,w/2-x,top-y,color,M.marble)
}

export function portalPlaza(m,t,w,h,detalle){
  const perfil=t.number==='7'?0x655341:carbon,n=2.531
  paño(m,0,h/2-.229,.027,w,h+.458,arena,M.marble)
  m.box(0,n*.5,.049,w-.323,n,.083,perfil,M.metal)
  for(const s of [-1,1]){
    const x=(w-.436)*s/4
    paño(m,x,1.416,.096,w/2-.299,2.067,vidrio,M.window)
    if(detalle){
      paño(m,x,.449,.113,w*.5-.24,.311,perfil,M.metal)
      m.box(.113*s,1.172,.163,.044,.716,.11,laton,M.chrome)
      m.box(x,2.117,.114,w/2-.221,.054,.084,perfil,M.metal)
    }
  }
  paño(m,0,n+.246,.084,w-.338,.492,perfil,M.metal)
  letters(m,t.number,[0,n+.243,.098],[1,0],.564,.421,marfil)
  if(detalle){
    m.box(w/2-.107,1.449,.081,.144,.431,.073,carbon,M.metal)
    for(let i=0;i<5;i++)paño(m,w/2-.107,1.334+i*.056,.121,.081,.027,aluminio,M.chrome)
    m.box(0,.067,.067,w-.115,.121,.292,arena,M.marble)
  }
  return true
}

function botellero(m,x,w,y){
  m.box(x,y,-.274,w,.057,.22,cuero,M.iroko)
  for(let i=0;i<9;i++){
    const u=x+w*(i-4)/9.31,c=[0x304837,0x765034,0x282e26][i%3]
    m.post(u,y+.023,-.271,.245,.052,c,M.glass,5)
    m.post(u,y+.257,-.271,.113,.025,c,M.glass,5,.018)
    paño(m,u,y+.141,-.215,.089,.111,i%2?granate:cal)
  }
}

function barra(m,x,w,h,detalle,puerta){
  const y=puerta?.031:.596
  vitrina(m,x,w,h,y,cal,M.grocers,1,detalle,puerta,.847)
  if(!detalle)return
  paño(m,x,(h+y)/2,-.833,w,h-y,0x4a3733,M.iroko)
  paño(m,x,(h+y)/2,-.816,w-.217,h-y-.171,0x211c1a)
  if(!puerta){
    m.box(x,.647,-.492,w,.792,.524,cuero,M.iroko)
    m.box(x,1.039,-.488,w,.073,.596,arena,M.marble)
    botellero(m,x,w-.127,1.107)
  }
  for(const s of [-1,1]){
    const u=x+s*w*.267
    m.post(u,h-.452,-.223,.459,.011,carbon,M.metal,4)
    m.post(u,h-.513,-.223,.119,.101,laton,M.metal,7,.053)
    m.post(u,h-.528,-.223,.026,.097,0xffdb94,M.lamp,7)
  }
}

export function laUva(m,t,w,h,detalle){
  const alto=h-.932
  const ancho=w*.473,x=ancho/2-w/2
  barra(m,x,ancho,alto,detalle,false)
  barra(m,w*.12,w*.29,alto,detalle,true)
  vitrina(m,w*.383,w*.232,alto,.034,carbon,M.window,1,detalle)
  paño(m,x,.136,.096,ancho,.924,cal,M.marble)
  paño(m,x,.318,.108,ancho-.332,.332,0x9b9b9a,M.shutter)
  if(detalle){
    paño(m,w*.383,alto*.5,-.137,w*.225,alto-.123,carbon,M.rail,[0,0,1.8,2])
    for(let j=0;j<3;j++)
      m.box(w*.12,.028+j*.166,-.089-j*.139,w*.288,.157,.142,aluminio,M.marble)
    for(const f of [-.024,.266,.495])m.box(f*w,alto*.477,.111,.082,alto*1.05,.172,carbon,M.metal)
  }
  // Lamas tostadas, placa verde y racimo rojizo del frente del 7.
  const placa=alto+.453
  m.box(0,placa,.434,w,.959,.918,0xc39979,M.iroko)
  if(detalle)for(let i=1;i<=9;i++)paño(m,0,alto-.029+i*.096,.895,w,.016,0x96765e,M.iroko)
  m.box(-.621,placa,.913,3.126,.529,.093,verde,M.metal)
  letters(m,'La Uva Roja',[-.633,placa+.05,.968],[1,0],2.652,.33,cal)
  if(detalle)letters(m,'BAR RESTAURANTE',[-.633,placa-.159,.968],[1,0],1.853,.133,cal)
  const eje=-2.671
  m.tube([eje,placa,.91],[eje,placa,.977],.583,.583,verde,M.metal,24)
  for(let i=0;i<3;i++)for(let j=0;j<3-i;j++){
    const u=eje+.212*(j+i/2-1),y=placa+.194-i*.18
    m.tube([u,y,.979],[u,y,1.017],.117,.117,i===1?0xe24634:0xf1503d,M.plaster,9)
  }
  return true
}

export function bajoSiete(datos){
  const {m,w,top}=datos
  revestir(datos,0xc4a791)
  m.box(1.745-w*.5,top-.359,.413,3.518,.708,.914,0xbc9986,M.marble)
}

export function bajoSeis(datos){
  const {m,w,y,nivel,top,detalle}=datos
  paño(m,0,(y+top)/2,0,w,top-y,0xe9d2b0,M.marble)
  for(const [x,d] of [[-3.98,2.134],[0,4.939],[3.964,1.96]]){
    ventana(m,x,nivel+1.178,.031,d,1.718,cuero,vidrio,detalle,Math.round(d/.809))
    paño(m,x,nivel+1.178,.143,d,1.721,carbon,M.rail,[0,0,d,1.13])
    if(detalle)for(const h of [-.627,.621])m.box(x,nivel+1.178+h,.157,d,.043,.063,carbon,M.metal)
  }
  const izq=2.481-w/2
  m.box(1.139,nivel-.242,.072,w-2.31,.632,.251,arena,M.marble)
  for(const [x,d] of [[izq+2.787,5.417],[4.19,2.654]]){
    paño(m,x,nivel-1.159,.053,d,1.194,vidrio,M.window)
    paño(m,x,nivel-1.159,.134,d,1.197,carbon,M.rail,[0,0,d,.807])
  }
  if(detalle){
    terminal(m,1.371)
    m.box(2.573,nivel-2.236,.13,.416,4.237,.379,marfil,M.marble)
  }
}

export function bajoLachambre(datos){
  const {m,w,top,cota,detalle,i}=datos,l=-w/2
  const filas=comedorCueva(datos)
  revestir({...datos,filas},0xead6bd)
  if(i===7)return
  // Paños sin comercio contrastado a partir del portal del 5.
  for(let i=0;i<5;i++){
    const x=l+21.96+3.72*i,y=cota(x)
    const v=y+.081+(i%3?.581:0),alto=top-v-.715
    ventana(m,x,v+alto*.5,.063,3.186,alto,aluminio,vidrio,detalle,i%2?3:2,true)
    if(i===1 || i===4)paño(m,x,v+alto*.5,.176,3.073,alto-.156,0xaaa79c,M.shutter,[0,0,2,alto])
    if(detalle)m.box(x,top-.514,.138,3.521,.093,.373,0xbfb9aa,M.marble)
  }
}

// En las dos torres de los setenta los vuelos se concentran en la
// crujía central. Cierran con travertino rosa en el 7 y ocre en el 6.
export function pisosPlaza({m,i,w,base,top,plantas,detalle}){
  const siete=i===3,h=(top-base-.059)/plantas,ancho=w*(siete?.713:.522)
  const x=siete?.786:-.327,peto=siete?rosa:0xd9bd95,cerco=siete?aluminio:0x544238
  paño(m,0,(top+base)/2,.006,w,top-base,siete?0xe4c6b7:0xe9d1a9,M.plaster)
  for(let j=0;j<plantas;j++){
    const y=base+h*j,volado=!siete||j>0,vuelo=volado?1.196:.17
    for(const s of [-1,1]){
      if(siete && s===1)continue
      const u=w*.381*s
      ventana(m,u,y+h*.558,.036,1.223,h*.537,cerco,vidrio,detalle)
      const persiana=(j+2*s+5)%4
      if(persiana){
        const d=h*persiana*.164
        paño(m,u,y+h*.804-d/2,.137,1.119,d,0xd3c5ad,M.shutter,[0,0,1.1,d])
      }
    }
    const cerrado=(j+2)%4!==0
    const z=cerrado && volado?vuelo-.227:.044,alto=h-1.079
    paño(m,x,y+h*.499,.034,ancho,h,0x593e35,M.iroko)
    ventana(m,x,y+h-.131-alto/2,z,ancho-.144,alto,cerco,vidrio,detalle,6)
    if(volado){
      m.box(x,y+.028,vuelo/2,ancho,.167,vuelo+.114,peto,M.marble)
      m.box(x,y+.473,vuelo,ancho,.946,.117,peto,M.marble)
      m.box(x,y+.957,vuelo,ancho,.074,.177,marfil,M.marble)
      for(const s of [-1,1]){
        m.box(x+(ancho/2-.053)*s,y+.446,vuelo/2,.116,.883,vuelo,peto,M.marble)
        if(cerrado)m.box(x+s*(ancho/2-.043),y+h/2,vuelo*.408,.085,h,vuelo*.856,cerco,M.metal)
      }
      if(detalle && siete)for(let k=-3;k<=3;k++)paño(m,x+k*ancho/7,y+.469,vuelo+.059,.024,.888,0xb6877e,M.marble)
      if(!siete && j%3===0)paño(m,x,y+.584,vuelo+.073,ancho-.226,.672,carbon,M.rail,[0,0,ancho,.811])
    }
    if(detalle && (j%3===0 || j%4===0)){
      const d=(j%3?.409:.947)*(h-1.352)
      paño(m,x-ancho*.238,y+h-.228-d*.5,z+.105,ancho*.418,d,0xe1d6c3,M.shutter,[0,0,2,d])
    }
  }
}

// La piedra clara vuelve por la esquina. En las plantas altas, el
// hueco en sombra y los antepechos corridos forman las franjas largas.
export function pisosLachambre({m,i,w,base,top,plantas,detalle}){
  const n=i===10?3:11,d=w/n,h=(top-base-.317)/plantas
  paño(m,0,(base+top)/2,.003,w,top-base,marfil,M.marble)
  for(let j=0;j<plantas;j++){
    const y=base+h*j
    if(j)m.box(0,y+.031,.36,w,.177,.969,0xb5a798,M.marble)
    const z=j?.865:.043
    for(let k=0;k<n;k++){
      const x=d*(k+.5)-w/2,cerrada=j>1 && (j*7+k*3)%9>6
      if(!j){
        ventana(m,x,y+h*.534,.057,d*.564,1.45,carbon,vidrio,detalle)
        continue
      }
      const frente=cerrada?z-.165:.096
      paño(m,x,y+h*.49,.025,d+.012,h-.071,0x58443a,M.iroko)
      ventana(m,x,y+h*.548,frente,d-.244,h*.773,carbon,vidrio,detalle,3)
      if(detalle){
        m.box(x-d/2+.047,y+h*.527,z/2,.093,h*.922,cerrada?z*.845:z*.327,marfil,M.marble)
        if((j+2*k)%5<2){
          const alto=h*((j+k)%3?.299:.57)
          paño(m,x,y+h*.894-alto/2,frente+.141,d-.439,alto,aluminio,M.shutter,[0,0,2.5,alto])
        }
      }
    }
    if(!j)continue
    m.box(0,y+.547,z,w,1.11,.178,0xf1e8dc,M.marble)
    for(const s of [-1,1])m.box((w/2-.066)*s,y+.547,z*.5,.144,1.11,z,marfil,M.marble)
    if(detalle)m.box(0,y+1.111,z,w,.054,.181,aluminio,M.metal)
  }
  m.box(0,top-.113,.41,w,.241,1.083,marfil,M.marble)
}
