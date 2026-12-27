import { balconera, vuelo } from './escaparates-centro.js'
import { letters } from './lettering.js'
import { cuarterones, paño, reja } from './levante-arquitectura.js'
import { placaCalle } from './mendez-nunez.js'
import { M } from './mesh.js'
import { farolDePared } from './portadas.js'
import { ventana } from './ventanas.js'

const cal=0xfffaf0,cantera=0xefd9bb,acero=0x353639,arena=0xdec3a1,vidrio=0x485055

function cornisa(m,w,top,c){
  m.box(0,top-.153,.112,w+.191,.151,.343,c,M.marble)
  m.box(0,top-.036,.144,w+.243,.082,.438,cal,M.marble)
}

// La casa del 2 tiene un cuerpo más alto retirado de la esquina de
// Romero. El ritmo de los balcones se mantiene arriba, al fondo.
export function casaJuguetes({m,i,w,cota,y,top,nivel,detalle}){
  paño(m,0,(y+top)/2,0,w,top-y,0xe6b68a)
  const n=i===0?9:3,d=w/n
  if(i===0){
    for(const [x,a] of [[-12.914,2.629],[-6.397,3.876]]){
      const h=nivel-cota(x)-.287
      ventana(m,x,cota(x)+h*.5,.032,a,h,arena,vidrio,detalle,3,true)
      if(detalle)paño(m,x,cota(x)+h*.439,.065,a-.143,h*.881,0x897566,M.shutter,[0,0,a,h])
    }
    cuarterones(m,-9.659,cota(-9.659),.034,1.753,2.807,0x735145,detalle)
    if(detalle)letters(m,'6',[-9.659,nivel-.561,.125],[1,0],.348,.243,cal)
  }
  for(let j=0;j<2;j++){
    const h=(top-nivel)/2,b=nivel+j*h
    m.box(0,b,.084,w,.16,.281,cantera,M.marble)
    for(let k=0;k<n;k++){
      const x=(k+.5-n/2)*d
      balconera(m,x,b+.144,1.271,h*.691,cantera,detalle,(k+j)%5!==0)
      vuelo(m,x,b+.118,1.95,.449,cantera,detalle)
    }
  }
  if(i===0)for(const x of [-4.503,5.651]){
    m.box(x,(top+nivel)/2,.054,.301,top-nivel,.219,cantera,M.marble)
  }
  cornisa(m,w,top,cantera)
}

export function casaAmorino({m,i,w,cota,nivel,y,top,detalle}){
  paño(m,0,(y+top)/2,0,w,top-y,cal)
  const n=i===0?6:4,d=w/n
  if(i===9){
    paño(m,0,nivel-3.997,.013,w,1.813,cantera,M.ashlar)
    for(let k=0;k<n;k++){
      const x=d*(k+.5-n/2),h=nivel-cota(x)-.889
      paño(m,x,nivel-.453-h/2,.021,1.934,h+.419,cantera,M.ashlar)
      ventana(m,x,nivel-.453-h/2,.046,1.589,h,acero,vidrio,detalle)
      if(detalle)reja(m,x,nivel-.453-h/2,.123,1.595,h)
    }
    if(detalle)placaCalle(m,w/2-.815,nivel-.398,'HERNÁN CORTÉS')
  }
  for(const s of [-1,1])m.box(s*(w/2-.202),(y+top)/2,.03,.427,top-y,.077,cantera,M.ashlar)
  for(let j=0;j<2;j++){
    const h=(top-nivel-.253)/2,b=nivel+j*h
    m.box(0,b,.057,w,.212,.287,cantera,M.ashlar)
    for(let k=0;k<n;k++){
      const x=d*(k+.5-n/2)
      paño(m,x,b+h*.425,.042,1.798,h*.801,cantera,M.ashlar)
      ventana(m,x,b+h*.436,.065,1.395,h*.68,0x60412e,vidrio,detalle,2,true)
      if(detalle){
        m.box(x,b+h*.812,.118,1.939,.113,.219,cantera,M.marble)
        if(!j)reja(m,x,b+.786,.193,1.462,.883)
      }
    }
    if(j)vuelo(m,0,b+.283,w-.202,.457,cantera,detalle)
  }
  cornisa(m,w,top,cantera)
  if(i===0 && detalle)farolDePared(m,-w/2+.299,nivel+1.414,acero)
}

// El giro de cada esquina está repartido entre tres paños cortos.
// El mirador sigue el contorno incluso en la cara del chaflán.
export function esquina({m,i,w,cota,nivel,y,top,detalle,b}){
  const tiendas=b.levels===3,curva=w<2.291,pisos=tiendas?2:1,tono=tiendas?0xebc99e:0xe9d2b6
  paño(m,0,(y+top)/2,0,w,top-y,tono)
  const n=curva?1:Math.round(w/3.07),d=w/n,h=(top-nivel-.228)/pisos
  if(tiendas?i!==2:i!==7)for(let k=0;k<n;k++){
    if(i===3 && !tiendas && k<2)continue
    const x=(k+.5-n/2)*d,ancho=curva?w-.159:d*.674,alto=nivel-cota(x)-.316
    ventana(m,x,cota(x)+alto*.5,.038,ancho,alto,tiendas?0x48352d:acero,vidrio,detalle,curva?1:2,true)
    if(tiendas && detalle){
      m.box(x,cota(x)+alto*.717,.115,ancho+.129,.091,.097,0x56372b,M.iroko)
      m.box(x,cota(x)+.235,.097,ancho,.447,.129,0x4c3b32,M.iroko)
    }
    if(!tiendas && detalle)paño(m,x,cota(x)+alto*.464,.106,ancho-.159,alto*.938,0x8e7d6a,M.shutter,[0,0,ancho,alto])
  }
  for(let j=0;j<pisos;j++){
    const b=nivel+j*h
    m.box(0,b,.074,w+.063,.196,.269,cantera,M.marble)
    for(let k=0;k<n;k++){
      const x=(k+.5-n/2)*d
      if(curva){
        ventana(m,x,b+h*.47,.071,w-.122,h*.68,cal,vidrio,detalle,2,true)
        if(tiendas){
          vuelo(m,x,b+.325,w+.211,.337,cantera,detalle)
          if(detalle){
            m.box(x,b+h-.147,.108,w-.181,.297,.178,0xc78567,M.ashlar)
            paño(m,x,b+h-.147,.203,w-.424,.155,cantera,M.marble)
          }
        }
      }else{
        balconera(m,x,b+.153,1.392,h*.696,cantera,detalle,false)
        vuelo(m,x,b+.124,1.877,.408,cantera,detalle)
      }
    }
  }
  cornisa(m,w,top,cantera)
  if(!detalle)return
  if(tiendas && i===0)farolDePared(m,-w/2+.198,nivel+.242,acero)
  if(i===(tiendas?0:3))farolDePared(m,w/2-.145,nivel+.246,acero)
  if(i===(tiendas?4:7))placaCalle(m,-w/2+.744,nivel-.493,tiendas?'HERNÁN CORTÉS':'DE LAS TIENDAS')
}

export function zocaloMena({m,i,w,cota,nivel,y,top,detalle}){
  paño(m,0,(top+y)/2,0,w,top-y,0xa85248)
  if(i===14 || i===15){
    const x=i===14?3.381:0,a=i===14?5.923:5.405
    const h=nivel-cota(x)-.341
    paño(m,x,nivel-h*.5-.216,.018,a+.411,h+.425,cantera)
    ventana(m,x,nivel-h*.5-.216,.054,a,h,0x75463b,vidrio,detalle,4,true)
    if(detalle)reja(m,x,nivel-h*.5-.216,.161,a,h,0x603e36)
  }
  if(detalle && i!==16)farolDePared(m,w/2-.496,top-.247,acero)
  m.box(0,top-.048,.063,w,.113,.315,cantera,M.marble)
}

export function galeriaMena({m,i,w,base,top,detalle}){
  // La floristería también apoya sobre un pasaje. Aquí importa la
  // cota de su techo, no la altura del pavimento de la calle Perea.
  const perea=i===1,n=perea?4:8,h=(top-base-.156)/2
  paño(m,0,(top+base)/2,0,w,top-base,perea?cal:0xb95d55)
  for(let j=0;j<2;j++)for(let k=0;k<n;k++){
    const x=(k+.5-n/2)*w/n,y=base+.147+j*h
    balconera(m,x,y,1.296,h*.676,cantera,detalle,k%3!==0)
    vuelo(m,x,y,1.903,.461,cantera,detalle)
    if(!perea && detalle)m.box(x,y+h*.803,.075,1.775,.24,.214,arena,M.ashlar)
  }
  cornisa(m,w,top,cantera)
}
