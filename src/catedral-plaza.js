import { forecourt } from './forecourt.js'
import { parcela } from './levante-arquitectura.js'
import { episcopal } from './catedral-episcopal.js'
import { casasPlaza } from './catedral-noroeste.js'
import { casasBendicho } from './catedral-bendicho.js'
import { M, UP } from './mesh.js'
import { pose, TAU } from './math.js'
import { visita } from './plazas.js'
import { paving, ribbon, surface } from './suelo.js'
import { mesaCalle } from './terrazas-centro.js'
import { vistaBarrio } from './vistas-barrio.js'

const cota=.036,blanco=0xe7e6e2,hierro=0x46534d

// En la planta de Campo Baeza el crucero de mármol es más ancho
// que los pasillos laterales. El eje longitudinal mira a los dos
// batientes, al este del centro geométrico del edificio.
function palmeral(site,eje){
  const {m,a,p,h,city,rng,at}=site
  for(const d of [-20.59,-13.09,-5.59,5.59,13.09,20.59]){
    const u=eje+d
    for(const v of [-27.15,-34.65,-45.83,-53.33]){
      const t=city.prop('palm',...p(u,v),a+rng()*TAU,.226,19.58+rng()*2.282)
      t.y=site.y+h(u,v)+cota
      at(u,v,0,()=>{
        const losa=(r,y,c,mat)=>m.quad([-r,y,r],[r,y,r],[r,y,-r],[-r,y,-r],c,mat,undefined,UP)
        losa(.781,cota+.021,0x64615a,M.metal)
        losa(.741,cota+.028,0x847362,M.dirt)
      })
    }
  }
}

function focos(site,eje){
  const {m,at,prop,p,city}=site
  for(const d of [-20.59,-5.59,5.59,20.59]){
    const u=eje+d,v=-23.285
    at(u,v,0,()=>{
      m.post(0,-.077,0,.24,.119,blanco,M.metal,8,.096)
      m.post(0,.163,0,4.862,.064,blanco,M.metal,8,.047)
      for(const s of [-1,1]){
        m.tube([0,4.79,0],[.181*s,5.081,0],.037,.028,blanco,M.metal,6)
        m.at(pose(.205*s,5.112,.024,0,-.764),()=>{
          m.box(0,0,0,.194,.151,.346,blanco,M.metal)
          m.box(0,0,.18,.163,.126,.024,0xffe6c6,M.lamp)
        })
      }
    })
    prop(u,v,.085,5.17)
    const punto=p(u,v)
    city.fixture(punto,city.land.base(...punto)+4.897,.571)
  }
}

// Escultura exenta, al pie del muro oriental del campanario.
function ventaja({m,at,rect}){
  const u=-24.443,v=-19.741,a=-1.342
  rect(u,v,1.323,1.341,3.713,a)
  at(u,v,a,()=>{
    m.box(0,.057,0,1.324,.277,1.341,0xceb08f,M.marble)
    m.box(0,.821,0,1.058,1.399,1.074,0xe5ccab,M.marble)
    m.box(0,1.529,0,1.122,.095,1.141,0xead8b9,M.marble)
    m.box(0,1.597,0,.773,.059,.641,hierro,M.metal)
    const perfil=[[1.623,.384],[2.726,.361],[3.183,.291],[3.408,.251],[3.499,.138]]
    const punto=(j,[y,r])=>{
      const t=j*TAU/24,f=r+(j%2?.03:-.019)
      return [f*Math.cos(t),y,.872*f*Math.sin(t)-.049]
    }
    for(let i=1;i<perfil.length;i++)for(let j=0;j<24;j++)
      m.quad(punto(j+1,perfil[i-1]),punto(j,perfil[i-1]),punto(j,perfil[i]),punto(j+1,perfil[i]),hierro,M.metal)
    m.post(0,3.474,-.037,.139,.096,hierro,M.metal,9)
    m.ellipsoid(0,3.675,.001,.12,.166,.134,hierro,M.metal,10,7)
    for(const s of [-1,1]){
      const c=[s*.312,3.029,.064],b=s<0?[-.187,3.322,.389]:[.044,3.041,.263]
      m.tube([s*.168,3.341,.001],c,.123,.14,hierro,M.metal,8)
      m.tube(c,b,.117,.064,hierro,M.metal,8)
      m.ellipsoid(...b,.051,.114,.061,hierro,M.metal,7,5)
    }
    m.box(0,3.272,.227,.108,.015,.022,0x9a9672,M.metal)
    m.box(0,3.243,.228,.018,.17,.023,0x9a9672,M.metal)
  })
}

function mobiliario(site){
  const {m,p,at,prop,rect,city}=site
  for(const s of [-1,1]){
    const u=1.41+s*3.646,v=-60.189-s*.196
    prop(u,v,.459,1.996)
    at(u,v,0,()=>{
      m.post(0,-.093,0,.634,.39,0x645f5a,M.granito,12,.472)
      m.post(0,.523,0,.094,.481,0x787272,M.granito,12)
      m.post(0,.609,0,.024,.422,0x685542,M.dirt,12)
      m.post(0,.621,0,1.047,.063,0x6b5543,M.bark,8,.041)
      m.ellipsoid(0,1.723,0,.654,.587,.629,0x3c632e,M.grass,10,6)
    })
  }
  for(const [u,filas] of [[-11.42,[-29.65,-32.15,-43.33,-48.33,-50.83]],[29.76,[-48.33,-50.83]]]){
    for(const v of filas){
      at(u,v,0,()=>m.box(0,.178,0,.457,.511,.451,0xd3cfc6,M.granito))
      rect(u,v,.457,.451,.439)
    }
  }
  // El acceso al hotel sigue entre los dos veladores y fuera de la
  // banda de circulación. Las sillas se abordan desde el palmeral.
  mesaCalle(site,30.246,-30.912,.043,0,true,0xfffcf4,.071)
  const seat=city.cafeSeats.at(-2)
  mesaCalle(site,30.246,-38.189,.043,1,true,0xfffcf4,.071)
  vistaBarrio(city,'Casco histórico',{key:'TerrazaCatedral',description:'Café junto a las palmeras de la Catedral',
    seat,access:seat.cafe.stand,face:p(6.244,-16.631),pitch:-.159,hour:10.905,carAccess:[-251.98,168.13]})
}

// Los peldaños del rincón de Bendicho se estrechan hacia el lienzo.
// Las tabicas siguen la caída del pavimento y dejan la diagonal libre.
function peldaños(site){
  const {city,m,on,p}=site
  const [x,z]=p(46.24,15.57)
  const arbol=city.features.cell(x,z).find(t=>t.type==='tree' && Math.hypot(t.x-x,t.z-z)<.08)
  if(arbol)Object.assign(arbol,{type:'cypress',height:5.683,y:city.land.base(arbol.x,arbol.z)+cota-.014})
  for(let i=0;i<3;i++){
    const u=48.409-.389*i,v=16.358+.417*i,nivel=cota+.088+i*.102
    const planta=[[44.29,v],[u,v],[u,18.414],[44.29,18.414]]
    paving(site,planta,0xe1d7c6,M.marble,nivel,2.284,[],1.471)
    surface(site,planta,nivel)
    for(let j=0;j<2;j++){
      const a=planta[j],b=planta[j+1]
      m.quad(on(...a,nivel-.137),on(...b,nivel-.137),on(...b,nivel),on(...a,nivel),0xb6a48e,M.marble)
    }
  }
}

function atrio(site,eje){
  const {p,city,a}=site
  const patio=[[-13.68,-55.607],[32.013,-55.607],[32.013,-24.907],[-13.68,-24.907]]
  const paso=[[-14.28,-56.116],[-12.56,-60.716],[15.51,-62.12],[17.263,-56.368],
    [32.571,-55.683],[34.226,-42.321],[39.145,-39.056],[37.628,-22.27],
    [42.193,-17.046],[50.71,-16.2],[50.242,-6.887],[50.223,7.838],
    [56.76,11.754],[51.654,18.841],[44.17,18.871],[43.615,-3.713],
    [37.06,-10.387],[31.613,-17.739],[27.318,-14.629],[-40.137,-14.629],
    [-40.137,-33.936],[-13.972,-31.928]]
  city.land.solado(...p(eje,-40.24),45.593,30.571,a)
  paving(site,paso,0xb7afaa,M.paving,cota-.014,2.528,[patio],1.874)
  surface(site,paso,cota-.014,[patio])
  paving(site,patio,0xf2eeeb,M.paving,cota,2.428,[],1.864)
  surface(site,patio,cota)
  ribbon(site,patio,.088,0x928981,M.marble,cota+.011,true)
  palmeral(site,eje)
  focos(site,eje)
  ventaja(site)
  mobiliario(site)
  peldaños(site)
  visita(site,'Casco histórico','SolPortocarrero','Sol de Portocarrero · Calle Cubo',
    [48.582,-.443],[44.492,.417],-.518,10.43,['Sol de Villalán','Calle Cubo'],[-257.15,236.89])
  visita(site,'Casco histórico','Episcopal','Palacio Episcopal · Plaza de la Catedral',
    [-1.537,-39.716],[1.49,-61.347],-.222,13.09,['Palacio del Obispo','Obispado de Almería'],[-302.404,152.746])
}

export function* plazaCatedral(world,[x,z,,a],eje){
  const palacio=parcela(world.city,-277.775,124.165,'')
  if(palacio)Object.assign(palacio,{height:13.247,modelo:episcopal})
  casasPlaza(world.city)
  casasBendicho(world.city)
  forecourt(world,[x,z,a],site=>atrio(site,eje),82,412)
  yield
}
