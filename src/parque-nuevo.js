import { delfines, remador } from './estanques-parque.js'
import { forecourt } from './forecourt.js'
import { offset, pose, TAU } from './math.js'
import { M } from './mesh.js'
import { connectStreet } from './paseos.js'
import { paving, ribbon, settleGarden, surface, walkLevel } from './suelo.js'
import { vistaBarrio } from './vistas-barrio.js'

const albero=0xdfbf91,losas=0xd6c6b3,marmol=0xe6d6ba,piedra=0xc4a788,verde=0x486a2a
const forja={family:'forja',paint:0x263531}
const tramo=(l,r,b,t)=>[[l,b],[r,b],[r,t],[l,t]]
const arco=(x,z,r,a,b,n)=>Array.from({length:n+1},(_,i)=>{
  const t=a+(b-a)*i/n
  return [x+r*Math.cos(t),z+r*Math.sin(t)]
})

function suelo(site,planta,c,mat,y,paso=2.484){
  paving(site,planta,c,mat,y,2.617,[],paso)
  surface(site,planta,y)
}

// La topografía de la ciudad recoge la pendiente de las calles del
// contorno. Cada rellano se entrega a ella gradualmente, también al andar.
function rellano(site,altura,margen){
  const previo=site.h
  const h=(u,v)=>{
    const peso=Math.max(0,1-Math.max(0,margen(u,v)))
    return previo(u,v)*(1-peso)+altura*peso
  }
  site.h=h
  site.on=(u,v,t=0)=>[u,h(u,v)+t,v]
}

function vista(city,ficha,...pasos){
  connectStreet(city,ficha,...pasos)
  vistaBarrio(city,'Centro',ficha)
}

function banco(site,u,v,ang){
  const {city,p,tree}=site
  for(const d of [-.81,.81])if(city.collision(...p(...offset([u,v],d,0,ang)),.39))return
  const b=tree(u,v,'bench',.871,ang)
  if(!b)return
  b.y=walkLevel(city,b.x,b.z)
  b.finish=forja
}

function farola(site,u,v){
  const o=site.tree(u,v,'lamp',4.395)
  if(o)o.finish=forja
}

function copa(site,u,v,grande=false){
  const {city,tree,p,rng}=site
  if(city.objectAt(...p(u,v),grande?2.16:1.877))return
  const o=tree(u,v,'tree',grande?15.73:10.956+3.99*rng())
  if(!o)return
  if(grande){
    o.copa='centenario'
    o.radius=1.209
  }else o.copa='extendida'
}

function parterre(site,l,r,s,z,d,flor=false){
  const {m,rng,rect,h}=site
  const planta=tramo(l,r,z*s,d*s)
  suelo(site,planta,0x829c49,M.grass,.089)
  ribbon(site,planta,.156,piedra,M.ashlar,.06,true,.084)
  const v=(z+.388)*s,a=l+.381,b=r-.381
  ribbon(site,[[a,v],[b,v]],.507,verde,M.grass,.117,false,.447)
  rect((a+b)*.5,v,b-a,.586,.616)
  const n=Math.floor((b-a)/1.159)
  for(let i=0;i<n;i++){
    const u=a+(i+.5)*(b-a)/n
    const y=h(u,v)
    m.ellipsoid(u,y+.551,v,.687,.097+rng()*.062,.306,i%3?0x4e722c:0x627d37,M.grass,6,3)
    if(!flor || i%2)continue
    for(const k of [-1,1]){
      const x=u+.356*k,w=v+s*1.065,t=h(x,w)
      m.ellipsoid(x,t+.297,w,.557,.276,.444,0x619036,M.grass,6,3)
      m.ellipsoid(x,t+.492,w,.359,.147,.289,i%4?0xdb6475:0xffe6a1,M.plaster,6,3)
    }
  }
}

function arboleda(site){
  const {m,city,tree,h}=site,l=-40,r=42.5,d=city.survey?18.48:11.523
  suelo(site,tramo(l,r,-d,d),0xc9bea8,M.tile,.064)
  // Los dos cruces de la calle central desembocan en el carril bici.
  for(const u of [-4.54,39.58])
    suelo(site,tramo(u-1.719,u+1.719,-d,d),losas,M.paving,.118)
  suelo(site,tramo(l+1.063,r,-3.226,3.187),0xcebfaa,M.paving,.118)
  for(const s of [-1,1]){
    for(const [a,b] of [[-36.816,-8.029],[2.617,35.916]]){
      const planta=tramo(a,b,s*4.116,s*7.077)
      suelo(site,planta,0x846347,M.dirt,.087)
      ribbon(site,planta,.192,piedra,M.ashlar,.056,true,.109)
      for(let j=0;j<4;j++){
        const u=a+(j+.53)*(b-a)/4
        copa(site,u,s*5.668,j===1 || j===3 && s<0)
      }
      for(const u of [a+1.828,b-2.67]){
        banco(site,u,s*3.146,s>0?0:Math.PI)
        farola(site,u+1.712,s*3.479)
      }
    }
    const v=s*(city.survey?12.721:10.498)
    for(let i=-4;i<=4;i++){
      const u=i*8.478+1.522*s
      if(Math.abs(u+4.54)<2.438)continue
      if(i%3)copa(site,u,v)
      else tree(u,v,'palm',10.764)
    }
    if(!city.survey)continue
    for(const [a,b] of [[-31,-9],[2,34]])parterre(site,a,b,s,11.114,17.713)
    for(const u of [-22.614,3.588,23.684])copa(site,u+2.282*s,s*15.857)
  }
  const u=.518,v=1.117
  m.post(u,h(u,v)-.284,v,.731,1.926,piedra,M.ashlar,28)
  m.post(u,h(u,v)+.432,v,.114,1.973,marmol,M.marble,28)
  m.post(u,h(u,v)+.54,v,.019,1.688,0x719044,M.grass,28)
  for(let i=0;i<20;i++){
    const a=TAU*i/20,x=u+Math.cos(a)*1.336,z=v+Math.sin(a)*1.336
    m.ellipsoid(x,h(u,v)+.657,z,.313,.253,.291,0x827d31,M.grass,6,3)
    m.ellipsoid(x,h(u,v)+.832,z,.239,.131,.205,i%3?0xe47878:0xffe2b1,M.plaster,6,3)
  }
  tree(u,v,'palm',8.845)
  site.prop(u,v,1.935,.637)
}

function cenador({m,h,rect,soffit,rng}){
  const y=h(29.172,0)+3.441
  for(let i=-2;i<=2;i++){
    const u=29.172+3.173*i
    for(const s of [-1,1]){
      const v=s*2.35,b=h(u,v)-.244
      m.box(u,(b+y)/2,v,.341,y-b,.357,piedra,M.ashlar)
      m.box(u,b+.681,v,.451,.814,.462,marmol,M.marble)
      m.box(u,y-.193,v,.502,.207,.506,marmol,M.marble)
      rect(u,v,.456,.463,y-b)
    }
    m.box(u,y,0,.222,.211,5.584,0x504237,M.iroko)
  }
  for(const s of [-1,1]){
    for(const v of [.75,1.634,2.35])m.box(29.172,y+.12,v*s,13.981,.144,.139,0x75533d,M.iroko)
    for(let j=0;j<18;j++){
      const u=22.717+j*.786,v=(1.87+rng()*.834)*s
      m.ellipsoid(u,y+.126,v,.63,.417+rng()*.233,.992,j%3?0x437130:0x558638,M.grass,7,3)
      if(j%3)m.ellipsoid(u,y-.101,v*.806,.278,.218,.314,j%2?0xffdc54:0xe98e36,M.plaster,6,3)
    }
  }
  soffit(29.172,0,13.963,5.573,y-.159)
}

// Escenario lobulado al aire libre. Tres boceles bajos permiten
// atravesarlo desde el parque sin interrumpir el camino del templete.
function templete(site){
  const {city,m,p}=site,d=city.survey?18.563:11.462,r=city.survey?15.211:10.775
  rellano(site,0,(u,v)=>(Math.hypot(u,v)-7.061)/(d-7.273))
  suelo(site,tramo(-24.808,40.693,-d,d),albero,M.paving,.047)
  const ruedo=arco(0,0,r-.228,0,TAU,48).slice(0,-1)
  suelo(site,ruedo,0xdebea2,M.tile,.07)
  ribbon(site,arco(0,0,r-.733,0,TAU,48).slice(0,-1),.411,0x975e49,M.brick,.084,true)
  for(let i=0;i<3;i++){
    const niveles=arco(0,0,5.843-.429*i,0,TAU,80).slice(0,-1).map(([x,z],k)=>{
      const s=1+.046*Math.cos(TAU*k/10)
      return [x*s,z*s]
    })
    const t=.07+.161*(i+1)
    m.polygon(niveles,t,i===2?0xdeb99c:marmol,M.paving,2.67)
    ribbon(site,niveles,.165,piedra,M.ashlar,t-.181,true,.193)
    surface(site,niveles,t)
  }
  for(let i=0;i<4;i++){
    const desde=i*TAU/4+.318,hasta=desde+TAU/4-.636
    const pared=arco(0,0,r,desde,hasta,10)
    ribbon(site,pared,.714,piedra,M.ashlar,.034,false,.694)
    ribbon(site,pared,.79,marmol,M.marble,.661,false,.157)
    for(let k=1;k<pared.length;k++){
      const [u,v]=pared[k-1],[x,z]=pared[k]
      site.rect((x+u)/2,(v+z)/2,Math.hypot(x-u,z-v),.766,.832,Math.atan2(z-v,x-u))
    }
    for(const t of [desde,hasta]){
      const x=Math.cos(t)*r,z=Math.sin(t)*r
      farola(site,x*1.119,z*1.119)
      if(city.survey)copa(site,x*1.259,z*1.259)
    }
    const a=(desde+hasta)*.5
    banco(site,Math.cos(a)*(r-1.018),Math.sin(a)*(r-1.018),a-Math.PI/2)
  }
  for(const s of [-1,1]){
    for(const x of [-21.817,-16.001,14.416,21.752,29.683,37.221])copa(site,x,s*7.353,x===21.752)
    if(city.survey)for(const x of [-19.571,16.477,25.137,34.106])copa(site,x,s*14.194)
    parterre(site,17.934,38.573,s,4.811,d-1.016,true)
  }
  cenador(site)
  vista(city,{key:'TempleteParque',description:'Plaza del Templete · Parque Nuevo',
    nombres:['Parque Nuevo','Plaza del Templete','Templete de la Música','Kiosco de la Música','Quiosco de música del Parque Nicolás Salmerón'],
    access:p(-13.287,-2.817),face:p(9.398,4.466),pitch:.029,hour:15.432},
    ...(city.survey?[p(-27.85,-1.621)]:[p(-30.586,-22.38),p(-30.586,-.155)]))
}

function paseoDelfines(site){
  const {city,p}=site,d=city.survey?18.391:11.682
  // Los bordillos de piedra están en sardinel. El eje se bifurca
  // junto al vaso, con salida a cada acera antes del cenador.
  const h=(city.survey?3.861:1.425)-site.y
  rellano(site,h,(x,z)=>Math.max((Math.abs(x)-22.374)/9.661,(Math.abs(z)-6)/(d-6.1)))
  suelo(site,tramo(-34.171,43.72,-d,d),0xe1c7a6,M.paving,.044,1.877)
  delfines(site)
  for(const s of [-1,1]){
    ribbon(site,[[-23.763,s*6.828],[17.449,s*6.828]],.173,0xb99773,M.brick,.069)
    const v=s*9.238
    parterre(site,-25.271,17.924,s,10.177,d-.296,city.survey)
    parterre(site,20.847,34.824,s,10.177,d-.296)
    for(let i=0;i<5;i++){
      const u=i*10.199-23.047
      farola(site,i===2?2.946:u,v)
      if(i%2===0)banco(site,u+2,v,s>0?0:Math.PI)
      if(!city.survey)continue
      const x=u+1.489,z=14.991*s
      if(i%2)copa(site,x,z)
      else site.tree(x,z,'palm',10.853)
    }
    copa(site,-32.977,s*6.659)
    copa(site,28.994,s*6.246)
    if(city.survey)copa(site,32.051,s*14.414)
    farola(site,24.403,s*8.766)
    banco(site,32.28,v,s>0?0:Math.PI)
  }
  vista(city,{key:'Delfines',description:'Fuente de los Delfines · Parque Nuevo',
    nombres:['Los Delfines','Delfines','Fuente de los Delfines','Estanque de los Delfines','Parque Nuevo de Nicolás Salmerón'],
    access:p(-5.529,7.672),face:p(-2.575,.179),pitch:-.038,hour:15.432},
    ...(city.survey?[p(49.102,0)]:[p(35.934,-22.38),p(35.934,0)]),
    p(30.328,.25),p(25.328,5.1),p(21.328,7.672))
}

function muroCurvo(site,s){
  const curva=arco(16.577,s*8.46,7.789,.084*s,(Math.PI-.084)*s,14)
  ribbon(site,curva,.638,piedra,M.ashlar,.044,false,.428)
  ribbon(site,curva,.684,marmol,M.marble,.458,false,.133)
  for(let i=1;i<curva.length;i++){
    const [x,z]=curva[i-1],[u,v]=curva[i]
    site.rect((x+u)/2,(z+v)/2,Math.hypot(u-x,v-z),.69,.591,Math.atan2(v-z,u-x))
  }
}

// La antigua puerta de coral se trasladó al paseo marítimo. Las letras
// vegetales de 2025 miran al muelle de Levante desde este extremo.
function jardinera({m,h,rect,rng}){
  const x=51.143,y=h(x,0)+.286
  m.at(pose(x,y,0,-Math.PI/2),()=>{
    m.box(0,-.394,0,7.448,.792,1.802,0x959846,M.ashlar)
    m.box(0,.042,0,7.523,.092,1.968,0x98a445,M.grass)
    const tallo=(x0,y0,x1,y1,w=.221)=>{
      const l=Math.hypot(x1-x0,y1-y0)
      m.at(pose((x0+x1)*.5,(y0+y1)*.5+.09,0,0,0,Math.atan2(y1-y0,x1-x0)),()=>{
        m.box(0,0,0,l+.069,w,.356,0x356432,M.grass)
        const n=Math.ceil(l/.117)
        for(let i=0;i<n;i++)for(const s of [1,-1]){
          const x=l*((i+.5)/n-.5),y=(rng()-.5)*.117
          const color=[0x679246,0x92ad5d,0xc25952,0x607a42,0x95ac72,0x9dab48][Math.floor(rng()*6)]
          m.ellipsoid(x,y,s*.157,.099,.085,.079,color,M.grass,5,3)
        }
      })
    }
    for(const a of [-3.401,2.573]){
      tallo(a,0,a+.366,1.127)
      tallo(a+.41,1.127,a+.818,0)
      tallo(a+.178,.399,a+.662,.399)
    }
    tallo(-2.282,1.157,-2.282,.104)
    tallo(-2.292,.088,-1.594,.088)
    for(const s of [-1,1]){
      const x=-.855+s*.406
      tallo(x,0,x,1.135)
      tallo(x,1.128,-.855,.459)
    }
    tallo(-.065,0,-.065,1.099)
    for(const y of [.094,.58,1.066])tallo(-.104,y,.619,y)
    tallo(.951,0,.951,1.13)
    for(const y of [.548,1.069])tallo(.968,y,1.52,y)
    tallo(1.532,1.063,1.68,.92)
    tallo(1.675,.914,1.675,.691)
    tallo(1.676,.694,1.528,.552)
    tallo(1.28,.551,1.741,0)
    tallo(2.121,0,2.121,1.153)
    tallo(2.058,1.283,2.336,1.463,.127)
  })
  rect(x,0,1.976,7.523,1.872)
}

function paseoRemador(site){
  const {city,p}=site,d=city.survey?18.402:11.628
  const h=(city.survey?3.874:1.42)-site.y
  rellano(site,h,(x,z)=>Math.max((Math.abs(x)-15.387)/4.842,(Math.abs(z)-5.581)/(d-5.62)))
  suelo(site,tramo(-20.992,56.676,-d,d),0xd6c6af,M.paving,.044,1.974)
  remador(site)
  for(const s of [-1,1]){
    const v=8.433*s
    if(city.survey)muroCurvo(site,s)
    parterre(site,-19.728,8.409,s,9.546,d-.527)
    parterre(site,26.649,54.541,s,9.546,d-.527,city.survey)
    for(const x of [-18.114,-8.038,7.274,27.038,38.306,53.188])farola(site,x,v)
    for(const x of [-12.356,-1.941,29.638,46.433])banco(site,x,v,s>0?0:Math.PI)
    for(const x of [25.886,34.019,41.707,49.262])site.tree(x,s*5.106,'palm',8.79+site.rng()*2.442)
    if(city.survey){
      for(const x of [-16.871,-7.254,2.781,29.843,38.234,47.463,52.118])
        if(x>30)site.tree(x,s*12.424,'palm',9.783)
        else copa(site,x,s*14.441)
    }
    ribbon(site,[[23.757,4.118*s],[55.068,4.118*s]],.18,0x896e58,M.brick,.072)
  }
  jardinera(site)
  vista(city,{key:'Remador',description:'Fuente del Remador · Parque Nuevo',
    nombres:['El Remador','Fuente del Remador','Fuente del Remero','Fuente de los Hombres del Mar','Monumento a la Marina Española'],
    access:p(2.806,7.397),face:p(-3.707,-.883),pitch:-.049,hour:13.943},
    ...(city.survey?[p(-27.05,0)]:[p(-20.514,-22.38),p(-20.514,0)]),
    p(-18.824,0),p(-17.196,5.513),p(-15.212,7.397))
  vista(city,{key:'Jardinera',description:'Letras de Almería · Parque Nicolás Salmerón',
    aliases:['Jardinera de Almería','Letras vegetales','Escultura vegetal de Almería'],
    access:p(55.778,5.121),face:p(51.143,1.411),pitch:.049,hour:9.406},
    city.survey?p(57.618,3.825):p(55.778,22.38))
}

export function* parqueNuevo(world){
  const {city}=world
  if(!city.survey && city.map.source!=='local')return
  // Eje de las dos láminas de agua levantadas en el plano. El mapa
  // abreviado desplaza este eje hacia el puerto para no cortar la calzada.
  const eje=city.survey?[-271.565,474.805]:[-282.628,490.879],a=.6028
  if(!city.survey)forecourt(world,[...offset(eje,256.112,0,a),a],site=>{
    suelo(site,tramo(-5.72,5.72,-11.628,11.628),losas,M.paving,.044)
  },16,234)
  const tramos=[[64.5,49,arboleda],[131.808,49,templete],[206.672,51,paseoDelfines],[282.824,64,paseoRemador]]
  for(const [u,r,dibuja] of tramos){
    const primero=city.streetProps.length
    forecourt(world,[...offset(eje,u,0,a),a],dibuja,r,307)
    settleGarden(city,primero)
    yield
  }
}
