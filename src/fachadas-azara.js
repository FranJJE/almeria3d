import { balcones, muro, numero, porton, vitrina } from './huecos-tiendas.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { placaCalle } from './mendez-nunez.js'
import { M } from './mesh.js'
import { farolDePared } from './portadas.js'
import { banderola } from './tiendas-mendez.js'
import { ventana } from './ventanas.js'

const cal=0xfff4db,piedra=0xe6d4bb,bronce=0xb6884a,forja=0x343032,vino=0x772426
const miel=0xaa6637,cobre=0x75412f,crema=0xfedb9a

// Los jamones quedan dentro del bastidor de la vitrina, incluso
// las pezuñas y las vitolas. El paso por Azara apenas mide tres metros.
function secadero(m,x,y,w,s){
  m.box(x,y,.147,w,.044,.061,bronce,M.metal)
  const n=7
  for(let k=0;k<n;k++){
    const u=x+w*((k+.5)/n-.5),v=y-.143-.047*((k*2+s+2)%3),a=k%2?.054:-.067
    const tono=[miel,0xbc7544,0xa4542f,0x96512e][(k+s+1)%4]
    m.tube([u,y,.154],[u+a*.41,v,.138],.008,.008,crema,M.cloth,4,false)
    m.tube([u+a,v+.058,.143],[u,v-.062,.134],.034,.046,forja,M.plain,6)
    m.tube([u,v-.053,.134],[u-a,v-.454,.134],.043,.125,tono,M.plain,7,false)
    m.ellipsoid(u-a,v-.486,.129,.15,.224,.081,tono,M.plain,8,5)
    m.ellipsoid(u-a-.021,v-.49,.182,.098,.171,.033,0xe3aa6c,M.plain,7,4)
    paño(m,u-a*.341,v-.176,.221,.115,.093,k%2?vino:0x345843)
    paño(m,u-a,v-.424,.219,.124,.091,cal)
  }
  // Cuñas y piezas enteras, con una tablilla en cada balda.
  for(let j=0;j<2;j++){
    const b=.482+j*.359
    m.box(x,b,.167,w,.049,.186,bronce,M.metal)
    for(let i=-3;i<=3;i++){
      const u=x+i*w/7
      m.post(u,b+.026,.135,.172,.143,j?0xe5ae53:0x7f4530,M.plain,9)
      m.post(u,b+.079,.135,.061,.148,crema,M.plain,9)
    }
    paño(m,x+.155*s,b+.013,.286,.28,.144,forja)
    letters(m,j?'QUESOS':'IBÉRICOS',[x+.155*s,b+.018,.292],[1,0],.245,.108,cal)
  }
}

export function munoz(m,t,w,h,detalle){
  const u=w*.306,d=w*.368,b=h-.746
  paño(m,0,h*.5-.164,.024,w,h+.332,0x4f2c27,M.iroko)
  for(const s of [-1,1]){
    vitrina(m,u*s,.028,d,b,detalle,cobre,M.grocers,1,.465+.236*s)
    paño(m,u*s,.193,.163,d,.366,cobre,M.iroko)
    if(detalle){
      secadero(m,u*s,b-.151,d-.077,s)
      m.box(u*s,b-.013,.175,d,.047,.171,cal,M.lamp)
    }
  }
  vitrina(m,0,.026,w-2*d-.464,b,detalle,cobre,M.grocers,1,.483,true)
  m.box(0,h-.332,.112,w,.701,.227,vino,M.metal)
  letters(m,'MUÑOZ',[0,h-.324,.237],[1,0],2.322,.538,cal,null,M.backlit)
  for(const s of [-1,1]){
    letters(m,s<0?'JAMONES':'EMBUTIDOS',[s*w*.307,h-.318,.237],[1,0],w*.298,.27,crema,null,M.backlit)
    m.box(0,h-.335+s*.32,.231,w,.038,.045,bronce,M.metal)
  }
  if(detalle){
    numero(m,-w*.104,2.184,'2',vino)
    banderola(m,w/2-.186,h+.231,.884,.687,vino,'MUÑOZ','JAMONES',crema)
  }
  return true
}

// La piedra y las franjas del hotel giran por Azara. Al otro extremo
// reaparece la galería comercial frente a la droguería.
export function lateralHotel(o){
  const {m,w,y,nivel,top,cota,detalle,i,filas}=o
  muro(o,0xeadcc8,piedra,0xd1bb9d)
  const n=i===0?10:2,h=(top-nivel)/4
  for(let j=0;j<4;j++){
    const v=nivel+h*j
    m.box(0,v+.194,.059,w,.226,.143,cal,M.ashlar)
    for(let k=0;k<n;k++){
      const x=w*((k+.5)/n-.5)
      ventana(m,x,v+h*.517,.036,1.738,1.639,0x88664f,0x555966,detalle,2)
      if(detalle)m.box(x,v+h*.517-.844,.119,1.854,.102,.226,cal,M.ashlar)
    }
  }
  const bajo=(x,d,puerta=false)=>{
    const b=cota(x)
    vitrina(m,x,b+.01,d,nivel-b-.633,detalle,forja,M.showcase,3,.501+.022*x,puerta)
    if(!puerta)paño(m,x,b+.174,.153,d,.412,0x504038,M.marble)
    m.box(x,nivel-.417,.108,d+.224,.346,.224,0x755847,M.iroko)
    if(detalle)m.box(x,nivel-.615,.176,d,.036,.123,crema,M.lamp)
  }
  if(i===0){
    const t=filas[0],d=t.l/4
    for(let j=0;j<4;j++)bajo(d*(j+.5)-w/2,d-.338,j===1)
    const r=(w-t.r)/2
    for(let j=0;j<2;j++){
      const x=t.r+(j+.5)*r-w/2,b=cota(x)
      porton(m,x,b,r-.465,nivel-b-.612,detalle,0x544943,true)
      if(detalle)paño(m,x,nivel-.381,.086,r-.285,.351,forja,M.shutter)
    }
    if(detalle){
      placaCalle(m,w/2-.761,nivel+.684,'AZARA')
      farolDePared(m,-6.69,nivel+.318,forja)
    }
  }else{
    for(let j=-1;j<2;j++)bajo(w*j/3,w/3-.286,!j)
    if(detalle)placaCalle(m,-w/2+.781,nivel+.657,'AZARA')
  }
}

export function casaAzara(o){
  const {m,w,nivel,y,top,cota,detalle}=o
  muro(o,0xbf5660,piedra)
  balcones(o,4,2,{corrido:'abajo',marco:piedra,ancho:1.298,persiana:0xbba483,
    salida:.464,tallado:true,bronce:true,plantas:true})
  const d=(w-4.483)/3
  for(let i=0;i<3;i++){
    const x=(i+.5)*d-w/2+.24,b=cota(x),h=nivel-b-.486
    vitrina(m,x,b,d-.218,h,detalle,0x776656,M.showcase,2,.266+i*.192,i===1)
    m.box(x,nivel-.318,.119,d,.328,.277,0xab8760,M.marble)
  }
  const reja=w/2-1.075
  porton(m,reja,cota(reja),.994,nivel-cota(reja)-.631,detalle,forja,true)
  for(const s of [-1,1]){
    const x=s*(w/2-.186)
    m.box(x,(top+y)/2,.049,.325,top-y,.169,piedra,M.ashlar)
    if(detalle)for(const v of [nivel-.193,top-.533])m.box(x,v,.082,.449,.179,.257,cal,M.marble)
  }
  if(detalle){
    farolDePared(m,1.914,nivel+.337,forja)
    for(let i=-6;i<=6;i++)m.box(i*.853,top-.32,.145,.154,.247,.25,piedra,M.marble)
  }
}

export function puertaAzara(m,t,w,h,detalle){
  porton(m,0,-.041,1.524,h-.41,detalle,cobre)
  if(detalle){
    numero(m,.973,2.223,t.number,vino)
    m.box(-.934,1.47,.112,.173,.428,.087,bronce,M.metal)
    for(let j=0;j<5;j++)paño(m,-.934,1.336+j*.062,.161,.103,.038,forja,M.metal)
    for(const s of [-1,1])m.box(.128*s,1.162,.19,.043,.375,.073,bronce,M.metal)
  }
  return true
}
