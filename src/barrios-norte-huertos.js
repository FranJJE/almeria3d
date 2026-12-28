import { recolocar } from './callejas-plaza-vieja.js'
import { pose, TAU } from './math.js'
import { M, UP, tint } from './mesh.js'
import { forecourt } from './forecourt.js'
import { panel } from './viviendas.js'
import { letters } from './lettering.js'
import { connectStreet } from './paseos.js'
import { settleGarden } from './suelo.js'
import { libre, maceta } from './levante-arquitectura.js'
import { vistaBarrio } from './vistas-barrio.js'
import { instalarRiego } from './riego.js'

const madera=0xb38962,pino=0xd4b484,verde=0x33654b,hierro=0x4d5650,cal=0xebe4d2

function roseta(m,x,y,z,r,verdura,tono){
  const c=tint(verdura?0x79a746:0x589045,tono)
  for(let i=0;i<6;i++){
    const a=2.39996*i+tono,d=r*(1.14-.086*i)
    const u=d*Math.sin(a),v=d*Math.cos(a)
    const raiz=[x,y,z],borde=[x+u,y+r*(.472+i*.157),z+v]
    const izq=[x+u*.536-v*.482,y+r*.725,z+v*.536+u*.482]
    const der=[x+u*.536+v*.482,y+r*.74,z+v*.536-u*.482]
    m.tri(raiz,izq,borde,c,M.plaster,UP)
    m.tri(raiz,borde,der,tint(c,.835),M.plaster,UP)
  }
  if(verdura)m.ellipsoid(x,y+r*.6,z,r*.55,r*.603,r*.55,0xb6c653,M.plaster,5,3)
}

function hoja(m,[x,y,z],giro,r,c){
  const u=Math.cos(giro)*r,v=Math.sin(giro)*r
  const borde=[x+u,y+.19*r,z+v],nervio=[x+u*.591,y+.394*r,z+v*.591]
  for(const s of [-1,1]){
    const lado=[x+u*.518+s*v*.274,y+.172*r,z+v*.518-s*u*.274]
    m.quad([x,y,z],lado,borde,nervio,s<0?c:tint(c,1.19),M.plaster,undefined,UP)
  }
}

function tomatera(m,pt,i,j,s){
  const [x,y,z]=pt,a=i*2.39+j*.814
  for(let k=0;k<5;k++)hoja(m,pt,a+k*TAU/5,.177+.059*Math.cos(a+k),j%2?0x529137:0x3c7b31)
  const pos=[x+.072*Math.sin(a),y-.036,z+s*.091]
  m.tube(pt,pos,.012,.008,0x597430,M.plaster,4,false)
  m.ellipsoid(pos[0],y-.103,pos[2],.083,.076,.081,(j+i)%4===1?0xf08d19:0xe13f22,M.plaster,7,4)
  for(let k=0;k<4;k++)hoja(m,pos,k*Math.PI*.5,.054,0x578432)
}

function girasol(m,x,y,z,alto,i){
  const ang=-.919+Math.cos(i*1.28)*.32
  m.post(x,y,z,alto,.013,0x49722e,M.plaster,4)
  for(const s of [-1,1])hoja(m,[x,y+alto*(.523+s*.152),z],ang+s*1.53,.207,0x468331)
  m.at(pose(x,y+alto,z,ang,-.217),()=>{
    const p=(a,d,h)=>[Math.cos(a)*d,Math.sin(a)*d,h]
    for(let i=0;i<13;i++){
      const a=i*TAU/13
      m.quad(p(a,.034,0),p(a-.233,.108,.016),p(a,.163,i%2?.032:.009),
        p(a+.233,.108,.016),i%2?0xffba24:0xffdf37,M.plaster,undefined,[0,.27,.963])
    }
    m.ellipsoid(0,0,0,.079,.077,.037,0x754024,M.plaster,8,4)
    m.ellipsoid(0,0,.023,.052,.054,.021,0x4e301e,M.dirt,7,3)
  })
}

function calabaza(m,x,y,z,r,c){
  // Nervaduras en torno a un centro ligeramente hundido.
  const cortes=[[.047,.138,-1],[.682,.131,-.722],[.949,.412,-.359],
    [1,.703,0],[.872,1.118,.649],[.53,1.299,.922],[.087,1.176,.987]]
  for(let j=0;j<=16;j++)for(const [k,[d,h,v]] of cortes.entries()){
    const a=TAU*j/16,u=r*d*(j%2?1:.891),l=Math.sqrt(1-v*v)
    const p=[x+u*Math.cos(a),y+r*h,z+.878*u*Math.sin(a)]
    const n=[l*Math.cos(a),v,l*Math.sin(a)]
    const i=m.vertex(p,n,j%2?c:tint(c,.836),M.plaster,0,0),prev=i-cortes.length
    if(j && k){
      m.index(prev-1,prev,i)
      m.index(prev-1,i,i-1)
    }
  }
  m.tube([x,y+1.109*r,z],[x-.038,y+r*1.553,z+.028],.037,.018,0x6a7735,M.bark,6)
}

function bancal(site,u,v,w,cultivo){
  const {m,a,city,p,h,on,rng,rect}=site
  if(!libre(city,...p(u,v),w+.168,1.816,a))return
  const d=.742,tomate=cultivo===0
  const q=(x,z,t)=>on(u+x,v+z,t)
  const n=Math.round(w/.619),plantas=n-1
  // Las tablas y el riego siguen la rasante. No se nivela el suelo de
  // toda la parcela ni se interrumpen las aceras que rodean cada solar.
  for(let i=0;i<n;i++){
    const l=w*(i/n-.5),r=l+w/n
    m.quad(q(l,d,.127),q(r,d,.127),q(r,-d,.127),q(l,-d,.127),0xb28357,M.dirt,[0,0,.427,1],UP)
    for(const s of [-1,1]){
      const z=s*d
      m.quad(q(l,z,-.143),q(r,z,-.143),q(r,z,.161),q(l,z,.161),madera,M.iroko)
      m.tube(q(l,z,.162),q(r,z,.162),.036,.036,pino,M.iroko,4,false)
      m.tube(q(l,s*.286,.146),q(r,s*.286,.146),.016,.016,0x242622,M.rubber,4,false)
    }
  }
  for(const s of [-1,1]){
    const x=s*w/2
    m.quad(q(x,d,-.174),q(x,-d,-.174),q(x,-d,.165),q(x,d,.165),madera,M.iroko)
    m.tube(q(x,d,.162),q(x,-d,.162),.036,.036,pino,M.iroko,4)
    for(const v of [-1,1])m.post(...q(x,v*d,-.172),.442,.052,madera,M.iroko,5)
  }
  if(tomate)m.tube(q(-w/2,0,1.47),q(w/2,0,1.47),.034,.034,pino,M.iroko,6)
  for(let i=0;i<plantas;i++){
    const x=w*((i+.5)/plantas-.5)
    for(const s of [-1,1]){
      const z=.387*s,y=h(u+x,v+z)+.12
      roseta(m,u+x,y,v+z,.258+rng()*.077,cultivo===1,.782+rng()*.437)
      if(tomate){
        m.tube(q(x,z,.097),q(x,-.068*s,1.671),.028,.018,pino,M.iroko,5)
        let pie=q(x,z,.184)
        for(let j=0;j<3;j++){
          const base=.491+j*.304+rng()*.082,pt=q(x,z*(1-base*.67),base)
          pt[0]+=.058*Math.sin(i*1.213+j*2.347)
          m.tube(pie,pt,.017,.013,0x53813a,M.plaster,4,false)
          if(!j)hoja(m,pt,-1.03*i,.287,0x3e8034)
          pie=pt
          tomatera(m,pt,i,j,s)
        }
      }else if(cultivo===2){
        const d=.194+rng()*.075
        calabaza(m,u+x+.083,y,v+z+.073,d,i%2?0xeb8527:0xf2a331)
      }else if(cultivo===3){
        girasol(m,u+x,y,v+z,.544+rng()*.391,i+s*.647)
      }
    }
  }
  rect(u,v,w,d*2,tomate?1.637:.683)
  return {lado:Math.sign(u),v,w,cultivo}
}

function caseta({m,p,city,a,at,rect},u,v){
  if(!libre(city,...p(u,v),4.517,2.935,a))return false
  at(u,v,0,()=>{
    m.box(-.34,.944,0,3.34,2.964,2.45,0xf2e5cc,M.plaster)
    m.box(-.34,.066,0,3.446,.673,2.523,0xac9273,M.ashlar)
    for(const s of [-1,1]){
      m.tri([-2.016,2.392,s*1.221],[1.339,2.392,s*1.221],[-.34,2.986,s*1.221],0xe8cba4,M.plaster)
      const x=-.34+s*1.949
      m.quad([x,2.41,1.461],[x,2.41,-1.461],[-.34,3.029,-1.461],[-.34,3.029,1.461],0xb96846,M.brick,[0,0,1.4,1.5],[s*.303,.952,0])
      m.tube([x,2.409,1.466],[-.34,3.035,1.466],.082,.082,0xbc6c46,M.plaster,7)
      m.box(x,2.348,0,.092,.146,2.919,0xbd6d4b,M.plaster)
    }
    m.tube([-.34,3.033,-1.5],[-.34,3.033,1.5],.097,.097,0xc96b42,M.plaster,8)
    m.box(-.721,.921,1.28,1.451,2.352,.109,0x284935,M.iroko)
    for(let i=0;i<7;i++)panel(m,-1.275+i*.184,-.082,1.344,.174,2.097,verde,M.iroko)
    for(const h of [.333,1.643])m.box(-.721,h,1.365,1.342,.111,.072,0x5d8659,M.iroko)
    m.box(-.178,.841,1.406,.066,.235,.034,0xe1b069,M.metal)
    m.box(.667,1.577,1.258,.937,.754,.16,0x476968,M.window)
    for(let i=0;i<=4;i++)m.box(.235+i*.217,1.574,1.349,.039,.774,.057,verde,M.metal)
    m.box(-.341,2.291,1.283,2.018,.289,.092,0x366049,M.iroko)
    letters(m,'APEROS',[-.341,2.301,1.341],[1,0],1.636,.27)
    // Depósito de riego, grifo y una pala junto al ventanuco.
    m.post(1.803,-.369,.194,1.819,.452,0x427b6b,M.plaster,14)
    for(let i=0;i<6;i++)m.post(1.803,.165+i*.254,.194,.035,.467,0x285742,M.metal,14)
    m.post(1.803,1.429,.194,.103,.371,hierro,M.metal,14,.245)
    m.tube([1.804,.358,.491],[1.804,.358,.911],.035,.035,0xcca15e,M.metal,6)
    m.post(1.804,.227,.907,.161,.044,0xb9a367,M.metal,6)
    m.tube([.63,.02,1.492],[1.112,1.53,1.422],.037,.037,madera,M.iroko,7)
    m.box(.646,.169,1.506,.264,.378,.037,hierro,M.metal)
    m.box(1.112,1.54,1.401,.221,.045,.086,madera,M.iroko)
  })
  rect(u-.34,v,3.343,2.474,2.98)
  rect(u+1.796,v+.193,.91,.935,1.53)
  return true
}

function cierre({m,on,city,p,a,rect},u,v,w,angle){
  if(!libre(city,...p(u,v),w,.21,a+angle))return
  const pt=(t,h)=>on(u+Math.cos(angle)*t*w,v+Math.sin(angle)*t*w,h)
  const n=Math.ceil(w/2.187)
  for(let i=0;i<=n;i++){
    const l=i/n-.5,r=l+1/n
    m.post(...pt(l,-.159),1.566,.046,verde,M.metal,6)
    if(i===n)continue
    for(const h of [.218,1.335])m.tube(pt(l,h),pt(r,h),.032,.032,verde,M.metal,5,false)
    // Los alambres dejan ver el huerto desde la acera, también en CPU.
    for(let k=1;k<=6;k++){
      const t=l+k/(n*7)
      m.quad(pt(t-.007/w,.214),pt(t+.007/w,.214),pt(t+.007/w,1.339),pt(t-.007/w,1.339),verde,M.metal)
    }
    for(let k=1;k<=3;k++){
      const h=.216+k*.279
      m.quad(pt(l,h),pt(r,h),pt(r,h+.014),pt(l,h+.014),verde,M.metal)
    }
    m.quad(pt(l,-.167),pt(r,-.167),pt(r,.199),pt(l,.199),0xb49874,M.ashlar)
    m.tube(pt(l,.179),pt(r,.179),.085,.085,0xd7b684,M.ashlar,4)
  }
  rect(u,v,w,.086,1.41,angle)
}

function entrada({m,at,rect,city,p,a},u,v,texto){
  if(!libre(city,...p(u,v),2.884,.269,a))return
  at(u,v,0,()=>{
    for(const s of [-1,1])m.post(1.154*s,-.376,0,2.276,.058,verde,M.metal,7)
    m.box(0,1.507,0,2.676,.881,.102,verde,M.iroko)
    m.box(0,1.958,0,2.761,.099,.272,pino,M.iroko)
    letters(m,'HUERTO URBANO',[0,1.726,.066],[1,0],2.467,.252,cal)
    panel(m,0,1.555,.066,2.418,.018,pino)
    letters(m,texto,[0,1.345,.066],[1,0],2.471,.313,0xffe6a8)
  })
  rect(u,v,2.676,.122,2.011)
}

function accesoHuerto(city,{zona,key,calle,calleLocal},p){
  if(!calle)return
  const vistas=city.vistasBarrio.get(zona)
  const puerta=vistas?.get(key),toma=vistas?.get('Riego'+key)
  if(!puerta || !toma)return
  const [coche,...pasos]=city.survey?calle:calleLocal
  if(city.survey && key==='Esmeralda')pasos.push(p(-.086,13.231))
  // El acceso de la Esmeralda está dentro del huerto. En el plano
  // aproximado de Antonia Mercé se llega por el lateral de la parcela.
  for(const vista of city.survey && key==='AntoniaMerce'?[puerta,toma]:[toma,puerta]){
    vista.carAccess=coche
    vista.continueOnFoot=true
    connectStreet(city,vista,...pasos)
    pasos.push(vista.access)
  }
}

function huerto(world,plan){
  const {city}=world,{zona,key,texto,description}=plan
  const [x,z,a,w,d]=city.survey?plan.real:plan.local
  const first=city.streetProps.length
  const filas=[]
  const {p}=forecourt(world,[x,z,a],site=>{
    const {m,patch,tree,at,prop,p}=site
    // Los troncos que coincidían con el pasillo del huerto quedan a
    // ambos lados de los bancales.
    if(city.survey && key==='Esmeralda')recolocar(city,'tree',510.28,-1437.58,p(7.826,4.421))
    if(city.survey && key==='Villamaria'){
      recolocar(city,'palm',876.69,-1755.73,p(-8.526,2.966))
      recolocar(city,'tree',873.54,-1759.6,p(8.573,-2.163))
      recolocar(city,'palm',867.54,-1762.07,p(-8.684,-5.074))
    }
    patch(0,0,2.187,d*2,0xd9bf94,M.dirt,-.032)
    const fondo=-d+2.057,ancho=Math.min(5.077,w-3.1)
    const poses=key==='Esmeralda'?[1,-1]:[-1,1]
    for(const s of poses)if(caseta(site,(w-.86)*.527*s,fondo))break
    for(const s of [-1,1]){
      const cerca=(w+1.683)*.5
      cierre(site,s*cerca,d,w-1.683,0)
      cierre(site,s*cerca,-d,w-1.683,0)
      for(const k of [-1,1])cierre(site,s*w,k*(d+1.241)*.5,d-1.241,Math.PI*.5)
      const rows=d>8?4:3
      for(let j=0;j<rows;j++){
        const v=d-1.914-j*(2*d-6.995)/(rows-1)
        const fila=bancal(site,s*(1.367+ancho/2),v,ancho,(j+(s<0?1:0)+plan.giro)%4)
        if(fila)filas.push(fila)
      }
      for(const v of [-d+2.547,d-2.565]){
        const u=(w-.854)*s
        if(!libre(city,...p(u,v),1.338,1.338,a))continue
        const o=tree(u,v,'tree',4.428)
        if(o)o.copa='naranjo'
      }
    }
    entrada(site,3.328,d+.28,texto)
    instalarRiego(site,plan,filas.sort((a,b)=>b.v-a.v))
    if(libre(city,...p(-1.741,d+.416),.772,.734,a)){
      at(-1.741,d+.416,0,()=>maceta(m,0,-.106,0,.324,0xb9475a))
      prop(-1.741,d+.416,.261,.62)
    }
  },Math.hypot(w,d)+5,190)
  settleGarden(city,first)
  vistaBarrio(city,zona,{key,description,access:p(...(city.survey?plan.play:plan.visita)),face:p(0,-d*.374),pitch:.035,hour:plan.hour})
  accesoHuerto(city,plan,p)
  return p
}

// El triángulo entre Gredos y Teresa de Calcuta es el huerto de
// Villamaría. El de Piedras Redondas está junto a Antonia Mercé.
export function* huertosNorte(world){
  huerto(world,{zona:'Piedras Redondas',key:'AntoniaMerce',texto:'PIEDRAS REDONDAS',description:'Huerto de Antonia Mercé',
    real:[1169,-2119,.239+Math.PI,9.197,8.483],local:[1176.9,-2031.4,.239,6.759,7.165],
    calle:[[1178.27,-2132.47],[1173.18,-2133.92]],
    calleLocal:[[1209.326,-2036.887],[1210.17,-2031.46],[1201.69,-2028.43],[1196.14,-2027.229],
      [1191.113,-2026.47],[1186.93,-2026.79],[1177.09,-2027.61]],
    play:[-.317,10.06],visita:[-.313,8.991],giro:1,hour:15.23})
  yield
  huerto(world,{zona:'Los Ángeles',key:'Esmeralda',texto:'LOS ÁNGELES',description:'Bancales de la Esmeralda',
    real:[511.06,-1448.61,.112,9.391,12.113],local:[512.6,-1438,.112,9.491,9.027],
    calle:[[527.577,-1437.713],[525.97,-1432.79],[518.42,-1434.19],[512.21,-1435.116]],
    calleLocal:[[550.98,-1435.516],[550.95,-1430.39],[516.123,-1431.873],[513.28,-1432.22]],
    play:[.164,7.293],visita:[0,6.743],giro:2,hour:15.984})
  yield
  const villamaria=huerto(world,{zona:'Araceli',key:'Villamaria',texto:'VILLAMARÍA',description:'Huerto de Villamaría · Sierra de Gredos',
    real:[874.9,-1758,-.676,10.268,10.744],local:[871.1,-1759.4,-.676,9.748,9.48],
    play:[-1.049,12.082],visita:[-.125,11.551],giro:3,hour:12.213})
  yield
  return villamaria
}
