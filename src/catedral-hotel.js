import { M } from './mesh.js'
import { paño } from './levante-arquitectura.js'
import { letrero } from './edificios-comerciales-portales.js'

const crema=0xe6d4bb,cantera=0xd4b89a,blanco=0xf2eee6,metal=0x343135,vidrio=0x42494a

// Un solo piso noble sobre los tres vanos históricos. Un ligero
// arco rebajado y forja oscura enmarcan cada puerta de balcón.
function balcon(m,x,y,h,centro,detalle){
  const r=.737,d=centro?.711:.479,w=centro?2.283:2.012
  paño(m,x,y+h/2,.082,2*r,h,vidrio,M.window)
  paño(m,x,y+.504,d,w,.973,metal,M.rail,[0,0,1.4,1])
  if(!detalle)return
  const p=(j,b,z)=>[x+r*j/6,y+h+.192*(1-j*j/36)+b,z]
  for(let j=-6;j<6;j++){
    m.tri([x,y+h-.031,.083],p(j+1,0,.083),p(j,0,.083),vidrio,M.window)
    for(const [b,z,c] of [[0,.124,blanco],[.084,.176,cantera],[.168,.233,crema]])
      m.quad(p(j,b,z),p(j+1,b,z),p(j+1,b+.085,z),p(j,b+.085,z),c,M.marble)
  }
  m.tri([x-r-.192,y+h+.121,.147],[x+r+.192,y+h+.121,.147],[x,y+h+.837,.147],cantera,M.marble,[0,0,1])
  paño(m,x,y+h*.519,.14,.071,h+.116,blanco)
  for(const a of [.23,.528,.772])paño(m,x,y+h*a,.122,r*2,.082,blanco)
  for(const s of [-1,1]){
    paño(m,x+s*(r-.031),y+h/2,.129,.072,h,blanco)
    m.box(x+s*(r+.099),y+h/2,.074,.193,h+.241,.23,cantera,M.marble)
    const u=x+s*w*.5
    m.box(u,y+.497,d,.046,.99,.049,metal,M.metal)
    for(const b of [.063,.961])m.box(u,y+b,d/2,.051,.041,d,metal,M.metal)
    m.tube([x,y+h+.852,.184],[x+s*(r+.178),y+h+.192,.184],.069,.048,crema,M.marble,6,false)
  }
  for(const b of [.074,.816,.971])m.box(x,y+b,d,w,.043,.063,metal,M.metal)
  m.box(x,y-.092,d/2,w+.152,.163,d+.126,cantera,M.marble)
  m.box(x,y-.196,d*.45,w-.115,.075,d,crema,M.marble)
}

// El portal de la ficha comercial mantiene su propio dintel y rótulo.
// Usar la posición real de los huecos de abajo como guía para el alzado.
function fachada(o,t){
  const {m,nivel,alto,detalle,panel}=o
  const centro=(t.l+t.r)/2,paso=(t.r-t.l)*.316
  const techo=alto-.559
  panel(0,t.r+.345,nivel-.081,alto,.021,crema,M.plaster)
  panel(0,t.l,o.sueloA,nivel,.022,crema,M.plaster)
  for(const s of [-1,0,1])balcon(m,centro+s*paso,nivel+.031,techo-nivel-1.687,!s,detalle)
  if(!detalle)return
  for(const s of [-1.5,-.5,.5,1.5]){
    const x=centro+s*paso
    m.box(x,(techo+nivel)/2,.089,.286,techo-nivel,.171,cantera,M.marble)
    for(const a of [nivel+.161,techo-.559]){
      m.box(x,a,.111,.366,.139,.26,crema,M.marble)
      m.box(x,a+.172,.139,.453,.101,.282,cantera,M.marble)
    }
    const a=techo-1.956
    m.quad([x-.119,a,.181],[x,a-.557,.182],[x+.119,a,.181],[x,a+.541,.182],0xa9805e,M.iroko)
    m.box(x,nivel+.296,.283,.159,.088,.145,0xffe6bb,M.lamp)
  }
  m.box(centro,nivel-.093,.133,t.r+.365,.216,.281,cantera,M.marble)
  m.box(centro,techo-.11,.103,t.r+.357,.183,.377,cantera,M.marble)
  m.box(centro,techo+.011,.138,t.r+.357,.125,.51,blanco,M.marble)
  m.box(centro,nivel-.745,.179,.938,.208,.026,0x563925,M.iroko)
  letrero(m,'HOTEL',centro,nivel-.738,.196,.758,.154,blanco)
  const x=centro+1.481
  m.box(x,nivel-1.995,.081,.302,.448,.144,0x234d78,M.metal)
  letrero(m,'H',x,nivel-1.964,.163,.281,.312,blanco)
  if(t.number)letrero(m,t.number,centro-1.468,nivel-2.081,.17,.176,.198,metal)
}

function hotelActual(o,l,r){
  const {m,detalle,panel,ya,yb,ancho,nivel,alto,i}=o
  const n=i===12?5:Math.max(1,Math.round((r-l)/3.222))
  const fondo=l?.138:.021
  panel(l,r,Math.min(ya,yb)-.309,alto,fondo,0xddd4c6,M.plaster)
  if(detalle){
    for(let y=nivel-.091;y>Math.min(ya,yb);y-=.531)panel(l,r,y,y+.029,fondo+.009,0xb7a990)
    m.box((l+r)/2,alto-.187,.062,r-l,.132,.426,blanco,M.marble)
    panel(l,r,nivel-.021,nivel+.096,fondo+.043,0xc0ad99,M.marble)
  }
  const h=(alto-nivel)*.5
  for(let j=0;j<n;j++){
    const x=l+(r-l)*(j+.5)/n,w=Math.min(1.184,(r-l)*.457/n),y=ya+(yb-ya)*x/ancho
    for(const [b,a] of [[y+.406,nivel-.26],[nivel+.027,nivel+h-.425],[nivel+h+.076,alto-.936]]){
      if(a<=b)continue
      panel(x-w/2,x+w/2,b,a,fondo+.052,vidrio,M.window)
      if(!detalle)continue
      for(const d of [-.5,0,.5])panel(x+w*d-.033,x+w*d+.033,b,a,fondo+.068,blanco,M.metal)
      panel(x-w/2-.155,x+w/2+.155,a,a+.071,fondo+.091,0xc9bca6,M.marble)
    }
  }
}

export function hotelCatedral(o){
  const {m,i,ancho:w,alto,detalle}=o
  const t=o.filas?.find(t=>t.title==='Hotel Catedral')
  if(t){
    fachada(o,t)
    if(t.r+.345<w)hotelActual(o,t.r+.345,w)
  }else hotelActual(o,0,w)
  if(!detalle || i!==13)return
  // Barandilla de la azotea retranqueada detrás del peto y el alero.
  for(const y of [.28,.705,1.094])m.box(w/2,alto+y,-.871,w-.579,.049,.051,0x75797c,M.metal)
  for(let j=0;j<=8;j++)m.box(.287+(w-.574)*j/8,alto+.529,-.871,.052,1.109,.054,metal,M.metal)
}

// Tanto el alojamiento como Turismo dan el 8 en la plaza. El punto
// catastral del 7 cae en la esquina donde se descarga el equipaje.
export function direccionHotelCatedral(city){
  if(!city.survey)return
  const b=city.blocks.cell(-246.245,191.72).find(b=>Math.hypot(b.cx+246.245,b.cz-191.72)<.043)
  const t=b?.facades?.get(13)?.find(t=>t.title==='Hotel Catedral' && t.street==='Plaza de la Catedral')
  if(t && !t.number)t.number='8'
}
