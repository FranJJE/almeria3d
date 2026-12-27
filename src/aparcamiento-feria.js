import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { M, UP } from './mesh.js'
import { pose, TAU } from './math.js'
import { connectStreet } from './paseos.js'
import { paving, surface } from './suelo.js'
import { vistaBarrio } from './vistas-barrio.js'

const azul=0x155f96,blanco=0xfff9e4,teal=0x216679,marco=0xc6ceca,tinta=0x182c38
const puntoReal=[2820.68,211.76],puntoLocal=[2817,146.9]
const salidaReal=[puntoReal,[2828.06,213.669],[2848.53,212.055],[2854.57,211.968],[2862.84,224.17]]
const salidaLocal=[puntoLocal,[2833,147.85],[2855,147.85],[2855,196],[2858,211],[2864,218],[2868.64,225]]

// El plano local no tiene cebras dibujadas a esta altura. En el
// incluido ya existe la de Árbol del Paraíso, junto al cruce de bicis.
export function pasoAparcamiento(x,z,real){
  if(!real)return x>2835.82 && x<2852.07 && Math.abs(z-147.85)<1.82 ||
    x>2813.88 && x<2820.66 && z>139.2 && z<144.32
  return x>2813.58 && x<2819.24 && Math.abs(z-211.17)<1.9 ||
    x>2830.17 && x<2845.61 && Math.abs(z-212.85+(x-2837.92)*.079)<1.96
}

// La silla de ruedas de las plazas azules y la señal vertical comparten
// el mismo trazo. Cada vértice sobre el asfalto sigue la pendiente local.
function reserva(m,p){
  const trazo=(x,y,u,v,d)=>{
    const escala=.5*d/Math.hypot(u-x,v-y),a=(v-y)*escala,b=(x-u)*escala
    m.quad(p(x+a,y+b),p(u+a,v+b),p(u-a,v-b),p(x-a,y-b),blanco,M.stripe)
  }
  const punto=a=>[-.127+.311*Math.cos(a),-.172+.311*Math.sin(a)]
  for(let i=0;i<17;i++)trazo(...punto(1.794+i*.289),...punto(1.794+(i+1)*.289),.087)
  for(const [x,y,a,b] of [[-.216,.269,-.149,-.08],[-.18,.111,.141,.111],
      [-.194,-.058,.229,-.058],[.17,-.033,.344,-.366],[.295,-.34,.455,-.277]])
    trazo(x,y,a,b,.084)
  const cabeza=a=>p(-.228+.116*Math.cos(a),.413+.116*Math.sin(a))
  for(let i=0;i<12;i++)m.tri(p(-.228,.413),cabeza(i*TAU/12),cabeza((i+1)*TAU/12),blanco,M.stripe)
}

// Reutilizar la fila y el paso calculados en el aparcamiento del Estadio.
// En cada salida hay cinco reservas a cada lado de la isleta. Se conserva
// el número de huecos y la posición de cada coche y alcorque.
export function reservasFeria(site,x,z,paso,d){
  const {m,on,at,prop}=site
  for(const s of [-1,1]){
    for(let i=0;i<5;i++){
      const u=x+d*s,v=z+paso*i
      const pt=(a,b,h)=>on(u+s*b,v-s*a,h)
      m.quad(pt(-1.122,2.214,-.036),pt(1.122,2.214,-.036),
        pt(1.122,-2.214,-.036),pt(-1.122,-2.214,-.036),azul,M.stripe,undefined,UP)
      reserva(m,(a,b)=>pt(a*1.49,-b*1.49,-.019))
    }
    const v=z+paso*1.5
    at(x,v,0,()=>{
      if(s>0){
        prop(x,v,.09,2.93)
        m.post(0,-.17,0,2.872,.037,marco,M.chrome,6)
      }
      m.at(pose(0,0,0,-s*Math.PI/2),()=>{
        m.box(0,2.409,.049,.716,.899,.058,blanco,M.metal)
        m.box(0,2.409,.086,.663,.846,.037,azul,M.metal)
        reserva(m,(a,b)=>[a*.512,2.322+b*.512,.112])
        letters(m,'P',[0,2.681,.114],[1,0],.25,.279,blanco)
      })
    })
  }
}

// Módulo desmontable de chapa clara, ventanilla azul y panel de
// información a la salida del aparcamiento, frente a la portada.
function oficina({city,m,rect,p,y,patch}){
  patch(0,.375,5.344,3.717,0xc0ad98,M.paving,-.058)
  rect(0,0,4.538,2.242,2.751)
  m.box(0,1.128,0,4.51,2.961,2.207,0xe4ddca,M.metal)
  for(const h of [.121,2.637])m.box(0,h,0,4.604,.179,2.303,blanco,M.metal)
  for(const s of [-1,1]){
    for(const t of [-1,1])m.box(s*2.236,1.34,t*1.096,.088,2.57,.097,blanco,M.metal)
    for(let j=0;j<21;j++)m.box((j-10)*.211,1.39,s*1.107,.023,2.351,.036,marco,M.metal)
    m.box(s*2.263,1.696,0,.053,1.571,1.48,teal,M.metal)
    letters(m,'P',[s*2.298,1.842,0],[0,-s],.909,1.178,blanco,null,M.backlit)
    letters(m,'FERIA',[s*2.3,1.174,0],[0,-s],1.28,.319,blanco,null,M.backlit)
    m.box(s*1.334,2.649,1.19,.166,.146,.094,0xffd25c,M.lamp)
  }
  m.box(-1.175,1.598,1.133,1.674,1.099,.091,blanco,M.metal)
  m.box(-1.175,1.596,1.187,1.569,.981,.039,0x207ec1,M.lamp)
  m.box(-1.175,2.019,1.206,1.501,.027,.031,0x79ecff,M.lamp)
  for(let j=-1;j<=1;j++)m.box(-1.175+.77*j,1.586,1.224,.055,1.022,.028,blanco,M.metal)
  m.box(-1.175,1.336,1.222,1.549,.046,.039,marco,M.chrome)
  m.box(-1.175,1.048,1.226,1.773,.073,.301,marco,M.chrome)
  for(let j=0;j<4;j++)m.tube([-1.948+.386*j,2.069,1.235],[-1.569+.386*j,1.347,1.235],
    .018,.018,blanco,M.metal,4,false)
  m.box(1.52,1.214,1.153,1.023,2.208,.073,blanco,M.metal)
  m.box(1.52,1.203,1.196,.932,2.102,.045,0xdedbc8,M.metal)
  m.box(1.199,1.204,1.256,.155,.037,.047,tinta,M.metal)
  m.box(1.52,1.754,1.229,.446,.589,.019,0xf6c60e,M.cloth)
  for(let i=0;i<7;i++)m.box(1.52,1.594+i*.064,1.241,i%2?.247:.347,.011,.011,tinta,M.metal)
  m.box(.31,1.466,1.228,1.173,2.404,.091,blanco,M.cloth)
  for(const [i,t] of ['APARCAMIENTO','OFICIAL DE FERIA'].entries())
    letters(m,t,[.31,2.499-i*.17,1.29],[1,0],1.081,.194,tinta)
  m.tube([.31,1.912,1.267],[.31,1.912,1.302],.261,.261,teal,M.metal,18)
  m.tube([.35,2.036,1.304],[.35,2.036,1.317],.046,.046,blanco,M.light,9)
  m.quad([.254,1.793,1.31],[.313,1.793,1.31],[.37,1.968,1.31],[.312,1.968,1.31],blanco,M.light)
  for(const [a,b] of [[.323,1.959],[.302,1.791]])m.box(a,b,1.313,.113,.029,.012,blanco,M.light)
  letters(m,'ESTADIO',[.31,1.38,1.298],[1,0],1.015,.264,teal)
  for(let i=0;i<7;i++)m.box(.31,1.083-i*.078,1.287,i%3?.884:.691,.014,.013,tinta,M.metal)
  letters(m,'ALMERÍA',[.31,.426,1.298],[1,0],.901,.196,teal)
  city.fixture(p(-.61,1.739),y+2.291,.59)
}

function losas(site,polygon){
  const {x,z}=site
  const borde=polygon.map(([u,v])=>[u-x,v-z])
  paving(site,borde,0xe3caa5,M.paving,-.055,4.255)
  surface(site,borde,-.055)
}

function accesoReal(site){
  // La acera y la vía ciclista separan estos dos paños. La banda de
  // baldosas gira tras el árbol y empalma con el bisel de la portada.
  losas(site,[[2819.17,210.32],[2820.56,209.352],[2824.32,209.41],
    [2825.81,211.535],[2825.94,214.684],[2819.46,213.16]])
  losas(site,[[2852.18,210.572],[2855.717,210.496],[2863.909,223.16],[2872.419,231.37],
    [2867.49,232.6],[2861.494,225.17],[2853.611,213.65],[2852.36,213.65]])
  for(let j=-2;j<=2;j++)site.patch(2816.408-site.x+.063*j,211.11-site.z+.754*j,
    3.728,.36,blanco,M.stripe,.042,4,-.082)
}

function accesoLocal(site){
  losas(site,[[2814.7,144.1],[2834.58,144.1],[2834.58,149.83],[2814.7,149.83]])
  losas(site,[[2853.18,145.862],[2856.892,145.862],[2856.892,195.716],[2860.226,210.26],
    [2865.58,216.991],[2872.631,222],[2872.631,226],[2867.11,226],[2862.484,219.193],[2856.149,211.764],
    [2853.18,196.181]])
  for(let j=-8;j<=8;j++)site.patch(2844-site.x+j*.786,147.85-site.z,.387,3.408,blanco,M.stripe,.042)
}

export function aparcamientoFeria(world){
  const {city}=world,real=city.survey
  const casilla=real?[2822.716,206.643,.248]:[2818.58,151.762,Math.PI-.118]
  if(!city.site(...casilla.slice(0,2),4.606,2.309,casilla[2],0))return
  forecourt(world,casilla,oficina,5,222)
  if(real)forecourt(world,[2844,218,0],accesoReal,33,281)
  else forecourt(world,[2845,183,0],accesoLocal,55,322)
  const aliases=['parking','Estadio','Recinto Ferial','Árbol del Paraíso','Acebo']
  const carAccess=real?[2816.37,211.11]:[2817,140.004]
  const vista={key:'AparcamientoFeria',description:'Aparcamiento de la Feria · Estadio',
    access:real?puntoReal:puntoLocal,carAccess,face:casilla.slice(0,2),pitch:-.021,hour:21.531,aliases,
    continueOnFoot:true}
  connectStreet(city,vista,carAccess)
  vistaBarrio(city,'La Goleta',vista)
}

export function salidaAparcamiento(city,entrada){
  return ['Acceso de la Feria',...(city.survey?salidaReal:salidaLocal),entrada.access]
}
