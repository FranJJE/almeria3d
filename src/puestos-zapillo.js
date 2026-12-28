import { letters } from './lettering.js'
import { contorno, frente, paño, parcela, volumen } from './levante-arquitectura.js'
import { alta, colocar, fincasCentro } from './locales-centro.js'
import { bounds, offset } from './math.js'
import { M } from './mesh.js'

const azul=0x235378,crema=0xf5ebce,rosa=0xd8af91,guinda=0x9a3934,metal=0x404550
const plaza='Plaza del Zapillo'

function barra(m,w,detalle,lateral){
  const ancho=w-.509,alto=lateral?1.657:1.324
  paño(m,0,1.076+alto/2,.065,ancho+.129,alto+.176,metal,M.metal)
  paño(m,0,1.076+alto/2,.084,ancho,alto,0xe2c194,M.grocers,lateral?[.078,.009,.954,.245]:[.121,.77,.708,.991])
  m.box(0,1.026,.146,ancho+.264,.103,.362,crema,M.marble)
  m.box(0,2.934,.227,w+.417,.243,.789,crema,M.plaster)
  m.box(0,2.808,.229,w-.425,.022,.107,0xffd692,M.lamp)
  if(!detalle)return
  const n=lateral?6:3,d=ancho/n
  for(let i=0;i<n;i++){
    const u=(i+.5-n/2)*d
    m.box(u-d/2,1.076+alto/2,.121,.043,alto,.082,crema,M.metal)
    if(i===n-1)continue
    for(let k=0;k<2;k++){
      const y=1.097+k*.356
      m.box(u,y,.157,d,.031,.18,0xb7b9b1,M.metal)
      for(let j=0;j<4;j++){
        const color=[0x347e58,0xb63730,0xedb52e,0x3784a3][(j+i+2*k)%4]
        const x=u+(j-1.5)*d/4
        m.post(x,y+.017,.154,.213,.066,color,M.metal,6)
        m.post(x,y+.114,.154,.052,.068,crema,M.plaster,6)
        if(k===1)m.post(x,y+.229,.154,.062,.047,metal,M.metal,6,.026)
      }
    }
  }
}

function puesto(m,b,city,detalle){
  const prensa=b.prensa
  return volumen(m,b,city,prensa?0xe1e0cf:rosa,({wall,i,w,base})=>{
    wall()
    paño(m,0,base,.027,w,1.062,prensa?azul:0xc39173,M.ashlar)
    m.box(0,b.height-.073,.047,w+.093,.161,.219,prensa?azul:crema,M.marble)
    const lateral=i===b.lateral
    if(i!==b.frontal && !lateral){
      if(w>6)paño(m,0,1.787,.091,1.564,2.782,0x878179,M.shutter)
      return
    }
    if(!prensa){
      barra(m,w,detalle,lateral)
      m.box(0,2.606,.181,w-.351,.324,.214,guinda,M.metal)
      letters(m,lateral?'PLAZA DEL ZAPILLO':'REFRESQUERÍA',[0,2.619,.299],[1,0],lateral?4.387:w-.61,.288,crema)
      if(lateral){
        for(let j=-1;j<2;j++)m.box(2.42*j,3.257,.227,.681,.237,.128,0xffec9e,M.lamp)
      }else{
        m.box(0,3.592,.303,3.623,.872,.128,crema,M.metal)
        letters(m,'TIENDA FRANCIS',[0,3.711,.378],[1,0],3.281,.331,guinda)
        letters(m,'BEBIDAS   HELADOS',[0,3.376,.378],[1,0],2.713,.167,metal)
      }
    }else{
      const ancho=w-.117
      paño(m,0,1.193,.061,ancho,2.537,0xe4e1cf,M.shutter,[0,0,ancho,2.419])
      m.box(0,1.078,.096,.073,2.711,.148,metal,M.metal)
      m.box(0,2.992,.248,w+.105,.717,.518,azul,M.metal)
      m.box(0,2.539,.382,w+.074,.163,.761,0xa4a093,M.metal)
      m.box(0,2.321,.711,w,.324,.045,azul,M.cloth)
      letters(m,lateral?'EL ZAPILLO':'QUIOSCO ROSITA',[0,2.315,.741],[1,0],ancho-.227,.242,crema)
      if(detalle)m.box(0,2.444,.362,w-.552,.036,.087,0xffdb94,M.lamp)
    }
  })
}

export function puestosZapillo(site){
  const {city,p}=site,casa=fincasCentro(city)
  let kiosco,prensa,refrescos
  if(city.survey){
    kiosco=parcela(city,1372.5,1529.5,'')
    prensa=parcela(city,1365.4,1538.3,'')
    const anterior=casa(1376.86,1501.23)
    const fila=anterior?.facades?.get(1)
    if(fila?.length===1 && fila[0].title==='Refresqueria')refrescos=fila[0]
    if(!kiosco || !prensa || !refrescos || kiosco.facades || prensa.facades)return
    // Las dos casetas sustituyen a los locales automáticos, incluidos
    // sus accesos. Sólo quedan las ventanas que dan a la plaza.
    delete kiosco.comercio
    delete prensa.comercio
    // El punto comercial del extracto cayó en el bajo al otro lado de
    // Villaricos. Conservar su índice y reconocer la antigua pared del GPS.
    anterior.facades.delete(1)
    refrescos.anterior={nombre:refrescos.title,p:refrescos.wall}
    colocar(refrescos,kiosco,3,.268,3.722)
    kiosco.facades=new Map([[3,[refrescos]]])
    Object.assign(prensa,{modelo:puesto,prensa:true,frontal:2,lateral:1})
  }else{
    const points=[[.484,-5.921],[.484,1.351],[4.392,1.351],[4.392,-5.921]].map(q=>p(...q))
    city.addBuilding({points,height:3.588,levels:1,type:'commercial'},bounds(points))
    kiosco=city.buildings.at(-1)
    refrescos=alta(city,kiosco,3,.251,3.657,'store','Refresquería','6',undefined,plaza)
  }
  Object.assign(kiosco,{modelo:puesto,frontal:3,lateral:0})
  Object.assign(refrescos,{title:'Refresquería',street:plaza,number:'6',nombres:['Tienda Francis','Plaza del Zapillo 6'],
    aliases:'refresquería plaza del Zapillo helados'})
  const f=frente(contorno(kiosco),0)
  for(const u of [-2.397,2.397]){
    const q=offset([f.x,f.z],u,.724,f.yaw)
    city.fixture(q,city.land.base(...q)+2.759,.81)
  }
  return refrescos
}
