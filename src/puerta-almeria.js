import { M } from './mesh.js'
import { letters } from './lettering.js'
import { mix, offset, pose, smooth, TAU } from './math.js'
import { aEscala } from './fincas.js'
import { contorno, frente, paño, reja, volumen } from './levante-arquitectura.js'
import { forecourt } from './forecourt.js'
import { mata } from './levante-jardin.js'
import { vistaBarrio } from './vistas-barrio.js'
import { walkingPath } from './paseos.js'
import { salaPuerta } from './salazones.js'

const marfil=0xfff8e9,sillar=0xefd7bc,metal=0x403531,cristal=0x29414a
const travertino=0xe6d4b8,fondoDorado=0xebcb90,dorado=0x8d7043,puerta=3.196
const ancho=11.097

function dintel(m,w,detalle){
  const fondo=0xc5a773,negro=0x272317
  m.box(0,4.319,.144,w,1.287,.278,fondo,M.metal)
  for(const y of [3.691,4.939])m.box(0,y,.284,w,.071,.074,0x8c704a,M.metal)
  // El friso de bronce deja aire entre las letras, hasta el símbolo del extremo.
  for(const [i,t] of [...'PUERTA DE ALMERÍA'].entries())if(t!==' ')
    letters(m,t,[-5.144+i*.563,4.318,.296],[1,0],.49,.913,negro)
  const x=w/2-.653
  paño(m,x,4.311,.296,1.039,1.061,negro)
  if(detalle)for(let i=0;i<14;i++){
    const p=(j,r)=>[x+Math.sin(j*TAU/14)*r,4.349+Math.cos(j*TAU/14)*r,.316]
    m.tube(p(i,.229),p(i+.5,.43),.022,.014,marfil,M.marble,4,false)
    m.tube(p(i+1,.229),p(i+.5,.43),.022,.014,marfil,M.marble,4,false)
    m.tube(p(i,.171),p(i+1,.171),.033,.034,fondo,M.metal,5,false)
  }
}

function acceso(m,detalle){
  const w=ancho
  for(const [a,b] of [[-w/2,puerta-.936],[puerta+.936,w/2]]){
    const u=(a+b)/2
    m.box(u,1.507,-.061,b-a,4.457,.432,travertino,M.marble)
    if(detalle){
      for(let j=1;j<=7;j++)paño(m,u,j*.459,.159,b-a,.024,0xc1ac99,M.marble)
      for(let j=1;j<=5;j++)paño(m,a+j*1.548,1.801,.159,.015,3.586,0xb6a28e,M.marble)
    }
  }
  m.box(puerta,3.233,-.03,1.876,.931,.376,dorado,M.metal)
  for(const lado of [-1,1]){
    const x=puerta+lado*.932
    m.box(x,1.646,.105,.094,3.991,.392,dorado,M.metal)
    m.box(x-lado*.058,1.383,-.571,.08,2.795,1.112,0x263737,M.glass)
    m.box(x-lado*.13,1.124,-.962,.045,.58,.047,0xecc285,M.metal)
  }
  m.box(puerta,-.041,.209,2.019,.113,.568,travertino,M.marble)
  m.box(1.031,2.883,.203,1.903,.557,.135,marfil,M.marble)
  m.box(.355,2.883,.288,.468,.457,.051,0x38785d,M.plaster)
  letters(m,'A',[.355,2.864,.321],[1,0],.276,.433,marfil)
  letters(m,'PUERTA DE',[1.232,2.979,.281],[1,0],1.076,.164,0x344c46)
  letters(m,'ALMERÍA',[1.232,2.797,.281],[1,0],1.087,.231,0x344c46)
  m.box(4.901,1.68,.189,1.111,3.89,.084,0x553826,M.rubber)
  if(detalle){
    for(let i=0;i<7;i++)m.box(4.435+.154*i,1.681,.262,.047,3.845,.086,fondoDorado,M.metal)
    for(let i=0;i<8;i++)m.box(puerta,2.833+i*.111,.204,1.828,.027,.063,0xdabc87,M.metal)
    m.box(4.284,2.184,.344,.285,.258,.047,0xe9ddd2,M.marble)
    // Dirección pública de la Junta. La clave del callejero se conserva.
    letters(m,'27',[4.284,2.178,.371],[1,0],.227,.153,0x36544c)
    m.box(1.238,3.397,.279,.157,.102,.164,metal,M.metal)
    m.ellipsoid(1.238,3.324,.352,.098,.086,.117,marfil,M.lamp,7,5)
    m.box(2.027,1.33,.217,.114,.376,.096,metal,M.metal)
    m.box(2.027,1.377,.271,.075,.151,.02,marfil,M.lamp)
  }
  dintel(m,w,detalle)
  for(const y of [5.016,5.341,5.744])m.box(0,y,.181,w,.045,.042,dorado,M.metal)
  for(let i=-3;i<=3;i++)m.box(i*1.777,5.351,.177,.042,.802,.042,dorado,M.metal)
}

export function puertaAlmeria(m,b,city,detalle,portal,s){
  const cota=b.cotaPuerta-city.land.base(b.cx,b.cz)
  const nivel=cota+4.968*s,n=Math.max(1,Math.round((b.height-nivel)/3.027))
  const planta=(b.height-nivel)/n
  return volumen(m,b,city,0xf6edd8,({i,w,low,wall})=>{
    if(i===portal){
      wall(-w/2,w/2,cota+3.358*s,b.height)
      aEscala(m,0,cota,0,s,()=>acceso(m,detalle))
    }else{
      wall(-w/2,w/2,Math.min(low,cota-.514),b.height)
      const pie=Math.min(low,cota-.186)
      m.box(0,(nivel+pie)*.5,.033,w,nivel-pie,.124,sillar,M.ashlar)
    }
    m.box(0,b.height-.083,.025,w,.189,.114,marfil,M.marble)
    if(w<2.391 || city.survey && [12,14,15,16,17].includes(i))return
    const modulos=i===portal?3:Math.max(1,Math.floor(w/2.783))
    for(let k=0;k<n;k++){
      const y=nivel+(k+.5)*planta
      m.box(0,y-planta*.471,.049,w,.093,.132,0xe2d5bf,M.plaster)
      for(let j=0;j<modulos;j++){
        const u=(j+.5-modulos*.5)*w/modulos,t=w/modulos*.631
        m.box(u,y,.073,t,planta*.547,.131,cristal,M.window)
        m.box(u,y+.037,.139,.054,planta*.543,.053,marfil,M.metal)
        const persiana=(j+3*k)%4
        if(persiana){
          const alto=planta*(persiana===2?.531:.146)
          m.box(u,y+planta*.268-alto*.5,.171,t+.013,alto,.087,marfil,M.plaster)
        }
        if(i===portal && j===1){
          m.box(u,y-.976,.454,t+.712,.161,1.018,sillar,M.marble)
          m.box(u,y-.236,.923,t+.415,.078,.068,metal,M.metal)
          if(detalle)reja(m,u,y-.578,.914,t+.371,.664,metal)
        }
      }
    }
  })
}

// El desnivel del modelo digital sube por delante de la fachada. El
// enclave abre a la acera. La escalera queda a su derecha, tras la verja.
function acera({city,p,a,y,m,rect,tree,rng},nivel){
  const cota=nivel-y
  const altura=(u,v)=>{
    const t=Math.max(smooth(8.936,14.48,Math.abs(u)),smooth(5.880,7.218,v))
    return mix(cota,city.land.base(...p(u,v))-y+.015,t)
  }
  const izq=-12.741,der=17.128,largo=7.433
  const losa=(i,j)=>{
    const u=mix(izq,der,i/32),v=largo*j/12
    return [u,altura(u,v),v]
  }
  for(let i=0;i<32;i++)for(let j=0;j<12;j++){
    m.quad(losa(i,j+1),losa(i+1,j+1),losa(i+1,j),losa(i,j),0xe2d6c6,M.paving,
      [i*.236,j*.159,(i+1)*.236,(j+1)*.159])
  }
  const centro=(der+izq)/2
  city.addStep(...p(centro,largo/2),der-izq,largo+.002,a,y,(u,v)=>altura(u+centro,v+largo/2))
  m.at(pose(0,cota,0),()=>{
    for(const z of [.456,5.773,6.113]){
      m.box(0,-.076,z,17.731,.162,.126,0xbdafa2,M.marble)
    }
    // El bajo se prolonga a poniente del frente catastral.
    for(const [u,w] of [[-7.17,3.253],[-10.477,3.354]]){
      const top=u< -9?3.673:4.945
      m.box(u,top*.481,-1.37,w,top*1.038,2.737,travertino,M.marble)
      rect(u,-1.37,w,2.737,top)
      m.box(u,top-.581,.025,w,1.165,.281,0xbd9765,M.metal)
      m.box(u,top+.02,.082,w,.127,.352,dorado,M.metal)
      for(let j=1;j<=5;j++)paño(m,u,j*.459,.012,w,.017,0xc0ad9b)
      for(let j=0;j<=2;j++)m.box(u,top+.263+j*.231,.035,w,.048,.045,metal,M.metal)
      for(const d of [-1,1])m.box(u+d*w*.43,top+.36,.037,.036,.761,.047,metal,M.metal)
    }
    const n=7,huella=.337
    for(let i=0;i<=n;i++){
      const v=.063-i*huella,t=.152*i
      m.box(7.285,t-.68,v,3.268,1.36,huella+.002,0xe5cfb6,M.marble)
      city.addStep(...p(7.285,v),3.268,huella+.002,a,nivel+t)
    }
    m.box(7.269,2.093,-2.496,3.435,4.264,.303,0x443026,M.iroko)
    for(const d of [-1,1]){
      const x=7.285+d*1.677
      m.box(x,1.825,-1.334,.186,4.699,2.703,travertino,M.marble)
      rect(x,-1.334,.186,2.703,4.161)
      for(let j=0;j<11;j++)m.box(x,4.683,-.025-j*.231,.049,1.065,.047,dorado,M.metal)
      for(const h of [4.354,5.016])m.box(x,h,-1.131,.064,.057,2.456,dorado,M.metal)
    }
    for(let j=0;j<=20;j++){
      const x=5.728+j*.156
      m.box(x,1.535,-.793,.056,2.362,.071,metal,M.metal)
      m.post(x,2.704,-.793,.128,.057,dorado,M.metal,5,.008)
    }
    for(const t of [.44,1.269,2.408])m.box(7.29,t,-.81,3.31,.064,.087,metal,M.metal)
    rect(7.29,-.798,3.314,.072,2.863)
    m.box(7.29,4.145,-.977,3.579,.215,2.433,marfil,M.marble)
    m.box(7.29,4.828,-.987,3.574,1.127,2.393,0xe6d6c8,M.plaster)
    m.box(7.29,4.843,.223,3.424,.864,.064,0x745032,M.metal)
    for(let i=0;i<=23;i++)m.box(5.671+.14*i,4.843,.275,.066,.935,.053,0xcc9b5b,M.metal)
    // Murete y cerrajería de la parcela del lado oriental.
    m.box(13.097,1.404,-2.773,8.094,3.719,5.646,sillar,M.marble)
    rect(13.097,-2.773,8.094,5.646,3.296)
    for(let i=0;i<42;i++)m.box(9.143+i*.191,3.799,-.054,.054,1.232,.057,metal,M.metal)
    for(const t of [3.458,4.287])m.box(13.089,t,-.081,8.097,.087,.092,metal,M.metal)
    for(let i=0;i<12;i++)mata(m,9.57+i*.588,3.458,-.871,.561+rng()*.319,0xbb5c86,rng)
    for(let j=0;j<4;j++)m.box(9.128+2.626*j,1.514,.063,.196,3.543,.192,marfil,M.marble)
  })
  const banco=city.prop('bench',...p(-.898,.816),a+Math.PI,.457,.881)
  banco.y=nivel
  rect(-.898,.816,1.884,.573,.961)
  const palmera=tree(-4.83,5.927,'palm',8.944)
  if(palmera)Object.assign(palmera,{y:nivel,alcorque:true})
}

export function visitaPuerta(world,b){
  const {city}=world,real=!!city.survey
  const f=frente(contorno(b),real?4:3),{x,z,yaw}=f
  const p=(u,v)=>offset([x,z],u,v,yaw),eje=puerta*f.w/ancho
  const piso=real?city.land.base(...p(3.193,7.416))+.052:city.land.base(x,z)+.082
  b.cotaPuerta=piso
  if(real){
    city.land.cajaEscalera(...p(2.567,2.384),30.414,7.197,yaw,()=>piso-.168)
    city.land.cajaEscalera(...p(7.287,-.886),3.359,2.889,yaw,()=>piso-.257)
  }
  // La sala ocupa sólo la crujía bajo las viviendas. El recorte deja al
  // descubierto el foso sin bajar la calzada ni la manzana de detrás.
  const largo=real?19.729:9.295
  const rebaje=(u,v,w,d)=>{
    const [x,z]=p(u,v)
    city.land.basements.push({x,z,c:Math.cos(yaw),s:Math.sin(yaw),w:w/2,d:d/2,y:piso-.425})
  }
  rebaje(0,real?-3.804:-4.618,real?11.04:10.555,real?10.671:9.907)
  if(real){
    rebaje(-1.239,-14.237,9.821,13.264)
    // En el fondo del foso la cuadrícula del relieve se levanta más
    // de cuatro metros. Recortar sólo los tres vértices bajo la finca.
    rebaje(.2,-20.71,7.815,3.126)
  }
  b.clearance=5.056
  const vano=(a,b,radio)=>({a:p(...a),b:p(...b),width:radio})
  const inicio=real?4.557:2.552,paso=real?12.828:5.687
  b.passages=[vano([eje,1.119],[eje,-1.787],.849),
    vano([-3.459,-1.669],[3.102,-1.669],1.385),
    vano([-.444,-1.551],[-.444,-paso],1.098),
    vano([-3.696,-paso],[2.452,-paso],.974),
    vano([2.385,-paso],[2.385,-largo+1.089],.998)]
  if(real)b.passages.push(vano([-3.545,-3.12],[3.533,-3.12],1.321))
  city.addCeiling(...p(0,-largo/2),10.731,largo,yaw,piso+4.49)
  city.addStep(...p(0,-largo/2),10.552,largo+.169,yaw,piso)
  forecourt(world,[x,z,yaw],site=>{
    if(real)acera(site,piso)
    else{
      site.m.box(eje,piso-site.y-.142,.732,2.424,.284,1.473,travertino,M.marble)
      city.addStep(...p(eje,.732),2.424,1.473,yaw,piso)
    }
    salaPuerta(site,piso,inicio,paso,largo,eje)
  },28,298)

  const zona='Casco histórico',exterior=city.vistasBarrio.get(zona)?.get('PuertaAlmeria')
  if(!exterior)return
  const acceso=p(eje,real?7.416:1.387),fin=p(2.385,real?-17.018:-7.557)
  const {points,edges,leg}=walkingPath(acceso)
  leg('Vestíbulo de la Puerta de Almería',p(eje,-1.69),p(-.444,-1.69))
  leg('Puerta de la muralla',p(-.444,-paso))
  leg('Factoría de salazones',p(2.385,-paso),fin)
  const parkWalk={points,edges,activity:'PaseoSalazones',hour:15.56,
    from:'Portón del enclave',to:'Balsas de salazón',
    hint:'Entra bajo el 27, gira a la izquierda y cruza entre las torres de la muralla',
    aliases:'Puerta de Almería muralla califal factoría romana salazones Al-Mariyya Parque Nicolás Salmerón'}
  const comun={carAccess:exterior.access,parkWalk,continueOnFoot:true,hour:parkWalk.hour}
  vistaBarrio(city,zona,{...comun,key:'PortonEnclave',description:'Portón del enclave · Parque Nicolás Salmerón 27',
    access:acceso,face:p(eje,-inicio),pitch:real?-.129:.015})
  vistaBarrio(city,zona,{...comun,key:'Salazones',description:'Las seis balsas de salazón',
    access:fin,face:p(-1.246,real?-16.45:-7.35),pitch:.344})
}
