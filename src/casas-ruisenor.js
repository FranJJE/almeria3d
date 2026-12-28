import { numero } from './huecos-tiendas.js'
import { arco, cuarterones, maceta, paño, reja, volumen } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { ventana } from './ventanas.js'

const cal=0xfff3dd,arcilla=0x9e533d,forja=0x39383a,cristal=0x445861
const piedra=0xb6a08b,madera=0x995435,marfil=0xefe1c9

// Hojas de madera y rejas salientes. La parte alta del arco va cerrada
// con vidrio, sin abrir un acceso en el muro de la vivienda.
function puerta(m,x,y,redonda,detalle){
  const r=.596,h=redonda?1.938:2.249
  if(!detalle){
    paño(m,x,y+1.108,.059,1.278,2.284,madera,M.iroko)
    return
  }
  if(redonda){
    const p=i=>[x+Math.cos(i*Math.PI/12)*r,y+h+Math.sin(i*Math.PI/12)*r,.042]
    for(let i=0;i<12;i++)m.tri([x,y+h,.042],p(i),p(i+1),cristal,M.window)
    arco(m,x,y+h,.119,r,.143,arcilla,12)
    for(let i=1;i<6;i++)m.tube([x,y+h,.082],p(2*i),.019,.019,cal,M.metal,4,false)
  }else m.box(x,y+h+.083,.091,1.52,.166,.23,piedra,M.marble)
  for(const s of [-1,1])m.box(x+s*(r+.069),y+h/2,.081,.142,h+.07,.174,redonda?arcilla:piedra,M.marble)
  cuarterones(m,x,y,.041,2*r,h,madera,detalle)
  m.box(x,y+.033,.116,1.515,.171,.318,piedra,M.marble)
}

function hueco(m,x,y,w,c,detalle,arco=false){
  const h=1.332
  paño(m,x,y,.028,w+.224,h+.25,c)
  ventana(m,x,y,.053,w,h,marfil,cristal,detalle)
  if(detalle){
    if(arco){
      const p=(s,k)=>[x+s*w/2,y+(k/4-.5)*h,.169+Math.sin(Math.PI*k/4)*.137]
      for(let j=0;j<=8;j++)for(let k=0;k<4;k++)
        m.tube(p(j/4-1,k),p(j/4-1,k+1),.019,.019,forja,M.metal,4,false)
      for(const k of [0,2,4])m.tube(p(-1,k),p(1,k),.029,.029,forja,M.metal,5,false)
    }else reja(m,x,y,.184,w+.066,h+.107,forja)
  }
}

// En los pares quedan una casa de una sola altura, el porche con
// balaustrada y la vivienda con pérgola sobre la puerta de medio punto.
function colada(m,x,y){
  const p=t=>[x+t*1.704,y+1.929+t*.11-(1-t*t)*.131,.51]
  for(const s of [-1,1])m.tube([x+s*1.704,y+2.227,.023],p(s),.027,.027,forja,M.metal,5)
  const tonos=[0x3e8776,0xe6bb59,cal,0x446492,0xb86759]
  for(let i=0;i<5;i++){
    const t=-1+i*.4,a=p(t+.035),b=p(t+.363)
    m.tube(p(t),p(t+.4),.012,.012,piedra,M.metal,4,false)
    const alto=i%2?.722:1.074,c=tonos[i]
    for(const [j,l] of [[a,b],[b,a]]){
      const [u,h,v]=j,[w,k,z]=l
      m.quad(j,l,[w,k-alto,z+.099],[u,h-alto,v+.084],c,M.cloth)
      m.box(u,h,v,.041,.086,.061,madera)
    }
  }
}

function solana(m,x,y,w,barro,detalle){
  const a=w/2
  m.box(x,y+1.387,.036,w,2.777,.068,barro?0x865047:0xa88266)
  ventana(m,x,y+1.105,.073,w*.64,2.224,cal,cristal,detalle,3)
  m.box(x,y,.213,w+.173,.173,.625,piedra,M.marble)
  if(!detalle){
    paño(m,x,y+.546,.451,w,.871,barro?cal:forja,barro?M.balustrade:M.rail,[0,0,w,.9])
    m.box(x,y+2.768,.311,w+.188,.163,.839,barro?arcilla:madera)
    return
  }
  if(barro){
    for(const i of [-1,0,1])m.box(x+i*(a-.092),y+1.41,.379,.219,2.815,.228,arcilla,M.brick)
    m.box(x,y+2.866,.364,w+.295,.173,1.044,arcilla,M.brick)
    for(const h of [.145,.933])m.box(x,y+h,.458,w,.15,.197,cal,M.marble)
    const n=Math.floor(w/.316)
    for(let i=0;i<n;i++){
      const u=x-a+(i+.5)*w/n
      m.post(u,y+.216,.457,.328,.084,cal,M.marble,6,.056)
      m.post(u,y+.54,.457,.326,.056,cal,M.marble,6,.09)
    }
  }else{
    reja(m,x,y+.55,.457,w,.959,forja)
    m.box(x,y+2.675,.593,w+.163,.186,.142,madera,M.iroko)
    for(let i=0;i<6;i++)m.box(x+(i/5-.5)*w,y+2.813,.38,.106,.133,.924,madera,M.iroko)
    for(let i=0;i<3;i++)maceta(m,x-a*.57+i*.318,y+.094,.297,.127)
  }
}

function baja(m,b,{w,base,low},tipo,detalle){
  const h=base,y=h+3.146,top=b.height
  const rosa=tipo===14,barro=tipo===18,blanca=tipo===20,ladrillo=tipo===12
  const color=rosa?0xe1bda0:barro?0xe7d2ab:blanca?cal:ladrillo?0xa0563e:tipo===10?0xd4c4a4:0xf3dcaa
  paño(m,0,(top+low)/2,.012,w,top-low,color,ladrillo?M.brick:tipo===10?M.buffBrick:M.plaster,[0,0,w/3,(top-low)/3])
  paño(m,0,(low+h+.933)/2,.031,w,h+.933-low,rosa?0x775241:piedra,M.ashlar,[0,0,w/2,.863])
  const corto=w<6,puertaX=corto?w*.294:tipo===10?w*.366:tipo===16?-.144*w:0
  puerta(m,puertaX,h,tipo===16,detalle)
  if(detalle)numero(m,puertaX-.939,h+2.49,String(tipo))
  for(const s of [-1,1]){
    if(corto && s===1)continue
    const u=corto?-w*.167:s*w*.299
    if((tipo===16 || ladrillo) && s===1){
      paño(m,u,h+1.263,.059,w*.297,2.584,ladrillo?forja:cal,M.shutter,[0,0,3,2.6])
      m.box(u,h+2.584,.115,w*.324,.142,.252,rosa?piedra:arcilla)
    }else if(tipo===10){
      if(s<0)for(const x of [-.354,-.047,.152])hueco(m,w*x,h+1.713,1.297,piedra,detalle)
    }else{
      const k=tipo===16?-w*.341:u
      hueco(m,k,h+1.674,Math.min(1.663,w*.254),blanca?piedra:arcilla,detalle,rosa||tipo===16)
      if(tipo===16)hueco(m,.064*w,h+1.674,1.551,arcilla,detalle,true)
    }
  }
  if(blanca){
    if(detalle)colada(m,-.26,h)
  }else if(barro)solana(m,0,y,w-.249,true,detalle)
  else if(tipo===16){
    for(const s of [-1,1])solana(m,s*w*.363,y,w*.238,false,detalle)
    hueco(m,0,y+1.56,2.092,arcilla,detalle)
  }else{
    for(let i=-1;i<=1;i++){
      const x=w*i*.316
      ventana(m,x,y+1.597,.036,1.591,1.585,cal,cristal,detalle)
      const l=i===-1 && rosa?.433:1.261
      paño(m,x,y+2.372-l/2,.088,1.536,l,marfil,M.shutter,[0,0,1.5,l])
      m.box(x,y+2.422,.144,1.765,.129,.234,cal)
      if(detalle && i!==1 && !ladrillo)reja(m,x,y+.971,.224,1.723,.52,forja)
    }
    m.box(0,y,.048,w,.194,.226,piedra)
  }
  m.box(0,top-.118,.067,w,.233,.22,marfil,M.marble)
  if(detalle){
    m.tube([-w/2,y-.194,.118],[w/2,y-.194,.118],.019,.019,forja,M.rubber,4,false)
    if(tipo===16||rosa)for(let i=0;i<2;i++)maceta(m,.229*w+i*.54,top,-.243,.185,i?0xf9ebe6:0xac263c)
    if(tipo===14||tipo===20||tipo===10){
      m.box(-w*.206,y-.287,.33,.068,.071,.636,forja,M.metal)
      m.ellipsoid(-w*.206,y-.337,.622,.19,.075,.132,0xffefb8,M.lamp,7,5)
    }
  }
}

export function casaRuiseñor(m,b,city,detalle){
  const {lado,tipos}=b.ruiseñor
  return volumen(m,b,city,marfil,datos=>{
    const {i,w}=datos
    if(i!==lado)return datos.wall()
    const n=tipos.length
    for(const [j,tipo] of tipos.entries())m.at(pose(w*((j+.5)/n-.5),0,0),()=>{
      baja(m,b,{...datos,w:w/n},tipo,detalle)
    })
  },b.height,0xb68266)
}
