import { M } from './mesh.js'
import { letters } from './lettering.js'
import { panel } from './viviendas.js'
import { volumen } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'

const rosa=0xd6b7a9,piedra=0xc6aa98,hierro=0x4c3638,cristal=0x38516d,cal=0xf5ebdf
const cubierta=24.317
// La antigua sede de Cajamar tiene dos fachadas perpendiculares, una
// esquina curva de vidrio ahumado y pasarelas de mantenimiento exteriores.
function muroCortina(m,{i,w,low},detalle){
  const inicio=i===2?14.366:low,tope=i===2?.116:.283
  panel(m,0,inicio,.024,w+.009,cubierta-inicio,cristal,M.window)
  const n=Math.max(1,Math.round(w/1.274))
  for(let j=0;j<n;j++){
    const u=w*(j/n-.5)
    m.box(u,(inicio+cubierta)*.5,.124,.091,cubierta-inicio,.218,hierro,M.metal)
    if(detalle)panel(m,u+.063,inicio,.213,.041,cubierta-inicio,0x77585a,M.metal)
  }
  for(const h of [6.498,9.941,13.385,16.827,20.272,23.719]){
    if(h<inicio)continue
    for(const k of [-.32,-1.543])panel(m,0,h+k,.134,w+.034,.093,hierro,M.metal)
    m.box(0,h,.354,w+tope,.178,.766,hierro,M.metal)
    if(!detalle)continue
    for(const d of [.207,.693])m.box(0,h+d,.696,w+tope,.039,.037,0x453e41,M.metal)
    for(let j=0;j<n;j++){
      const u=w*(j/n-.5)
      m.box(u,h+.376,.687,.032,.679,.033,0x443f43,M.metal)
      m.tube([u,h-.458,.147],[u,h-.063,.679],.044,.044,hierro,M.metal,4,false)
    }
  }
  panel(m,0,23.956,.185,w+.165,1.425,0x4b4343,M.shutter,[0,0,w,.864])
  if(i===4)letraA(m,0,24.647,.231,.564,cal)
  if(i===5 || i===6 || i===7)letters(m,['JUN','TA DE','AND'][i-5],[0,24.582,.256],[1,0],w*.987,.603,cal)
  if(i===8)letters(m,'ALUCÍA',[-w*.5+1.175,24.582,.256],[1,0],2.344,.604,cal)
}

function letraA(m,u,y,z,r,c){
  const p=(x,h)=>[u+x*r,y+h*r,z]
  for(const s of [-1,1])m.quad(p(s,-.9),p(.539*s,-.9),p(0,.419),p(0,1.063),c,M.metal)
  m.tri(p(-.715,-.8),p(.484,-.8),p(.471,-.372),c,M.metal)
}

function delegacion(m,b,city,detalle){
  return volumen(m,b,city,rosa,lado=>{
    const {w,i,low,base,wall}=lado
    wall()
    if(i>2 && i<=8){
      muroCortina(m,lado,detalle)
      panel(m,0,low,.226,w+.033,.567-low,piedra,M.marble)
      return
    }
    const fachada=i===1 || i===2
    if(!fachada){
      if(w>6)for(let k=0;k<6;k++){
        const n=Math.floor(w/2.131)
        for(let j=0;j<n;j++)panel(m,((j+.5)/n-.5)*w,3.737+3.358*k,.034,.918,1.65,0x4a5a65,M.window)
      }
      return
    }
    muroCortina(m,{i:2,w,low},detalle)
    panel(m,0,low,.046,w,3.135-low,0x354851,M.window)
    panel(m,0,3.135,.11,w,11.233,rosa,M.marble,[0,0,w/3.472,4])
    if(detalle){
      for(let j=0;j<12;j++)panel(m,0,3.153+j*.935,.122,w,.023,0xac8e87)
      const n=Math.ceil(w/1.202)
      for(let j=1;j<n;j++)panel(m,w*(j/n-.5),3.161,.123,.016,11.207,0xae9087)
    }
    if(i===2){
      letraA(m,0,7.648,.177,1.186,0x405549)
      letters(m,'JUNTA DE ANDALUCÍA',[0,5.917,.171],[1,0],4.864,.463,0x303832)
      m.box(0,3.192,.287,w+.063,.412,.803,piedra,M.marble)
      for(const s of [-1,1]){
        const u=s*(w/2-.217)
        m.box(u,(base+2.982)/2,.248,.353,3.477-base,.519,hierro,M.metal)
        panel(m,s*.751,base+.194,.116,1.456,2.798,0x576a75,M.window)
        for(const y of [.331,1.21,2.935])panel(m,s*.752,base+y,.141,1.511,.071,cal,M.metal)
        m.box(s*.062,base+1.1,.139,.043,.481,.062,cal,M.metal)
      }
      for(let k=-1;k<=1;k++)m.box(k*1.521,1.357,.118,.053,3.261,.059,0x746363)
      panel(m,-1.966,base+1.253,.128,.624,.724,cal)
      letters(m,'5',[-1.966,base+1.64,.148],[1,0],.419,.48,0x39463d)
      return
    }
    const n=10
    for(let k=0;k<3;k++){
      const huecos=k===0?n/2:n
      for(let j=0;j<huecos;j++){
        const u=w*((j+.5)/huecos-.5),y=4.437+k*3.554,an=k===0?2.865:.953
        panel(m,u,y,.148,an,2.141,hierro)
        panel(m,u+.059,y+.068,.16,an-.179,2.017,cristal,M.window)
        if(detalle){
          panel(m,u,y+1.019,.184,an,.064,hierro)
          if(!k)panel(m,u,y,.193,.071,2.141,hierro)
          m.box(u,y,.164,an+.063,.094,.151,piedra,M.marble)
        }
      }
    }
    panel(m,0,low,.095,w,1.703-low,piedra,M.marble)
    const largo=w*.68
    m.box(-w*.124,.206,.541,largo,1.763,1.049,piedra,M.marble)
    if(detalle)for(let j=0;j<15;j++){
      m.ellipsoid(-w*.124+largo*(j/15-.46),1.239,.571,.507,.348+(j%3)*.153,.467,0x627343,M.grass,7,4)
    }
  },cubierta,0xd1beb1)
}

export function juntaBarcelona(city,finca){
  const b=finca(723.92,355.92)
  if(!b)return
  b.height=cubierta
  b.modelo=delegacion
  const p=alta(city,b,2,1.291,4.311,'office','Junta de Andalucía','5',null,'Plaza Juan del Águila Molina')
  if(p)p.aliases='Plaza de Barcelona 5 Antigua sede Cajamar Agencia Tributaria TRADE'
}
