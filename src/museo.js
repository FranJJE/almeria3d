import { M, tint } from './mesh.js'
import { offset, pose } from './math.js'
import { panel } from './viviendas.js'
import { letters } from './lettering.js'
import { contorno, frente, parcela } from './levante-arquitectura.js'
import { forecourt } from './forecourt.js'
import { museumRoom } from './arqueologia.js'
import { plazaMuseo } from './plaza-museo.js'
import { entornoMuseo } from './ronda-museo.js'

const macael=0xf5ebdf,gris=0xc9c6bb,sombra=0x343838,acero=0x41494b,vidrio=0x3e5960
const media=Math.PI/2

// El mármol perlado cambia de despiece en cada paño. Los huecos se
// recortan en las losas para que las jambas tengan profundidad al pasar.
function aplacado(m,l,r,b,t){
  const w=r-l,h=t-b
  if(w<.01 || h<.01)return
  const n=Math.max(1,Math.round(w/2.12)),k=Math.max(1,Math.round(h/1.716))
  panel(m,(r+l)/2,b,-.022,w,h,0x948e86)
  for(let j=0;j<k;j++)for(let i=0;i<n;i++){
    const luz=1-.0075*((19*i+7*j+i*j)%8)
    panel(m,l+w*(i+.5)/n,b+h*j/k,.003,w/n-.018,h/k-.024,tint(macael,luz),M.marble)
  }
}

function ventana(m,l,r,b,t,despacho){
  const x=(l+r)/2,w=r-l,h=t-b,d=despacho?.773:.417
  m.box(x,b+h/2,-d-.021,w+.04,h+.04,.05,sombra)
  for(const u of [l,r])m.box(u,b+h/2,-d/2,.048,h+.05,d,gris,M.marble)
  for(const y of [b,t])m.box(x,y,-d/2,w,.054,d,y===b?gris:0x80766a,M.marble)
  if(despacho){
    // Huecos profundos de la biblioteca y despachos hacia Ronda. Una
    // hoja de madera corre por detrás del canto blanco de cada forjado.
    panel(m,x,b+.047,-d+.03,w-.06,h-.107,0x412f29)
    panel(m,x-w*.063,b+h*.212,-d+.042,w*.756,h*.633,0x64787b,M.window)
    panel(m,x,b+.041,-d+.067,w-.102,h*.143,0xb65733,M.iroko)
    m.box(x+w*.377,b+h*.53,-d+.118,w*.175,h*.889,.102,0xae5a35,M.iroko)
    m.box(x-w*.089,b+h*.545,-d+.085,.065,h*.672,.044,acero,M.metal)
  }else{
    panel(m,x,b+.07,.018-d,w-.133,h-.154,vidrio,M.window)
    if(w>2)m.box(x,b+h/2,.056-d,.066,h,.063,acero,M.metal)
  }
}

function paño(m,w,b,t,huecos){
  let x=0
  for(const [a,q,lo,hi,tipo] of huecos||[]){
    const l=w*a,r=q*w
    aplacado(m,x,l,b,t)
    aplacado(m,l,r,b,lo)
    aplacado(m,l,r,hi,t)
    if(tipo==='despachos'){
      const h=(hi-lo)/3
      for(let j=0;j<3;j++){
        const y=lo+h*j
        ventana(m,l,r,y+.113,y+h-.113,true)
        aplacado(m,l,r,y,y+.113)
        aplacado(m,l,r,y+h-.113,y+h)
      }
    }else ventana(m,l,r,lo,hi)
    x=r
  }
  aplacado(m,x,w,b,t)
}

function cuerpo(m,l,r,v,f,h,caras,b){
  const w=r-l,d=v-f
  for(const [i,[x,z,a,largo]] of [[l,v,0,w],[r,v,-media,d],[r,f,Math.PI,w],[l,f,media,d]].entries()){
    const huecos=caras[i]
    if(huecos===false)continue
    m.at(pose(x,0,z,a),()=>paño(m,largo,b,h,huecos))
  }
  m.floor((l+r)/2,h,(v+f)/2,w,d,0xece7de,M.marble)
}

// Las costillas transparentes de la cubierta se abren al norte. Los
// dientes de los tres lucernarios se leen también desde las azoteas.
function lucernario(m,l,r,v,f,h,n){
  const d=(v-f)/n,top=h+Math.min(1.11,d*.69),w=r-l
  for(let i=0;i<n;i++){
    const z=v-i*d,x=(l+r)/2,alto=z-d*.249
    m.quad([l,h,z],[r,h,z],[r,top,alto],[l,top,alto],0x758e95,M.window)
    m.quad([l,top,alto],[r,top,alto],[r,h,z-d],[l,h,z-d],0xb0baba,M.metal)
    for(const u of [l,r])m.tri([u,h,z],[u,h,z-d],[u,top,alto],0x9ca5a5,M.metal,[u===l?-1:1,0,0])
    m.box(x,top,alto,w+.077,.108,.122,acero,M.metal)
    const k=Math.ceil(w/1.667)
    for(let j=0;j<=k;j++){
      const u=l+w*j/k
      m.tube([u,h,z],[u,top,alto],.048,.048,acero,M.metal,4,false)
    }
  }
}

function salas({m,city}){
  const real=city.survey
  const b=real?4.278:3.794,l=real?-11.39:-6.73,r=real?14.38:6.73
  const alto=real?20.09:13.97,bajo=real?17.87:12.48
  const u=real?2.425:.718,x=real?5.686:2.566,f=real?-36.54:-15.764
  const d=real?-19.377:-8.14,patio=real?-5.33:-3.06,puente=real?14.97:10.676
  const a=b+(alto-b)*.177,q=b+(alto-b)*.313
  cuerpo(m,l,u,0,d,alto,[
    [[.001,.151,a,q]],[],false,[[.339,.531,a+.758,q+1.271]]],b)
  cuerpo(m,l,u,d,f,bajo,[
    false,false,[],real?[[.127,.254,6.23,8.52],[.576,.703,10.26,12.58]]:[]],b)
  cuerpo(m,x,r,0,f,bajo,[
    [],real?[[.764,.902,b,6.015]]:[],[],[]],b)
  // El vacío vertical de la portada, sus tramos de pasarela y el
  // antepecho de cristal dejan ver parte del muro retranqueado.
  m.at(pose(0,0,d,Math.PI),()=>aplacado(m,-u,-l,bajo,alto))
  const w=x-u,c=(x+u)/2
  m.box(c,(puente+b)/2,(f+patio)/2,w,puente-b,patio-f,0x77746b,M.plaster)
  panel(m,c,b,patio+.02,w,puente-b,0x253134,M.window)
  m.box(c,puente,patio/2,w,.223,-patio+.083,gris,M.plaster)
  for(const [lx,rx,lo,hi] of [[u,x,b+.852,a],[u,u+w*.437,a,q],[u+w*.539,x,q,q+1.622]]){
    const t=(lx+rx)/2
    m.box(t,(lo+hi)/2,patio/2-.021,rx-lx,hi-lo,-patio,0x7d746a,M.plaster)
    aplacado(m,lx,rx,lo,hi)
  }
  panel(m,c-w*.225,q+.036,-.311,w*.546,1.187,0x547784,M.window)
  m.box(c-w*.225,q+1.196,-.312,w*.546,.046,.078,acero,M.metal)
  lucernario(m,l+1.04,u-.758,-.86,d+.924,alto,real?9:5)
  lucernario(m,l+1.12,u-1.621,d-5.22,f+.71,bajo,real?5:3)
  lucernario(m,x+.569,r-.935,-.917,f*.746,bajo,real?12:6)
}

function oficinas(m,l,r,v,f,b,h){
  const base=b+.08,techo=base+(h-base)*.669
  const huecos=Array.from({length:4},(_,i)=>[.01+i*.196,.196+i*.196,base,techo,'despachos'])
  cuerpo(m,l,r,v,f,h,[
    [],[[.162,.331,base+.058,base+1.66],[.606,.762,techo-3.186,techo-1.151]],
    huecos,[[.083,.272,techo-1.838,techo+.211],[.751,.927,base+1.071,base+2.931]]],b)
  const c=(l+r)*.5
  m.box(c,h+.15,f+(v-f)*.5,(r-l)*.81,.313,(v-f)*.64,0xb7b8b2,M.metal)
  for(let i=0;i<6;i++)m.box(l+(r-l)*(.159+i*.135),h+.389,f+(v-f)*.48,(r-l)*.063,.17,(v-f)*.55,0x636e72,M.shutter)
}

function mampara(m,l,r,y,h,n,c){
  const w=(r-l)/n
  panel(m,(l+r)/2,y,.042,r-l,h,sombra)
  for(let j=0;j<n;j++){
    const x=l+(j+.5)*w
    panel(m,x,y+.069,.06,w-.037,h-.156,j%3?c:tint(c,.937),M.window)
    m.box(x-w/2,y+h/2,.08,.041,h,.084,acero,M.metal)
  }
}

function entrada({m,city,soffit,p,a}){
  const real=city.survey,g=real?3.054:2.914,alto=real?4.277:3.792
  const l=real?-14.138:-7.424,r=real?18.76:6.73,v=real?4.15:1.955
  const placa=real?11.38:3.955,puerta=real?5.436:1.235
  const muro=real?-11.373:-6.73,rotulo=real?11.389:placa
  const w=real?1.667:.967
  const inicio=puerta-w*1.669
  mampara(m,muro,inicio-.21,-.117,g,real?6:3,0x839593)
  mampara(m,inicio,placa,-.116,g,real?5:4,vidrio)
  // Las hojas correderas de madera flanquean el paso acristalado.
  for(const s of [-1,1]){
    const x=puerta+s*w*1.018
    m.box(x,1.47,.172,w*.918,2.796,.118,0x944f2b,M.iroko)
    for(let j=0;j<9;j++)m.box(x,.217+j*.307,.239,w*.912,.022,.021,0x532e21)
    m.box(puerta+s*.209,1.292,.201,.038,1.07,.081,gris,M.chrome)
    m.box(puerta+s*w*.56,1.452,.14,.088,2.945,.118,acero,M.metal)
  }
  for(const x of [muro+.064,inicio-.149,placa-.061])m.box(x,g/2,.145,.143,g,.241,acero,M.metal)
  m.box((r+l)/2,(alto+g)*.5,v/2,r-l,alto-g,v,gris,M.plaster)
  m.box((r+l)/2,g+.048,v-.094,r-l,.111,.193,0xafa99e,M.metal)
  if(real){
    m.box(l+.143,g/2,v/2,.286,g+.365,v,gris,M.plaster)
    city.solid(...p(l+.143,v/2),.286,v,a,g)
  }else m.box((r+placa)/2,1.345,.061,r-placa,3.271,.149,gris,M.plaster)
  for(let i=0;i<6;i++)m.box(muro+1.297+(placa-muro-2.59)*i/5,g-.012,v*.64,.726,.031,.164,0xffe6bd,M.lamp)
  soffit((l+r)/2,v/2,r-l,v,g)
  for(const [text,h] of [['M U S E O   D E',2.585],['A L M E R Í A',1.792]]){
    const x=real?15.498:(rotulo+r)/2
    letters(m,text,[x,h,real?v+.059:.151],[1,0],real?5.361:2.546,real?.834:.538,acero)
  }
  const altoPlaca=(alto+g)*.5,wPlaca=real?3.422:2.932
  m.box(puerta,altoPlaca,v+.118,wPlaca,.644,.228,acero,M.metal)
  panel(m,puerta,altoPlaca-.268,v+.24,wPlaca-.092,.533,0xfff6df)
  panel(m,puerta-wPlaca/2+.319,altoPlaca-.267,v+.252,.524,.533,0x26724b)
  letters(m,'A',[puerta-wPlaca/2+.32,altoPlaca,v+.257],[1,0],.368,.446,0xfff4da)
  letters(m,'Museo de Almería',[puerta+.272,altoPlaca,v+.262],[1,0],wPlaca-.785,.333,acero)
  for(const x of [puerta-wPlaca*.417,puerta+wPlaca*.417]){
    m.box(x,alto+.073,v-.125,.157,.142,.133,acero,M.metal)
    panel(m,x,alto+.041,v-.049,.126,.069,0xffe9cb,M.lamp)
  }
  return puerta
}

function basamento(site,b,trasera=false){
  const {m,a,x,z,city}=site,real=city.survey,t=real?4.275:3.789
  // Se conservan también los quiebros de Azorín y la entrada del
  // edificio. La planta baja y las colisiones usan una sola huella.
  const puntos=contorno(b).map(([u,v])=>offset([0,0],u-x,v-z,-a))
  for(let i=0;i<puntos.length;i++){
    const {x,z,w,yaw}=frente(puntos,i)
    m.at(pose(x,0,z,yaw),()=>{
      panel(m,0,-4.47,-.003,w,t+4.47,gris,M.plaster)
      if(!real){
        if(i===2 && trasera)mampara(m,-w/2+.18,w/2-.18,.26,2.536,4,vidrio)
        else if(i!==0)mampara(m,-w*.322,w*.322,1.04,1.38,4,vidrio)
      }else if(i===4){
        mampara(m,-w/2+.721,w/2-2.111,.199,2.866,11,vidrio)
        for(const x of [-10.34,.12,7.843])panel(m,x,.187,.134,2.801,2.844,0x915332,M.iroko)
      }else if(i===8){
        // El zócalo recoge la pendiente de Azorín, con dos portones
        // y las ventanas altas por encima del muro de servicio.
        for(const u of [-12.44,11.876]){
          const h=site.h(...offset([x,z],u,0,yaw))
          panel(m,u,h-.078,.033,4.094,3.048,sombra,M.metal)
          panel(m,u,h+.023,.057,3.932,2.865,0x878987,M.shutter,[0,0,3.2,2])
        }
        for(const u of [-7.34,-2.81,1.72])mampara(m,u-1.297,u+1.297,1.152,1.076,2,vidrio)
      }else if(i===1)mampara(m,0,w/2-1.071,-1.948,4.716,6,vidrio)
    })
  }
  m.polygon(puntos,t,0xe8e8dc,M.plaster)
}

function marcar(city,b,alto,y){
  b.modelled=true
  b.height=alto+y-city.land.base(b.cx,b.cz)
  b.rise=0
}

export function* museum(world){
  const {city}=world,real=city.survey
  const b=real?parcela(city,745.23,157.76,'Museo de Almería'):parcela(city,764.202,146.013,'')
  if(!b)return
  const {x,z,yaw}=frente(contorno(b),real?5:0),origen=[x,z,yaw]
  const acceso=forecourt(world,origen,site=>{
    basamento(site,b)
    const puerta=entrada(site)
    museumRoom(city,site.p,site.y+(real?.132:.057),yaw,puerta)
  },61,1034)
  yield
  forecourt(world,origen,site=>{
    salas(site)
    if(real)oficinas(site.m,-11.509,14.38,-36.539,-47.529,4.278,20.267)
  },61,1034)
  marcar(city,b,real?20.267:13.97,acceso.y)
  yield
  if(!real){
    // Las dos fincas del plano aproximado están separadas por un paso.
    // La pieza de despachos se adapta a la segunda sin cubrir el callejón.
    const anexo=parcela(city,780.44,144.6,'')
    if(anexo){
      const base=forecourt(world,origen,site=>{
        basamento(site,anexo,true)
        oficinas(site.m,-7.11,4.185,-19.212,-29.054,3.796,14.77)
      },38,658)
      marcar(city,anexo,14.77,base.y)
      yield
    }
  }
  yield* plazaMuseo(world,origen)
  if(real)yield* entornoMuseo(world)
}
