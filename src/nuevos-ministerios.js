import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { contorno, paño } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'
import { buzon } from './mobiliario.js'
import { banderasFachada } from './portadas.js'
import { cristalera } from './ventanas.js'

const marfil=0xe7e2d5,gris=0x9ca5a7,piedra=0xc4bfb4,aluminio=0xd6d7d1
const vidrio=0x647787,verde=0x176449,marco=0x485054
const edificio=[273.315,516.445,-.223]

function portal(m,t,w,h,detalle){
  paño(m,0,h/2-.157,.029,w,h+.322,piedra,M.ashlar,[0,0,w/3,h/3])
  cristalera(m,.46,0,w-.978,2.822,marco,vidrio,detalle)
  const d=t.marquesina
  m.box(0,3.077,d*.5,w+.128,.538,d,0x697478,M.metal)
  paño(m,0,3.095,d+.01,w-.075,.434,verde)
  letters(m,'JUNTA DE ANDALUCÍA',[0,3.098,d+.021],[1,0],w-.565,.415,marfil)
  m.box(-w/2+.427,1.455,.088,.606,.857,.159,verde,M.metal)
  letters(m,'4',[-w/2+.424,1.457,.183],[1,0],.469,.638,marfil)
  if(detalle)for(const s of [-1,1])m.box(s*w*.296,2.795,d*.613,1.173,.062,.359,marfil,M.lamp)
  if(detalle)banderasFachada(m,0,3.294,d-.257,1.786)
  return true
}

function oficinas({m,i,w,y,top,nivel,plantas,detalle,cota,filas}){
  const paso=(top-nivel)/(plantas-1)
  paño(m,0,(y+top)/2,0,w,top-y,piedra,M.plaster,[0,0,w/6,(top-y)/5])
  // Las bandas corren de esquina a esquina. El antepecho sobresale
  // sobre la carpintería y el vidrio queda en sombra bajo cada canto.
  for(let j=0;j<plantas;j++){
    const pie=j?nivel+(j-1)*paso:cota(0)
    const dintel=j?pie+paso*.617:Math.min(pie+2.787,nivel-.188)
    const alto=j?paso*.438:1.324
    if(!filas || j){
      const n=Math.max(2,Math.round(w/1.398))
      paño(m,0,dintel-alto/2,.037,w-.086,alto,vidrio,M.window)
      if(detalle)for(let k=0;k<=n;k++){
        const x=w*(k/n-.5),fijo=k%5===0 || k===n
        const d=fijo?.246:.067
        paño(m,x,dintel-alto/2,.071,d,alto,fijo?piedra:aluminio,M.metal)
        if(k<n && (i+k*7+j*3)%11<4){
          const l=alto*(.3+.227*((k+i+j)%4))
          paño(m,x+w/n*.5,dintel-l/2,.053,w/n-.051,l,0xcacbc6,M.shutter,[0,0,1,l])
        }
      }
      if(detalle)paño(m,0,dintel-alto-.038,.286,w+.117,.087,gris,M.metal)
    }
    if(!detalle)continue
    const altoBanda=(j===0?nivel+paso*.179:j===plantas-1?top:pie+paso*1.179)-dintel
    m.box(0,dintel+altoBanda/2,.121,w+.396,altoBanda,.315,marfil,M.plaster)
  }
  if(detalle)m.box(0,top-.038,.096,w+.587,.131,.404,gris,M.metal)
}

// El salón bajo sólo ocupa la parte interior de la U. El ala de
// poniente se adelanta hasta Machado y la entrada queda bajo la visera.
function patio(site){
  const {m,rect,tree,at,patch}=site
  patch(32.267,-.718,6.692,45.936,0xe5d1b4,M.paving,.009,2.764)
  patch(13.231,-25.112,41.59,8.117,0xd4bfad,M.paving,.007,2.764)
  const x=1.632,z=-8.736,a=19.369,d=24.12,h=5.684
  m.box(x,h/2-.729,z,a,h+1.481,d,marfil,M.plaster)
  rect(x,z,a,d,h)
  const calle=z-d/2
  for(let i=0;i<14;i++){
    const u=x+a*((i+.5)/14-.5)
    m.box(u,h/2-.342,calle,1.358,h+.69,.095,0xdfdfda,M.metal)
    m.at(pose(u,h/2+.062,calle-.063,Math.PI),()=>{
      paño(m,0,0,0,1.224,h-.333,0xd3d4d0,M.rejilla,[0,0,20,60])
    })
  }
  m.box(x,h+.056,z,a-.467,.123,d-.445,0x789354,M.grass)
  for(const s of [-1,1]){
    m.box(x+s*(a-.214)/2,h+.139,z,.21,.328,d,aluminio,M.metal)
    m.box(x,h+.139,z+s*(d-.214)/2,a,.328,.21,aluminio,M.metal)
  }
  for(const u of [-5.502,1.431,8.3,22.518,34.167]){
    const v=-27.652
    const t=tree(u,v,'tree',6.82)
    if(t)Object.assign(t,{copa:'ficus',poda:true,anchoCopa:3.328})
  }
  for(const v of [-16.105,-8.424,.117,8.043,16.267]){
    const u=34.592
    if(tree(u,v,'tree',8.235))at(u,v,0,()=>m.box(0,-.091,0,1.53,.237,1.53,0x866543,M.dirt))
  }
  buzon(site,30.069,-21.453,Math.PI*.5)
}

export function nuevosMinisterios(world){
  const {city}=world,real=city.survey
  const [x,z]=real?edificio:[318.563,494.498]
  const b=city.blocks.cell(x,z).find(t=>Math.hypot(t.cx-x,t.cz-z)<.1 && !t.minHeight && !t.modelo && !t.modelled)
  if(!b || b.facades?.size || contorno(b).length!==(real?10:4))return
  const t=real?alta(city,b,4,10.177,17.503,'office','Nuevos Ministerios','4',portal,'Calle Hermanos Machado'):
    alta(city,b,3,1.614,7.991,'office','Nuevos Ministerios','4',portal,'Calle Hermanos Machado')
  if(!t)return
  t.marquesina=real?3.017:2.064
  t.nombres=['Edificio de Servicios Múltiples','Hermanos Machado 4']
  t.aliases='Edificio administrativo Junta de Andalucía Oliveros'
  if(b.comercio){
    delete b.comercio.entrada
    Object.assign(b.comercio,{nombre:t.title,recinto:'machado'})
  }
  b.frentesCentro=contorno(b).map(()=>oficinas)
  if(real)forecourt(world,edificio,patio,51,288)
  const a=Math.atan2(t.dz,t.dx),p=(u,v)=>offset(t.wall,u,v,a)
  for(const s of [-1,1])city.fixture(p(s*1.977,t.marquesina*.611),city.land.base(...t.wall)+2.693,.384)
  return {t,p}
}
